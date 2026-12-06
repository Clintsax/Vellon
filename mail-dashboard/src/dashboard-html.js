export const DASHBOARD_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>VELLON Mail Dashboard</title>
<style>
:root {
    --bg: #07111f;
    --bg-soft: #0b1b31;
    --panel: rgba(255, 255, 255, 0.075);
    --panel-strong: rgba(255, 255, 255, 0.12);
    --border: rgba(255, 255, 255, 0.14);
    --text: #f4f8ff;
    --muted: #9fb0ca;
    --muted-strong: #c5d1e6;
    --blue: #41a6ff;
    --cyan: #54e0ff;
    --green: #39d98a;
    --amber: #ffc857;
    --red: #ff6b7a;
    --shadow: 0 24px 80px rgba(0, 0, 0, 0.36);
    color-scheme: dark;
}

* { box-sizing: border-box; }
html { min-height: 100%; }
body {
    min-height: 100vh;
    margin: 0;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: var(--text);
    background:
        radial-gradient(circle at 10% 10%, rgba(65, 166, 255, 0.2), transparent 32rem),
        radial-gradient(circle at 88% 8%, rgba(84, 224, 255, 0.13), transparent 30rem),
        radial-gradient(circle at 45% 100%, rgba(89, 74, 255, 0.16), transparent 34rem),
        var(--bg);
}

body::before {
    content: "";
    position: fixed;
    inset: 0;
    pointer-events: none;
    background-image:
        linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 52px 52px;
    mask-image: linear-gradient(to bottom, rgba(0,0,0,0.75), transparent 72%);
}

button, input, textarea { font: inherit; }
button { cursor: pointer; }
button:disabled { cursor: not-allowed; opacity: 0.62; }

.shell {
    width: min(1180px, calc(100% - 32px));
    margin: 0 auto;
    padding: 28px 0 56px;
    position: relative;
}

.topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 34px;
}

.brand { display: flex; align-items: center; gap: 13px; }
.logo {
    width: 45px;
    height: 45px;
    display: grid;
    place-items: center;
    border-radius: 14px;
    color: #06111f;
    font-weight: 900;
    font-size: 24px;
    background: linear-gradient(135deg, var(--cyan), var(--blue));
    box-shadow: 0 12px 32px rgba(65, 166, 255, 0.28);
}
.brand-title { font-size: 15px; font-weight: 800; letter-spacing: 0.16em; }
.brand-subtitle { color: var(--muted); font-size: 12px; margin-top: 3px; }
.header-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
.sender-pill, .secure-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 1px solid var(--border);
    background: rgba(255,255,255,0.07);
    color: var(--muted-strong);
    border-radius: 999px;
    padding: 9px 13px;
    font-size: 13px;
}
.sender-pill::before, .secure-pill::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: var(--green);
    box-shadow: 0 0 0 4px rgba(57, 217, 138, 0.13);
}

.hidden { display: none !important; }
.panel {
    border: 1px solid var(--border);
    background: linear-gradient(145deg, rgba(255,255,255,0.105), rgba(255,255,255,0.055));
    box-shadow: var(--shadow);
    backdrop-filter: blur(18px);
    border-radius: 28px;
}

.login-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(340px, 0.85fr);
    gap: 28px;
    align-items: center;
    min-height: 650px;
}
.eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    color: var(--cyan);
    border: 1px solid rgba(84,224,255,0.24);
    background: rgba(84,224,255,0.075);
    padding: 8px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
}
.eyebrow::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.login-copy h1, .hero h1 {
    margin: 20px 0 18px;
    font-size: clamp(42px, 7vw, 78px);
    line-height: 0.95;
    letter-spacing: -0.055em;
}
.login-copy p, .hero p {
    color: var(--muted);
    font-size: 17px;
    line-height: 1.75;
    max-width: 680px;
}
.feature-list { display: grid; gap: 13px; margin-top: 30px; padding: 0; list-style: none; }
.feature-list li { display: flex; gap: 12px; color: var(--muted-strong); align-items: flex-start; }
.check {
    flex: 0 0 auto;
    width: 23px;
    height: 23px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: #06111f;
    background: var(--green);
    font-size: 13px;
    font-weight: 900;
    margin-top: 1px;
}
.login-panel { padding: 30px; }
.panel-heading { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; margin-bottom: 24px; }
.panel-heading h2 { margin: 0 0 7px; font-size: 25px; letter-spacing: -0.02em; }
.panel-heading p { margin: 0; color: var(--muted); line-height: 1.6; font-size: 14px; }

