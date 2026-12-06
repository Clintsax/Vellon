import { DASHBOARD_HTML } from './dashboard-html.js';

const SESSION_COOKIE = 'vellon_mail_session';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const rateBuckets = new Map();

const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const MAX_MESSAGE_BYTES = 30 * 1024 * 1024;
const MAX_EMAIL_BINARY_BYTES = 23 * 1024 * 1024;

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        try {
            if ((url.pathname === '/' || url.pathname === '/index.html') && (request.method === 'GET' || request.method === 'HEAD')) {
                return htmlResponse(DASHBOARD_HTML);
            }

            if (url.pathname === '/api/login' && request.method === 'POST') return handleLogin(request, env);
            if (url.pathname === '/api/logout' && request.method === 'POST') return handleLogout(request);
            if (url.pathname === '/api/session' && request.method === 'GET') return handleSession(request, env);
            if (url.pathname === '/api/send' && request.method === 'POST') return handleSend(request, env);

            if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'Not found' }, 404);
            return new Response(null, { status: 302, headers: securityHeaders({ Location: '/' }) });
        } catch (error) {
            console.error('Mail dashboard request failed:', error instanceof Error ? error.message : String(error));
            return json({ ok: false, error: 'Internal server error' }, 500);
        }
    }
};

async function handleLogin(request, env) {
    const configError = validateAuthConfig(env);
    if (configError) return json({ ok: false, error: configError }, 500);

    const ip = clientIp(request);
    const limit = hitRateLimit('login:' + ip, 8, 10 * 60 * 1000);
    if (!limit.allowed) {
        return json({ ok: false, error: 'Too many login attempts. Try again later.' }, 429, {
            'Retry-After': String(limit.retryAfterSeconds)
        });
    }

    const body = await readJson(request);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password) return json({ ok: false, error: 'Password is required' }, 400);

    const matches = await passwordMatches(password, env.ADMIN_PASSWORD);
    if (!matches) return json({ ok: false, error: 'Invalid password' }, 401);

    const session = await createSession(env);
    return json({
        ok: true,
        authenticated: true,
        csrfToken: session.csrf,
        mailFrom: configuredSender(env)
    }, 200, {
        'Set-Cookie': buildSessionCookie(request, session.value, session.maxAgeSeconds)
    });
}

async function handleLogout(request) {
    return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(request) });
}

async function handleSession(request, env) {
    const session = await getValidSession(request, env);
    if (!session) return json({ ok: true, authenticated: false });

    return json({
        ok: true,
        authenticated: true,
        csrfToken: session.csrf,
        mailFrom: configuredSender(env)
    });
}

async function handleSend(request, env) {
    const configError = validateAuthConfig(env);
    if (configError) return json({ ok: false, error: configError }, 500);

    const session = await getValidSession(request, env);
    if (!session) return json({ ok: false, error: 'Authentication required' }, 401);

    const csrfToken = request.headers.get('x-csrf-token') || '';
    if (!constantTimeEqual(csrfToken, session.csrf)) {
        return json({ ok: false, error: 'Invalid CSRF token' }, 403);
    }

    const ip = clientIp(request);
    const limit = hitRateLimit('send:' + ip, 30, 60 * 60 * 1000);
    if (!limit.allowed) {
        return json({ ok: false, error: 'Hourly sending limit reached for this dashboard. Try again later.' }, 429, {
            'Retry-After': String(limit.retryAfterSeconds)
        });
    }

    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > MAX_MESSAGE_BYTES) {
        return json({ ok: false, error: 'The email request is too large. Reduce attachment or message size.' }, 413);
    }

    if (!env.EMAIL || typeof env.EMAIL.send !== 'function') {
        return json({ ok: false, error: 'Cloudflare Email Sending binding is not configured.' }, 500);
    }

    const payload = await readJson(request);
    if (!payload || typeof payload !== 'object') {
        return json({ ok: false, error: 'Invalid JSON request body' }, 400);
    }

    const prepared = prepareEmail(payload, env);
    if (prepared.errors.length) {
        return json({ ok: false, error: prepared.errors[0], errors: prepared.errors }, 400);
    }

    try {
        const result = await env.EMAIL.send(prepared.message);
        return json({
            ok: true,
            messageId: result?.messageId || null,
            recipientCount: prepared.recipientCount,
            attachmentCount: prepared.message.attachments?.length || 0
        });
    } catch (error) {
        return emailErrorResponse(error);
    }
}

