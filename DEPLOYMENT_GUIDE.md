# VELLON Website Deployment & Email Setup Guide

## Part 1: Cloudflare Pages Deployment

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vellon.git
git push -u origin main
```

### Step 2: Deploy to Cloudflare Pages
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Click **Pages** in the sidebar
3. Click **Create a project** → **Connect to Git**
4. Authorize Cloudflare to access your GitHub
5. Select your `vellon` repository
6. Configure build settings:
   - **Project name**: vellon (or your preferred name)
   - **Production branch**: main
   - **Build command**: (leave empty)
   - **Build output directory**: `/`
7. Click **Save and Deploy**

Your site will be live at: `https://vellon.pages.dev`

### Step 3: Add Custom Domain
1. In Cloudflare Pages, go to your project
2. Click **Custom domains** tab
3. Click **Set up a custom domain**
4. Enter your domain (e.g., `vellon.com`)
5. Click **Continue**
6. Add the DNS records shown:
   - **CNAME** record pointing to `vellon.pages.dev`
7. Wait for DNS propagation (usually 5-15 minutes)
8. SSL certificate is automatically provisioned

---

## Part 2: EmailJS Setup

### Step 1: Create EmailJS Account
1. Go to [EmailJS.com](https://www.emailjs.com)
2. Sign up for a free account
3. Verify your email

### Step 2: Add Email Service
1. Go to **Email Services**
2. Click **Add New Service**
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the connection steps
5. Note your **Service ID** (e.g., `service_abc123`)

### Step 3: Create Email Templates

**Template 1: Contact Form (for you to receive)**
1. Go to **Email Templates** → **Create New Template**
2. Template Name: `contact_form`
3. Template Content:
```
Subject: New Contact from {{from_name}}

From: {{from_name}}
Email: {{from_email}}
Phone: {{phone}}

Message:
{{message}}
```
4. Note the **Template ID** (e.g., `template_contact`)

**Template 2: Quote to Client**
1. Create another template
2. Template Name: `quote_email`
3. **CRITICAL: Set "To Email" field to:** `{{to_email}}` or `{{user_email}}` or `{{client_email}}`
   - This is the MOST IMPORTANT step - without this, emails won't go to users!
   - In the template editor, find the "To Email" field (usually at the top)
   - Replace any static email with: `{{to_email}}`
4. Template Content:
```
Subject: Your VELLON Project Quote

Dear {{client_name}},

Thank you for your interest in VELLON!

Here's your customized quote:

Project Type: {{site_type}}
Number of Pages: {{num_pages}}

Selected Features:
{{features}}

Project Description:
{{project_description}}

----------------------------
ESTIMATED TOTAL: {{total}}
----------------------------

This quote is valid for 30 days.

To proceed, reply to this email or contact us at:
- Email: contact@vellon.com
- Phone: +234 XXX XXX XXXX
- WhatsApp: wa.me/234XXXXXXXXXX

Best regards,
VELLON Team
```
5. Note the **Template ID** (e.g., `template_quote`)

**⚠️ IMPORTANT: Template Configuration**
- **To Email:** Must be set to `{{to_email}}` (not your admin email!)
- **From Name:** Set to `{{from_name}}` or use static value `VellonGroup`
- **From Email:** Your admin email (this is where it sends FROM)
- **Reply To:** Can be set to `{{reply_to}}` if you want replies to go to user

**Note:** The code sends `from_name: 'VellonGroup'` for quote emails, so you can either:
- Use `{{from_name}}` in the template's "From Name" field (recommended)
- Or set it to static value `VellonGroup` in the template

### Step 4: Get Your Public Key
1. Go to **Account** → **General**
2. Copy your **Public Key**

### Step 5: Add to Your Website

Add this in your `index.html` **after the Lucide Icons script** and **before styles**:

```html
<!-- EmailJS SDK -->
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
<script>
    (function() {
        emailjs.init('YOUR_PUBLIC_KEY');  // Replace with your public key
    })();
</script>
```

### Step 6: Add Email Functions to app.js

Add these functions to your `app.js`:

```javascript
// ==================== EMAIL FUNCTIONS ====================

// EmailJS Configuration - Replace with your actual IDs
const EMAILJS_CONFIG = {
    serviceId: 'YOUR_SERVICE_ID',      // e.g., 'service_abc123'
    contactTemplateId: 'template_contact',  // Contact form template
    quoteTemplateId: 'template_quote'       // Quote email template
};

// Send Contact Form
function sendContactForm(formData) {
    return emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.contactTemplateId, {
        from_name: formData.name,
        from_email: formData.email,
        phone: formData.phone || 'Not provided',
        message: formData.message
    });
}

// Send Quote to Client
function sendQuoteToClient(quoteData) {
    return emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.quoteTemplateId, {
        client_name: quoteData.name,
        client_email: quoteData.email,
        site_type: quoteData.siteType,
        num_pages: quoteData.numPages,
        features: quoteData.features.join('\n• '),
        project_description: quoteData.projectDescription || 'Not provided',
        total: '₦' + quoteData.total.toLocaleString()
    });
}

// Initialize Contact Form Handler
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i data-lucide="loader-2" class="spin"></i> Sending...';
        submitBtn.disabled = true;

        try {
            await sendContactForm({
                name: contactForm.querySelector('[name="name"]').value,
                email: contactForm.querySelector('[name="email"]').value,
                phone: contactForm.querySelector('[name="phone"]')?.value,
                message: contactForm.querySelector('[name="message"]').value
            });
            
            showToast('Message sent successfully!', 'success');
            contactForm.reset();
        } catch (error) {
            console.error('Email error:', error);
            showToast('Failed to send message. Please try again.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            lucide.createIcons();
        }
    });
}

// Add to your DOMContentLoaded event:
// initContactForm();
```

---

## Quick Reference

| Item | Where to Find |
|------|---------------|
| Public Key | EmailJS → Account → General |
| Service ID | EmailJS → Email Services → Your Service |
| Template ID | EmailJS → Email Templates → Your Template |

## Testing
1. Fill out the contact form on your site
2. Check your email for the message
3. Check EmailJS dashboard for delivery logs

---

## Troubleshooting

**Emails not sending?**
- Check browser console for errors
- Verify all IDs are correct
- Ensure EmailJS is initialized before forms

**Emails going to spam?**
- Use a professional email service
- Add SPF/DKIM records to your domain

**Need more emails?**
- Free tier: 200 emails/month
- Paid plans available at emailjs.com

---

## Part 3: Professional Email Setup (Optional)

### Option A: Cloudflare Email Routing (Free)

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Your Domain
2. Click **Email** → **Email Routing**
3. Click **Get started**
4. Add destination email (your Gmail, etc.)
5. Create routing rules:
   - `contact@vellon.com` → your personal email
   - `hello@vellon.com` → your personal email
   - Catch-all → your personal email
6. Add the required MX records

### Option B: Zoho Mail (Free for 1 user)

1. Go to [Zoho Mail](https://www.zoho.com/mail/zohomail-pricing.html)
2. Sign up for Free plan
3. Add your domain
4. Verify domain ownership via DNS
5. Add MX, SPF, and DKIM records:
   ```
   MX: mx.zoho.com (priority 10)
   MX: mx2.zoho.com (priority 20)
   SPF: v=spf1 include:zoho.com ~all
   ```
6. Create email accounts: `contact@vellon.com`, `hello@vellon.com`

### Option C: Google Workspace (Paid - $6/user/month)

1. Go to [Google Workspace](https://workspace.google.com)
2. Sign up with your domain
3. Add MX records as instructed
4. Full Gmail experience with your domain

---

## Part 4: Update Contact Email in Website

After setting up professional email, update these files:

### index.html
1. Find the floating email button:
   ```html
   <a href="mailto:hello@vellon.com" ...>
   ```
2. Update to your actual email

3. Find contact details section:
   ```html
   <p>hello@vellon.com</p>
   ```
4. Update to your actual email

### app.js (if using EmailJS)
Update the email template to send from your domain.

---

## DNS Records Quick Reference

| Record Type | Name | Value | Purpose |
|-------------|------|-------|---------|
| MX | @ | (varies by provider) | Email routing |
| TXT | @ | v=spf1 include:... ~all | Email authentication |
| CNAME | em._domainkey | (provided by email service) | DKIM signing |
| TXT | _dmarc | v=DMARC1; p=none | DMARC policy |

---

## WhatsApp Business Setup

1. **Update WhatsApp Number** in `index.html`:
   ```html
   <a href="https://wa.me/234XXXXXXXXXX" ...>
   ```
   Replace `234XXXXXXXXXX` with your Nigerian phone number (without +)

2. **WhatsApp Business App** (Recommended):
   - Download from Play Store/App Store
   - Set up business profile
   - Add catalog, business hours, etc.

3. **WhatsApp Business API** (For larger businesses):
   - Apply at [WhatsApp Business](https://business.whatsapp.com)
   - Integrate with CRM systems