.field { display: grid; gap: 8px; margin-bottom: 18px; }
.field label { color: var(--muted-strong); font-size: 13px; font-weight: 750; }
.field small { color: var(--muted); line-height: 1.45; }
input, textarea {
    width: 100%;
    border: 1px solid rgba(255,255,255,0.15);
    outline: none;
    border-radius: 15px;
    color: var(--text);
    background: rgba(3, 12, 24, 0.58);
    padding: 13px 14px;
    transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
}
input:focus, textarea:focus {
    border-color: rgba(84,224,255,0.72);
    box-shadow: 0 0 0 4px rgba(84,224,255,0.1);
    background: rgba(3, 12, 24, 0.78);
}
textarea { resize: vertical; min-height: 148px; line-height: 1.55; }
.input-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }

.primary-button, .ghost-button, .text-button {
    border: 0;
    border-radius: 15px;
    min-height: 47px;
    padding: 0 18px;
    font-weight: 800;
    transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, background 160ms ease;
}
.primary-button {
    color: #05111f;
    background: linear-gradient(135deg, var(--cyan), var(--blue));
    box-shadow: 0 16px 38px rgba(65,166,255,0.25);
}
.primary-button:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 20px 44px rgba(65,166,255,0.32); }
.ghost-button {
    color: var(--text);
    border: 1px solid var(--border);
    background: rgba(255,255,255,0.075);
}
.ghost-button:hover { background: rgba(255,255,255,0.12); }
.text-button { color: var(--cyan); background: transparent; padding: 0 8px; min-height: auto; }
.full-width { width: 100%; }

.form-status { min-height: 22px; margin: 13px 0 0; color: var(--muted); font-size: 13px; line-height: 1.5; }
.form-status.error { color: var(--red); }
.form-status.success { color: var(--green); }
.form-status.warning { color: var(--amber); }

.dashboard { display: grid; gap: 24px; }
.hero { padding: 30px; overflow: hidden; position: relative; }
.hero::after {
    content: "";
    position: absolute;
    width: 280px;
    height: 280px;
    right: -90px;
    top: -120px;
    background: radial-gradient(circle, rgba(84,224,255,0.2), transparent 68%);
    pointer-events: none;
}
.hero h1 { font-size: clamp(34px, 5vw, 58px); margin-bottom: 12px; }
.hero-meta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; position: relative; z-index: 1; }
.compose-grid { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 24px; align-items: start; }
.composer { padding: 28px; }
.side-stack { display: grid; gap: 20px; position: sticky; top: 20px; }
.side-card { padding: 23px; }
.side-card h3 { margin: 0 0 14px; font-size: 18px; }
.side-card p, .side-card li { color: var(--muted); font-size: 13px; line-height: 1.65; }
.side-card ul { padding-left: 18px; margin: 10px 0 0; }
.result-box {
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(3,12,24,0.42);
    border-radius: 18px;
    padding: 16px;
    margin-top: 14px;
    overflow-wrap: anywhere;
}
.result-label { color: var(--muted); font-size: 11px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 5px; }
.result-value { font-size: 14px; font-weight: 750; line-height: 1.45; }
.result-value.good { color: var(--green); }

.file-drop {
    border: 1px dashed rgba(84,224,255,0.38);
    border-radius: 18px;
    padding: 18px;
    background: rgba(84,224,255,0.045);
    display: grid;
    gap: 10px;
}
.file-drop strong { font-size: 14px; }
.file-drop span { color: var(--muted); font-size: 12px; line-height: 1.5; }
.file-input-hidden { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.attachment-list { display: grid; gap: 9px; margin-top: 10px; }
.attachment-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.055);
    border-radius: 14px;
    padding: 10px 12px;
}
.attachment-name { font-size: 13px; font-weight: 750; overflow-wrap: anywhere; }
.attachment-size { color: var(--muted); font-size: 12px; margin-top: 2px; }
.remove-file {
    border: 0;
    background: rgba(255,107,122,0.12);
    color: var(--red);
    border-radius: 10px;
    padding: 7px 9px;
    font-size: 12px;
    font-weight: 800;
}
.checkbox-row { display: flex; align-items: flex-start; gap: 10px; margin: 6px 0 14px; color: var(--muted-strong); font-size: 13px; line-height: 1.45; }
.checkbox-row input { width: auto; margin-top: 2px; }
.form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 22px; }
.character-count { margin-left: auto; color: var(--muted); font-size: 12px; }