function prepareEmail(payload, env) {
    const errors = [];
    const to = parseAddressList(payload.to, 'To', errors);
    const cc = parseAddressList(payload.cc, 'CC', errors);
    const bcc = parseAddressList(payload.bcc, 'BCC', errors);
    const replyTo = parseOptionalAddress(payload.replyTo, 'Reply-To', errors);
    const maxRecipients = clamp(Number.parseInt(env.MAX_RECIPIENTS || '50', 10) || 50, 1, 50);
    const recipientCount = to.length + cc.length + bcc.length;

    if (!recipientCount) errors.push('At least one recipient is required.');
    if (recipientCount > maxRecipients) errors.push('Too many recipients. The maximum is ' + maxRecipients + '.');

    const subject = cleanHeaderString(payload.subject || '');
    if (!subject) errors.push('Subject is required.');
    if (subject.length > 200) errors.push('Subject must be 200 characters or fewer.');

    let text = typeof payload.text === 'string' ? payload.text.trim() : '';
    const suppliedHtml = typeof payload.html === 'string' ? payload.html.trim() : '';
    if (text.length > 100000) errors.push('Plain-text message must be 100,000 characters or fewer.');
    if (suppliedHtml.length > 200000) errors.push('HTML message must be 200,000 characters or fewer.');
    if (!text && !suppliedHtml) errors.push('Message content is required.');
    if (!text && suppliedHtml) text = htmlToText(suppliedHtml);

    const attachments = prepareAttachments(payload.attachments, errors);
    const from = configuredSender(env);
    if (!isValidEmail(typeof from === 'string' ? from : from.email)) {
        errors.push('MAIL_FROM is not a valid email address. Update the Worker configuration.');
    }

    const message = { from, subject };
    if (to.length) message.to = to;
    if (cc.length) message.cc = cc;
    if (bcc.length) message.bcc = bcc;
    if (replyTo) message.replyTo = replyTo;
    if (text) message.text = text;
    if (suppliedHtml) message.html = suppliedHtml;
    else if (text) message.html = plainTextToBrandedHtml(text, subject);
    if (attachments.length) message.attachments = attachments;

    return { errors, message, recipientCount };
}

function configuredSender(env) {
    const email = cleanHeaderString(env.MAIL_FROM || 'support@vellon.org');
    const name = cleanHeaderString(env.MAIL_FROM_NAME || 'VELLON Support');
    return name ? { email, name } : email;
}

function prepareAttachments(input, errors) {
    if (input === undefined || input === null || input === '') return [];
    if (!Array.isArray(input)) {
        errors.push('Attachments must be an array.');
        return [];
    }
    if (input.length > 5) errors.push('A maximum of 5 attachments is allowed.');

    let totalBytes = 0;
    const attachments = [];

    for (const [index, item] of input.entries()) {
        if (!item || typeof item !== 'object') {
            errors.push('Attachment ' + (index + 1) + ' is invalid.');
            continue;
        }

        const filename = cleanFilename(item.filename || 'attachment');
        const type = cleanHeaderString(item.type || 'application/octet-stream') || 'application/octet-stream';
        const content = typeof item.content === 'string' ? item.content.replace(/\s/g, '') : '';

        if (!filename) {
            errors.push('Attachment ' + (index + 1) + ' needs a filename.');
            continue;
        }
        if (!/^[A-Za-z0-9+/]+={0,2}$/.test(content) || content.length % 4 === 1) {
            errors.push('Attachment "' + filename + '" is not valid base64 content.');
            continue;
        }

        const estimatedBytes = Math.floor(content.length * 3 / 4);
        totalBytes += estimatedBytes;
        if (totalBytes > MAX_EMAIL_BINARY_BYTES) {
            errors.push('Total attachment size must be below 23 MB.');
            break;
        }

        attachments.push({
            content,
            filename,
            type: /^[\w.+-]+\/[\w.+-]+$/.test(type) ? type : 'application/octet-stream',
            disposition: 'attachment'
        });
    }

    return attachments;
}

function parseAddressList(value, field, errors) {
    if (value === undefined || value === null || value === '') return [];
    const values = Array.isArray(value) ? value : String(value).split(/[\n,;]+/);
    const result = [];

    for (const entry of values) {
        const email = String(typeof entry === 'object' && entry !== null ? entry.email || '' : entry).trim().toLowerCase();
        if (!email) continue;
        if (!isValidEmail(email)) {
            errors.push(field + ' contains an invalid email address: ' + email.slice(0, 80));
        } else if (!result.includes(email)) {
            result.push(email);
        }
    }

    return result;
}