@media (max-width: 920px) {
    .login-layout, .compose-grid { grid-template-columns: 1fr; }
    .login-layout { min-height: auto; }
    .side-stack { position: static; }
}

@media (max-width: 620px) {
    .shell { width: min(100% - 20px, 1180px); padding-top: 16px; }
    .topbar { align-items: flex-start; flex-direction: column; }
    .header-actions { justify-content: flex-start; }
    .login-copy h1 { font-size: 42px; }
    .login-panel, .composer, .hero, .side-card { padding: 20px; border-radius: 22px; }
    .input-grid { grid-template-columns: 1fr; }
    .form-actions { align-items: stretch; flex-direction: column; }
    .form-actions button { width: 100%; }
    .character-count { margin-left: 0; }
}
</style>
</head>
<body>
<div class="shell">
    <header class="topbar">
        <div class="brand">
            <div class="logo">V</div>
            <div>
                <div class="brand-title">VELLON</div>
                <div class="brand-subtitle">Secure Mail Operations</div>
            </div>
        </div>
        <div class="header-actions">
            <span class="sender-pill" id="sender-pill">support@vellon.org</span>
            <button class="ghost-button hidden" id="logout-button" type="button">Sign out</button>
        </div>
    </header>

    <section class="login-layout" id="login-view">
        <div class="login-copy">
            <span class="eyebrow">Cloudflare Email Service</span>
            <h1>Send support emails from one secure dashboard.</h1>
            <p>Compose branded transactional emails, attach files, and deliver them through your configured Cloudflare Email Sending domain without exposing API keys in the browser.</p>
            <ul class="feature-list">
                <li><span class="check">✓</span><span>Password-protected Cloudflare Worker session with signed cookies and CSRF protection.</span></li>
                <li><span class="check">✓</span><span>Plain-text and branded HTML versions are generated automatically for every message.</span></li>
                <li><span class="check">✓</span><span>Optional CC, BCC, reply-to address, custom HTML, and up to five attachments.</span></li>
            </ul>
        </div>

        <form class="panel login-panel" id="login-form">
            <div class="panel-heading">
                <div>
                    <h2>Sign in</h2>
                    <p>Enter the dashboard password configured as a Cloudflare Worker secret.</p>
                </div>
            </div>
            <div class="field">
                <label for="login-password">Dashboard password</label>
                <input id="login-password" type="password" autocomplete="current-password" required>
            </div>
            <button class="primary-button full-width" id="login-submit" type="submit">Access dashboard</button>
            <p class="form-status" id="login-status" role="status" aria-live="polite"></p>
        </form>
    </section>

    <main class="dashboard hidden" id="dashboard-view">
        <section class="panel hero">
            <span class="eyebrow">Compose & Send</span>
            <h1>Mail dashboard</h1>
            <p>Send customer-facing support email through Cloudflare. Recipients must be verified while the Cloudflare account is on the Workers Free plan.</p>
            <div class="hero-meta">
                <span class="secure-pill">Protected session</span>
                <span class="secure-pill">Cloudflare delivery</span>
                <span class="secure-pill">HTML + text</span>
            </div>
        </section>

        <form class="compose-grid" id="compose-form">
            <section class="panel composer">
                <div class="panel-heading">
                    <div>
                        <h2>New email</h2>
                        <p>Separate multiple recipients with commas. The sender is fixed by the Worker configuration.</p>
                    </div>
                </div>

                <div class="field">
                    <label for="to">To *</label>
                    <input id="to" type="text" autocomplete="email" placeholder="customer@example.com, team@example.com" required>
                </div>

                <div class="input-grid">
                    <div class="field">
                        <label for="cc">CC</label>
                        <input id="cc" type="text" placeholder="Optional">
                    </div>
                    <div class="field">
                        <label for="bcc">BCC</label>
                        <input id="bcc" type="text" placeholder="Optional">
                    </div>
                </div>

                <div class="input-grid">
                    <div class="field">
                        <label for="reply-to">Reply-To</label>
                        <input id="reply-to" type="email" placeholder="support@vellon.org">
                    </div>
                    <div class="field">
                        <label for="subject">Subject *</label>
                        <input id="subject" type="text" maxlength="200" required>
                    </div>
                </div>

                <div class="field">
                    <label for="message">Message *</label>
                    <textarea id="message" placeholder="Write the plain-text version of your email here." required></textarea>
                    <small>If no custom HTML is supplied, VELLON automatically creates a branded HTML email from this text.</small>
                </div>

                <label class="checkbox-row" for="custom-html-toggle">
                    <input id="custom-html-toggle" type="checkbox">
                    <span>Supply a custom HTML version instead of the automatic branded template</span>
                </label>

                <div class="field hidden" id="html-field">
                    <label for="html-message">Custom HTML</label>
                    <textarea id="html-message" placeholder="<p>Hello,</p><p>Your custom HTML email content goes here.</p>"></textarea>
                </div>

                <div class="field">
                    <label>Attachments</label>
                    <div class="file-drop">
                        <strong>Add files</strong>
                        <span>Up to 5 attachments, 20 MB total. Files are encoded in the browser and transmitted only to your authenticated Worker.</span>
                        <div>
                            <button class="ghost-button" id="attachment-button" type="button">Choose files</button>
                            <input class="file-input-hidden" id="attachment-input" type="file" multiple>
                        </div>
                        <div class="attachment-list" id="attachment-list"></div>
                    </div>
                </div>

                <div class="form-actions">
                    <button class="primary-button" id="send-button" type="submit">Send email</button>
                    <button class="ghost-button" id="reset-button" type="button">Clear form</button>
                    <span class="character-count" id="character-count">0 characters</span>
                </div>
                <p class="form-status" id="compose-status" role="status" aria-live="polite"></p>
            </section>

            <aside class="side-stack">
                <section class="panel side-card">
                    <h3>Delivery result</h3>
                    <p id="result-empty">No email has been sent in this session yet.</p>
                    <div class="result-box hidden" id="result-detail">
                        <div class="result-label">Status</div>
                        <div class="result-value good" id="result-status">Sent</div>
                        <br>
                        <div class="result-label">Message ID</div>
                        <div class="result-value" id="result-message-id">—</div>
                        <br>
                        <div class="result-label">Summary</div>
                        <div class="result-value" id="result-summary">—</div>
                    </div>
                </section>

                <section class="panel side-card">
                    <h3>Cloudflare notes</h3>
                    <ul>
                        <li>Workers Free can send only to verified destination addresses.</li>
                        <li>The sender domain must be onboarded under Email Service → Email Sending.</li>
                        <li>DNS and sender activation can take several minutes after onboarding.</li>
                        <li>Total Cloudflare email size, including attachments, must remain below 25 MiB.</li>
                    </ul>
                </section>

                <section class="panel side-card">
                    <h3>Security</h3>
                    <p>The Cloudflare email binding remains server-side. This dashboard uses an HttpOnly signed session cookie, CSRF token validation, strict security headers, and basic login/send rate limits.</p>
                </section>
            </aside>
        </form>
    </main>
</div>
<script>
(function () {
    'use strict';

    var state = {
        csrfToken: null,
        mailFrom: null,
        attachments: [],
        readingFiles: 0,
        pendingBytes: 0,
        attachmentEpoch: 0,
        sending: false
    };

    function byId(id) { return document.getElementById(id); }

    function setStatus(element, message, type) {
        element.textContent = message || '';
        element.className = 'form-status' + (type ? ' ' + type : '');
    }

    function setLoading(button, loading, loadingText, normalText) {
        button.disabled = loading;
        button.textContent = loading ? loadingText : normalText;
    }

    function senderEmail(mailFrom) {
        if (!mailFrom) return 'support@vellon.org';
        if (typeof mailFrom === 'string') return mailFrom;
        return mailFrom.email || 'support@vellon.org';
    }

    function senderLabel(mailFrom) {
        if (!mailFrom) return 'support@vellon.org';
        if (typeof mailFrom === 'string') return mailFrom;
        if (mailFrom.name && mailFrom.email) return mailFrom.name + ' <' + mailFrom.email + '>';
        return mailFrom.email || 'support@vellon.org';
    }

    function responseData(response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
            return { response: response, data: data };
        });
    }

    function showLogin(message) {
        byId('login-view').classList.remove('hidden');
        byId('dashboard-view').classList.add('hidden');
        byId('logout-button').classList.add('hidden');
        if (message) setStatus(byId('login-status'), message, 'warning');
    }

    function showDashboard(data) {
        state.csrfToken = data.csrfToken;
        state.mailFrom = data.mailFrom;
        byId('sender-pill').textContent = senderLabel(data.mailFrom);
        if (!byId('reply-to').value) byId('reply-to').value = senderEmail(data.mailFrom);
        byId('login-view').classList.add('hidden');
        byId('dashboard-view').classList.remove('hidden');
        byId('logout-button').classList.remove('hidden');
    }

    function checkSession() {
        fetch('/api/session', { credentials: 'same-origin' })
            .then(responseData)
            .then(function (result) {
                if (result.data.authenticated) showDashboard(result.data);
                else showLogin();
            })
            .catch(function () {
                showLogin('Could not verify the current session. Refresh and try again.');
            });
    }

    function login(event) {
        event.preventDefault();
        var button = byId('login-submit');
        var password = byId('login-password').value;
        setLoading(button, true, 'Signing in…', 'Access dashboard');
        setStatus(byId('login-status'), '', '');

        fetch('/api/login', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: password })
        })
            .then(responseData)
            .then(function (result) {
                if (!result.response.ok) throw new Error(result.data.error || 'Sign in failed');
                byId('login-password').value = '';
                showDashboard(result.data);
            })
            .catch(function (error) {
                setStatus(byId('login-status'), error.message, 'error');
            })
            .finally(function () {
                setLoading(button, false, 'Signing in…', 'Access dashboard');
            });
    }

    function logout() {
        fetch('/api/logout', { method: 'POST', credentials: 'same-origin' })
            .finally(function () { window.location.reload(); });
    }

    function formatBytes(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function attachmentTotal() {
        return state.attachments.reduce(function (total, item) { return total + item.size; }, 0);
    }

    function renderAttachments() {
        var list = byId('attachment-list');
        list.innerHTML = '';
        state.attachments.forEach(function (item) {
            var row = document.createElement('div');
            row.className = 'attachment-item';

            var detail = document.createElement('div');
            var name = document.createElement('div');
            name.className = 'attachment-name';
            name.textContent = item.filename;
            var size = document.createElement('div');
            size.className = 'attachment-size';
            size.textContent = formatBytes(item.size) + ' · ' + item.type;
            detail.appendChild(name);
            detail.appendChild(size);

            var remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'remove-file';
            remove.textContent = 'Remove';
            remove.addEventListener('click', function () {
                state.attachments = state.attachments.filter(function (candidate) { return candidate.id !== item.id; });
                renderAttachments();
            });

            row.appendChild(detail);
            row.appendChild(remove);
            list.appendChild(row);
        });
    }

    function readAttachment(file) {
        state.readingFiles += 1;
        state.pendingBytes += file.size;
        var epoch = state.attachmentEpoch;
        var reader = new FileReader();
        reader.onload = function () {
            var result = String(reader.result || '');
            var commaIndex = result.indexOf(',');
            if (epoch === state.attachmentEpoch) {
                state.attachments.push({
                    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(),
                    filename: file.name,
                    type: file.type || 'application/octet-stream',
                    content: commaIndex >= 0 ? result.slice(commaIndex + 1) : result,
                    size: file.size
                });
            }
            state.readingFiles -= 1;
            state.pendingBytes = Math.max(0, state.pendingBytes - file.size);
            renderAttachments();
        };
        reader.onerror = function () {
            state.readingFiles -= 1;
            state.pendingBytes = Math.max(0, state.pendingBytes - file.size);
            setStatus(byId('compose-status'), 'Could not read ' + file.name, 'error');
        };
        reader.readAsDataURL(file);
    }

    function chooseFiles() {
        byId('attachment-input').click();
    }

    function filesSelected(event) {
        var files = Array.prototype.slice.call(event.target.files || []);
        var maxBytes = 20 * 1024 * 1024;

        files.forEach(function (file) {
            if (state.attachments.length + state.readingFiles >= 5) {
                setStatus(byId('compose-status'), 'A maximum of 5 attachments is allowed.', 'error');
                return;
            }
            if (attachmentTotal() + state.pendingBytes + file.size > maxBytes) {
                setStatus(byId('compose-status'), 'Total attachment size must stay below 20 MB.', 'error');
                return;
            }
            readAttachment(file);
        });

        event.target.value = '';
    }

    function updateCharacterCount() {
        var count = byId('message').value.length;
        byId('character-count').textContent = count.toLocaleString() + (count === 1 ? ' character' : ' characters');
    }

    function resetForm() {
        byId('compose-form').reset();
        byId('html-field').classList.add('hidden');
        byId('reply-to').value = senderEmail(state.mailFrom);
        state.attachmentEpoch += 1;
        state.attachments = [];
        renderAttachments();
        updateCharacterCount();
        setStatus(byId('compose-status'), '', '');
    }

    function sendEmail(event) {
        event.preventDefault();
        if (state.sending) return;
        if (state.readingFiles > 0) {
            setStatus(byId('compose-status'), 'Wait for attachments to finish loading before sending.', 'warning');
            return;
        }
        if (!state.csrfToken) {
            setStatus(byId('compose-status'), 'Your session is not ready. Refresh and sign in again.', 'error');
            return;
        }

        var includeCustomHtml = byId('custom-html-toggle').checked;
        var payload = {
            to: byId('to').value,
            cc: byId('cc').value,
            bcc: byId('bcc').value,
            replyTo: byId('reply-to').value,
            subject: byId('subject').value,
            text: byId('message').value,
            attachments: state.attachments.map(function (item) {
                return {
                    filename: item.filename,
                    type: item.type,
                    content: item.content
                };
            })
        };

        if (includeCustomHtml) payload.html = byId('html-message').value;
        if (!payload.to.trim() || !payload.subject.trim() || !payload.text.trim()) {
            setStatus(byId('compose-status'), 'Recipient, subject, and message are required.', 'error');
            return;
        }

        state.sending = true;
        var button = byId('send-button');
        setLoading(button, true, 'Sending…', 'Send email');
        setStatus(byId('compose-status'), 'Sending securely through Cloudflare…', '');

        fetch('/api/send', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'x-csrf-token': state.csrfToken
            },
            body: JSON.stringify(payload)
        })
            .then(responseData)
            .then(function (result) {
                if (!result.response.ok) throw new Error(result.data.error || 'Email sending failed');
                byId('result-empty').classList.add('hidden');
                byId('result-detail').classList.remove('hidden');
                byId('result-status').textContent = 'Accepted by Cloudflare';
                byId('result-message-id').textContent = result.data.messageId || 'No message ID returned';
                byId('result-summary').textContent = result.data.recipientCount + ' recipient(s), ' + result.data.attachmentCount + ' attachment(s)';
                setStatus(byId('compose-status'), 'Email accepted by Cloudflare Email Sending.', 'success');
            })
            .catch(function (error) {
                setStatus(byId('compose-status'), error.message, 'error');
                if (/Authentication required|Invalid CSRF/i.test(error.message)) showLogin('Your session expired. Sign in again.');
            })
            .finally(function () {
                state.sending = false;
                setLoading(button, false, 'Sending…', 'Send email');
            });
    }

    function toggleHtmlField() {
        byId('html-field').classList.toggle('hidden', !byId('custom-html-toggle').checked);
    }

    function init() {
        byId('login-form').addEventListener('submit', login);
        byId('logout-button').addEventListener('click', logout);
        byId('compose-form').addEventListener('submit', sendEmail);
        byId('reset-button').addEventListener('click', resetForm);
        byId('attachment-button').addEventListener('click', chooseFiles);
        byId('attachment-input').addEventListener('change', filesSelected);
        byId('custom-html-toggle').addEventListener('change', toggleHtmlField);
        byId('message').addEventListener('input', updateCharacterCount);
        renderAttachments();
        updateCharacterCount();
        checkSession();
    }

    init();
})();
</script>
</body>
</html>
`;