function parseOptionalAddress(value, field, errors) {
    const email = String(value || '').trim().toLowerCase();
    if (!email) return null;
    if (!isValidEmail(email)) {
        errors.push(field + ' is not a valid email address.');
        return null;
    }
    return email;
}

function isValidEmail(email) {
    return typeof email === 'string' && email.length <= 254 && EMAIL_PATTERN.test(email);
}

function cleanHeaderString(value) {
    return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function cleanFilename(value) {
    return String(value || '')
        .replace(/[\r\n<>:"\/\\|?*\x00-\x1f]/g, '')
        .trim()
        .slice(0, 120);
}

function plainTextToBrandedHtml(text, subject) {
    const paragraphs = escapeHtml(text)
        .split(/\n{2,}/)
        .map(part => '<p style="margin:0 0 16px;line-height:1.7;color:#172033;">' + part.replace(/\n/g, '<br>') + '</p>')
        .join('');

    return '<!doctype html><html><body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,sans-serif;">'
        + '<div style="max-width:640px;margin:0 auto;padding:32px 18px;">'
        + '<div style="background:#071426;color:#ffffff;padding:22px 28px;border-radius:18px 18px 0 0;">'
        + '<div style="font-size:22px;font-weight:700;letter-spacing:.08em;">VELLON</div>'
        + '<div style="font-size:12px;opacity:.72;margin-top:4px;">Technology solutions for business growth</div>'
        + '</div>'
        + '<div style="background:#ffffff;padding:30px;border-radius:0 0 18px 18px;border:1px solid #e3eaf5;border-top:0;">'
        + '<h1 style="font-size:20px;margin:0 0 22px;color:#071426;">' + escapeHtml(subject) + '</h1>'
        + paragraphs
        + '<hr style="border:0;border-top:1px solid #e3eaf5;margin:28px 0 18px;">'
        + '<p style="font-size:12px;color:#667085;line-height:1.6;margin:0;">Sent from VELLON Support. Please reply directly to this email if you need further assistance.</p>'
        + '</div></div></body></html>';
}

function htmlToText(html) {
    return html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p\s*>/gi, '\n\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function emailErrorResponse(error) {
    const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
    const rawMessage = error instanceof Error ? error.message : String(error || 'Email sending failed');

    const messages = {
        E_VALIDATION_ERROR: 'Cloudflare rejected the email payload. Check recipients, sender, and content.',
        E_SENDER_DOMAIN_NOT_AVAILABLE: 'The sender domain is not onboarded for Cloudflare Email Sending. Use support@vellon.org or onboard the sender domain.',
        E_SENDER_DOMAIN_NOT_CONFIGURED: 'The sender domain has no Email Sending configuration in this Cloudflare account.',
        E_SENDER_NOT_VERIFIED: 'This sender address is not allowed by the Cloudflare email binding.',
        E_EMAIL_SENDING_NOT_READY: 'Cloudflare Email Sending setup is still in progress. Wait a few minutes and retry.',
        E_RECIPIENT_PLAN_RESTRICTED: 'Your current Workers plan can send only to verified destination addresses. Verify this recipient in Cloudflare or upgrade the plan.',
        E_RECIPIENT_NOT_ALLOWED: 'This recipient is not allowed by the Cloudflare email binding or verification settings.',
        E_RECIPIENT_SUPPRESSED: 'The recipient or sender is on Cloudflare\'s suppression list.',
        E_RATE_LIMIT_EXCEEDED: 'Cloudflare rate limit exceeded. Wait and try again.',
        E_DAILY_LIMIT_EXCEEDED: 'Cloudflare daily email limit reached.',
        E_CONTENT_TOO_LARGE: 'The email exceeds Cloudflare\'s size limit. Reduce attachments or message size.',
        E_ACCOUNT_SUSPENDED: 'Cloudflare Email Sending is paused for this account.',
        E_DELIVERY_FAILED: 'Cloudflare could not deliver the email.'
    };

    const statuses = {
        E_VALIDATION_ERROR: 400,
        E_TOO_MANY_RECIPIENTS: 400,
        E_TOO_MANY_ATTACHMENTS: 400,
        E_CONTENT_TOO_LARGE: 413,
        E_RATE_LIMIT_EXCEEDED: 429,
        E_DAILY_LIMIT_EXCEEDED: 429,
        E_EMAIL_SENDING_NOT_READY: 409,
        E_RECIPIENT_PLAN_RESTRICTED: 403,
        E_RECIPIENT_NOT_ALLOWED: 403,
        E_SENDER_DOMAIN_NOT_AVAILABLE: 403,
        E_SENDER_DOMAIN_NOT_CONFIGURED: 403,
        E_SENDER_NOT_VERIFIED: 403,
        E_ACCOUNT_SUSPENDED: 403
    };

    console.error('Cloudflare email send failed:', code || 'unknown', rawMessage);
    return json({
        ok: false,
        error: messages[code] || rawMessage || 'Cloudflare Email Sending failed.',
        code: code || 'UNKNOWN'
    }, statuses[code] || 502);
}

async function createSession(env) {
    const ttlHours = clamp(Number.parseInt(env.SESSION_HOURS || '12', 10) || 12, 1, 72);
    const maxAgeSeconds = ttlHours * 60 * 60;
    const csrf = crypto.randomUUID() + crypto.randomUUID();
    const payload = {
        exp: Date.now() + maxAgeSeconds * 1000,
        csrf
    };
    const encoded = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
    const signature = await hmac(encoded, env.SESSION_SECRET);

    return {
        csrf,
        value: encoded + '.' + signature,
        maxAgeSeconds
    };
}

async function getValidSession(request, env) {
    if (!env.SESSION_SECRET) return null;
    const value = getCookie(request, SESSION_COOKIE);
    if (!value) return null;

    const separator = value.lastIndexOf('.');
    if (separator <= 0) return null;
    const encoded = value.slice(0, separator);
    const signature = value.slice(separator + 1);
    const expected = await hmac(encoded, env.SESSION_SECRET);
    if (!constantTimeEqual(signature, expected)) return null;

    try {
        const payload = JSON.parse(decoder.decode(base64UrlDecode(encoded)));
        if (!payload || typeof payload.csrf !== 'string' || typeof payload.exp !== 'number') return null;
        if (payload.exp <= Date.now()) return null;
        return payload;
    } catch {
        return null;
    }
}

async function passwordMatches(input, expected) {
    const [inputHash, expectedHash] = await Promise.all([
        crypto.subtle.digest('SHA-256', encoder.encode(input)),
        crypto.subtle.digest('SHA-256', encoder.encode(expected))
    ]);
    return constantTimeBytesEqual(new Uint8Array(inputHash), new Uint8Array(expectedHash));
}

async function hmac(value, secret) {
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
    return base64UrlEncode(new Uint8Array(signature));
}

function constantTimeEqual(a, b) {
    return constantTimeBytesEqual(encoder.encode(String(a || '')), encoder.encode(String(b || '')));
}

function constantTimeBytesEqual(a, b) {
    if (a.length !== b.length) return false;
    let difference = 0;
    for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
    return difference === 0;
}

function base64UrlEncode(bytes) {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(value) {
    let base64 = String(value).replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

function getCookie(request, name) {
    const header = request.headers.get('cookie') || '';
    for (const part of header.split(';')) {
        const index = part.indexOf('=');
        if (index === -1) continue;
        if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
    }
    return null;
}

function buildSessionCookie(request, value, maxAgeSeconds) {
    return SESSION_COOKIE + '=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + maxAgeSeconds + secureCookieAttribute(request);
}

function clearSessionCookie(request) {
    return SESSION_COOKIE + '=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' + secureCookieAttribute(request);
}

function secureCookieAttribute(request) {
    return new URL(request.url).protocol === 'https:' ? '; Secure' : '';
}

function hitRateLimit(key, limit, windowMs) {
    const now = Date.now();
    if (rateBuckets.size > 1000) {
        for (const [bucketKey, entry] of rateBuckets.entries()) {
            if (entry.reset <= now) rateBuckets.delete(bucketKey);
        }
    }

    let entry = rateBuckets.get(key);
    if (!entry || entry.reset <= now) {
        entry = { count: 0, reset: now + windowMs };
        rateBuckets.set(key, entry);
    }

    entry.count += 1;
    return {
        allowed: entry.count <= limit,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.reset - now) / 1000))
    };
}

function clientIp(request) {
    return request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
}

async function readJson(request) {
    try {
        return await request.json();
    } catch {
        return null;
    }
}

function validateAuthConfig(env) {
    if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 12) {
        return 'ADMIN_PASSWORD is missing or too short. Set it with: wrangler secret put ADMIN_PASSWORD';
    }
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 24) {
        return 'SESSION_SECRET is missing or too short. Set it with: wrangler secret put SESSION_SECRET';
    }
    return null;
}

function htmlResponse(html) {
    return new Response(html, {
        headers: securityHeaders({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store'
        })
    });
}

function json(data, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: securityHeaders({
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...extraHeaders
        })
    });
}

function securityHeaders(headers = {}) {
    return {
        'Content-Security-Policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
        ...headers
    };
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
