/**
 * VELLON Website - JavaScript Application
 * SPA Router, Portfolio System, Quote Calculator, Animations, and Interactions
 */

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initRouter();
    initNavigation();
    initPortfolio();
    initSlider();
    initForms();
    initQuoteCalculator();
    initScrollReveal();

    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});

// ==================== SPA ROUTER ====================
function initRouter() {
    // Handle initial route
    handleRoute();

    // Listen for hash changes
    window.addEventListener('hashchange', handleRoute);

    // Handle navigation clicks
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // Check if it's a page navigation (not a scroll anchor)
            if (href.length > 1 && !href.includes('-section')) {
                // Let the hash change handle navigation
                return;
            }
        });
    });
}

function handleRoute() {
    let hash = window.location.hash.slice(1) || 'home';

    // Map hash to page
    const validPages = ['home', 'about', 'services', 'portfolio', 'contact', 'privacy', 'terms'];

    if (!validPages.includes(hash)) {
        hash = 'home';
    }

    navigateToPage(hash);
}

function navigateToPage(pageName) {
    const transition = document.getElementById('page-transition');
    const pages = document.querySelectorAll('.page');
    const navLinks = document.querySelectorAll('.nav-link');

    // Start transition
    transition.classList.add('active');

    setTimeout(() => {
        // Hide all pages
        pages.forEach(page => {
            page.classList.remove('page-active');
        });

        // Show target page
        const targetPage = document.getElementById(`page-${pageName}`);
        if (targetPage) {
            targetPage.classList.add('page-active');
        }

        // Update nav active state
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-page') === pageName) {
                link.classList.add('active');
            }
        });

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'instant' });

        // Re-initialize icons for the new page
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        // Trigger reveal animations
        triggerRevealAnimations();

        // End transition
        setTimeout(() => {
            transition.classList.remove('active');
        }, 100);

    }, 300);
}

// ==================== NAVIGATION ====================
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    // Sticky navbar on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// ==================== PORTFOLIO DATA ====================
// Portfolio images are now stored locally in assets/images/portfolio/
// To add a new project:
// 1. Add your screenshot image to assets/images/portfolio/ folder
// 2. Add a new entry to this array with the local image path
const portfolioProjects = [
    {
        id: 1,
        name: "Doncent Electronics",
        description: "Doncent Electronics is a leading provider of electronic components and solutions in Nigeria.",
        image: "assets/images/portfolio/project-1.png",
        link: "https://doncent.com.ng/",
        tags: ["Wordpress", "Mysql"]
    },
    {
        id: 2,
        name: "LearnZone",
        description: "A comprehensive educational platform for JAMB preparation, scholarships, university admissions, and academic success.",
        image: "assets/images/portfolio/project-2.png",
        link: "#",
        tags: ["Php", "Laravel", "Mysql"]
    },
    {
        id: 3,
        name: "LienHms",
        description: "A fully functional Hospital Management System, for Keeping records on patients records, hospital inventory and management of hospital staffs of hospital.",
        image: "assets/images/portfolio/project-3.png",
        link: "https://lienhms.com/",
        tags: ["Flutter", "Dart", "Firebase"]
    },
    {
        id: 4,
        name: "Moonshine Residence",
        description: "A fully functional Residential Estate Management System, for Keeping records on residents records, estate inventory and management of estate staffs of estate.",
        image: "assets/images/portfolio/project-4.png",
        link: "https://themoonshineresidence.com/",
        tags: ["Laravel", "MySql"]
    },
    {
        id: 5,
        name: "Transformers International",
        description: "A fully functional Church Platform, for Keeping records on church members records, church inventory and management of church staffs of church, prayer requests and more.",
        image: "assets/images/portfolio/project-5.png",
        link: "https://wethetransformers.org/home",
        tags: ["Laravel", "MySql","php"]
    },
    {
        id: 6,
        name: "Heart Afrika",
        description: "A Cardio Risk assessment webapp using machine learning and artificial intelligence",
        image: "assets/images/portfolio/project-6.png",
        link: "https://heartafrika.xyz/",
        tags: ["Python", "Flask", "MySql"]
    }
];

// Fallback image for projects without local images
const FALLBACK_IMAGE = "https://via.placeholder.com/800x500/0B1C2D/1F8FFF?text=Project+Screenshot";

// ==================== QUOTE CALCULATOR ====================
// Pricing configuration in Nigerian Naira (₦)
const PRICING = {
    siteTypes: {
        'landing': { name: 'Landing Page', basePrice: 150000 },
        'business': { name: 'Business Website', basePrice: 250000 },
        'ecommerce': { name: 'E-Commerce Store', basePrice: 500000 },
        'webapp': { name: 'Web Application', basePrice: 800000 },
        'custom': { name: 'Custom Solution', basePrice: 1000000 }
    },
    perPage: 15000,  // Price per additional page
    features: {
        'adminDashboard': { name: 'Admin Dashboard', price:70000 },
        'userDashboard': { name: 'User Dashboard', price: 50000 },
        'paymentGateway': { name: 'Payment Integration', price: 50000 },
        'seoOptimization': { name: 'SEO Optimization', price: 60000 },
        'analytics': { name: 'Analytics Dashboard', price: 80000 },
        'emailIntegration': { name: 'Email Integration', price: 30000 },
        'socialAuth': { name: 'Social Login', price: 20000 },
        'liveChat': { name: 'Live Chat Integration', price: 30000 }
    }
};

function initQuoteCalculator() {
    // Initialize home page calculator
    const calculatorForm = document.getElementById('quote-calculator');
    if (calculatorForm) {
        calculatorForm.addEventListener('change', () => calculateQuote('quote-calculator', 'quote-result'));
        calculatorForm.addEventListener('input', () => calculateQuote('quote-calculator', 'quote-result'));
        calculateQuote('quote-calculator', 'quote-result');
    }

    // Initialize contact page calculator
    const calculatorFormContact = document.getElementById('quote-calculator-contact');
    if (calculatorFormContact) {
        calculatorFormContact.addEventListener('change', () => calculateQuote('quote-calculator-contact', 'quote-result-contact'));
        calculatorFormContact.addEventListener('input', () => calculateQuote('quote-calculator-contact', 'quote-result-contact'));
        calculateQuote('quote-calculator-contact', 'quote-result-contact');
    }
}

function calculateQuote(formId = 'quote-calculator', resultId = 'quote-result') {
    const form = document.getElementById(formId);
    if (!form) return;

    const siteType = form.querySelector('[name="siteType"]')?.value || 'landing';
    const numPages = parseInt(form.querySelector('[name="numPages"]')?.value) || 1;
    const features = Array.from(form.querySelectorAll('[name="features"]:checked')).map(cb => cb.value);

    // Calculate base price
    let total = PRICING.siteTypes[siteType]?.basePrice || 150000;

    // Add per-page cost (first 5 pages included in base price)
    if (numPages > 5) {
        total += (numPages - 5) * PRICING.perPage;
    }

    // Add feature costs
    features.forEach(feature => {
        if (PRICING.features[feature]) {
            total += PRICING.features[feature].price;
        }
    });

    // Update display
    updateQuoteDisplay(total, siteType, numPages, features, resultId);
}

function updateQuoteDisplay(total, siteType, numPages, features, resultId = 'quote-result') {
    const resultContainer = document.getElementById(resultId);
    if (!resultContainer) return;

    const siteTypeName = PRICING.siteTypes[siteType]?.name || 'Website';
    const basePrice = PRICING.siteTypes[siteType]?.basePrice || 0;
    const extraPages = numPages > 5 ? numPages - 5 : 0;
    const pagesCost = extraPages * PRICING.perPage;

    let featuresHTML = '';
    let featuresTotal = 0;
    features.forEach(feature => {
        if (PRICING.features[feature]) {
            featuresTotal += PRICING.features[feature].price;
            featuresHTML += `
                <div class="quote-line-item">
                    <span>${PRICING.features[feature].name}</span>
                    <span>₦${PRICING.features[feature].price.toLocaleString()}</span>
                </div>
            `;
        }
    });

    // Determine form ID based on result ID
    const formId = resultId === 'quote-result-contact' ? 'quote-calculator-contact' : 'quote-calculator';
    
    resultContainer.innerHTML = `
        <div class="quote-breakdown">
            <h4>Quote Breakdown</h4>
            <div class="quote-line-item">
                <span>${siteTypeName} (Base)</span>
                <span>₦${basePrice.toLocaleString()}</span>
            </div>
            <div class="quote-line-item">
                <span>${numPages} Pages ${extraPages > 0 ? `(${extraPages} extra)` : '(included)'}</span>
                <span>${pagesCost > 0 ? '₦' + pagesCost.toLocaleString() : 'Included'}</span>
            </div>
            ${featuresHTML}
            <div class="quote-divider"></div>
            <div class="quote-total">
                <span>Estimated Total</span>
                <span class="quote-total-amount">₦${total.toLocaleString()}</span>
            </div>
        </div>
        <p class="quote-note">* This is an estimate. Final pricing may vary based on specific requirements.</p>
        <button type="button" class="btn btn-primary btn-block" onclick="requestQuote('${formId}')">
            Request Detailed Quote
        </button>
    `;
}

function requestQuote(formId = null) {
    // Try to find the form - check contact page form first, then main form
    let form = null;
    if (formId) {
        form = document.getElementById(formId);
    } else {
        form = document.getElementById('quote-calculator-contact') || document.getElementById('quote-calculator');
    }
    
    if (!form) {
        showToast('Quote form not found. Please refresh the page.', 'error');
        return;
    }

    const siteType = form.querySelector('[name="siteType"]')?.value || 'landing';
    const numPages = parseInt(form.querySelector('[name="numPages"]')?.value) || 1;
    const featureKeys = Array.from(form.querySelectorAll('[name="features"]:checked')).map(cb => cb.value);
    const features = featureKeys.map(key => PRICING.features[key]?.name || key);
    const projectDescription = form.querySelector('[name="projectDescription"]')?.value || '';
    const email = form.querySelector('[name="quoteEmail"]')?.value || '';

    const siteTypeName = PRICING.siteTypes[siteType]?.name || 'Website';
    const basePrice = PRICING.siteTypes[siteType]?.basePrice || 0;
    const extraPages = numPages > 5 ? numPages - 5 : 0;
    const pagesCost = extraPages * PRICING.perPage;
    
    // Calculate total
    let total = basePrice;
    if (extraPages > 0) {
        total += pagesCost;
    }
    featureKeys.forEach(featureKey => {
        if (PRICING.features[featureKey]) {
            total += PRICING.features[featureKey].price;
        }
    });

    // Check if we're on the contact page
    const isOnContactPage = window.location.hash === '#contact' || formId === 'quote-calculator-contact';

    // If on contact page and email is provided, send quote via email
    if (isOnContactPage && email) {
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast('Please enter a valid email address.', 'error');
            return;
        }

        // Send quote via email
        sendQuoteEmail({
            email: email,
            siteType: siteTypeName,
            numPages: numPages,
            features: features,
            projectDescription: projectDescription,
            total: total
        });
    } else if (isOnContactPage && !email) {
        // If on contact page but no email, show error
        showToast('Please enter your email address to receive the quote.', 'error');
        const emailInput = form.querySelector('[name="quoteEmail"]');
        if (emailInput) {
            emailInput.focus();
        }
    } else {
        // If not on contact page, navigate to contact page and pre-fill
        const contactMessage = document.getElementById('contact-message');
        if (contactMessage) {
            contactMessage.value = `Hi, I'm interested in getting a quote for:\n\nProject Type: ${siteTypeName}\nNumber of Pages: ${numPages}\nFeatures: ${features.length > 0 ? features.join(', ') : 'None selected'}\n\nPlease provide a detailed quote.`;
        }

        window.location.hash = '#contact';

        setTimeout(() => {
            const contactFormContainer = document.querySelector('.contact-form-container');
            if (contactFormContainer) {
                contactFormContainer.scrollIntoView({ behavior: 'smooth' });
            }
        }, 400);

        showToast('Quote details added to contact form!', 'success');
    }
}

// Function to send quote email
function sendQuoteEmail(quoteData) {
    // Check if EmailJS is available
    if (typeof emailjs === 'undefined') {
        console.error('EmailJS is not loaded. Check if the script is included in index.html');
        sendQuoteViaMailto(quoteData);
        return;
    }

    if (!window.EMAILJS_CONFIG) {
        console.error('EMAILJS_CONFIG is not defined. Check app.js configuration.');
        sendQuoteViaMailto(quoteData);
        return;
    }

    // Use EmailJS to send the quote
    const submitBtn = document.querySelector('button[onclick*="requestQuote"]');
    const originalText = submitBtn ? submitBtn.textContent : 'Request Detailed Quote';
    
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Quote...';
    }

    // Build features list
    const featuresList = quoteData.features.length > 0 
        ? quoteData.features.map(f => `• ${f}`).join('\n')
        : 'None selected';

    const templateParams = {
        to_email: quoteData.email,      // Recipient email - use {{to_email}} in template
        user_email: quoteData.email,    // Alternative parameter name
        client_email: quoteData.email,  // Alternative parameter name
        reply_to: quoteData.email,     // Reply-to address
        from_name: 'VellonGroup',       // Sender name - use {{from_name}} in template
        client_name: quoteData.email.split('@')[0], // Use email prefix as name
        site_type: quoteData.siteType,
        num_pages: quoteData.numPages,
        features: featuresList,
        project_description: quoteData.projectDescription || 'Not provided',
        total: '₦' + quoteData.total.toLocaleString()
    };

    console.log('=== Sending Quote Email ===');
    console.log('Recipient Email:', quoteData.email);
    console.log('All params:', templateParams);
    console.log('Service ID:', window.EMAILJS_CONFIG.serviceId);
    console.log('Template ID:', window.EMAILJS_CONFIG.quoteTemplateId);
    console.log('EmailJS loaded:', typeof emailjs !== 'undefined');
    console.log('');
    console.log('⚠️ IMPORTANT: Make sure your EmailJS template has "To Email" field set to: {{to_email}} or {{user_email}} or {{client_email}}');

    emailjs.send(
        window.EMAILJS_CONFIG.serviceId,
        window.EMAILJS_CONFIG.quoteTemplateId,
        templateParams
    ).then((response) => {
        console.log('EmailJS success:', response.status, response.text);
        showToast('Quote sent successfully to your email!', 'success');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }).catch((error) => {
        // Log detailed error information
        console.error('=== EmailJS Error Details ===');
        console.error('Status Code:', error.status);
        console.error('Error Text:', error.text);
        console.error('Full Error:', error);
        
        // Try to extract more details
        if (error.text) {
            console.error('Error Message:', error.text);
        }
        if (error.response) {
            console.error('Response:', error.response);
        }
        
        // Show more specific error message
        let errorMessage = 'Failed to send email. ';
        if (error.status) {
            errorMessage += `Status: ${error.status}. `;
        }
        if (error.text) {
            errorMessage += error.text;
        } else if (error.message) {
            errorMessage += error.message;
        } else {
            errorMessage += 'Please check console for details.';
        }
        
        // Common error messages
        if (error.text && error.text.includes('Template')) {
            errorMessage += '\n\n⚠️ Check: Template ID might be incorrect. Use the actual Template ID from EmailJS dashboard (format: template_xxxxxxx)';
        }
        if (error.text && error.text.includes('Service')) {
            errorMessage += '\n\n⚠️ Check: Service ID might be incorrect.';
        }
        
        showToast(errorMessage, 'error');
        
        // Fallback to mailto link
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
        sendQuoteViaMailto(quoteData);
    });
}

// Fallback function to display quote details (when EmailJS is not configured)
function sendQuoteViaMailto(quoteData) {
    const featuresList = quoteData.features.length > 0 
        ? quoteData.features.map(f => `• ${f}`).join('\n')
        : 'None selected';

    // Create a formatted quote text
    const quoteText = `VELLON PROJECT QUOTE\n\n` +
        `Project Type: ${quoteData.siteType}\n` +
        `Number of Pages: ${quoteData.numPages}\n\n` +
        `Selected Features:\n${featuresList}\n\n` +
        `Project Description:\n${quoteData.projectDescription || 'Not provided'}\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `ESTIMATED TOTAL: ₦${quoteData.total.toLocaleString()}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `This quote is valid for 30 days.\n\n` +
        `To proceed, please contact us at:\n` +
        `Email: hello@vellon.com\n` +
        `We'll send a detailed quote to: ${quoteData.email}`;

    // Copy to clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(quoteText).then(() => {
            showToast('Quote details copied to clipboard! We\'ll contact you at ' + quoteData.email, 'success');
        }).catch(() => {
            // If clipboard fails, show in alert
            alert('QUOTE DETAILS:\n\n' + quoteText + '\n\n(Please copy this information)\n\nWe\'ll contact you at: ' + quoteData.email);
            showToast('Quote details displayed. We\'ll contact you at ' + quoteData.email, 'info');
        });
    } else {
        // Fallback to alert if clipboard API not available
        alert('QUOTE DETAILS:\n\n' + quoteText + '\n\n(Please copy this information)\n\nWe\'ll contact you at: ' + quoteData.email);
        showToast('Quote details displayed. We\'ll contact you at ' + quoteData.email, 'info');
    }

    // Note: To enable automatic email sending, configure EmailJS
    // See DEPLOYMENT_GUIDE.md for EmailJS setup instructions
}

function formatNaira(amount) {
    return '₦' + amount.toLocaleString();
}

// ==================== PORTFOLIO GRID ====================
function initPortfolio() {
    const portfolioGrid = document.getElementById('portfolio-grid');

    if (!portfolioGrid) return;

    portfolioGrid.innerHTML = portfolioProjects.map(project => `
        <article class="portfolio-item reveal">
            <div class="portfolio-image">
                <img src="${project.image}" alt="${project.name} - ${project.description} | VELLON Portfolio Project" loading="lazy" width="800" height="500" onerror="this.src='${FALLBACK_IMAGE}'">
                <div class="portfolio-overlay">
                    <a href="${project.link}" target="_blank" rel="noopener noreferrer">
                        <i data-lucide="external-link"></i>
                        Visit Site
                    </a>
                </div>
            </div>
            <div class="portfolio-content">
                <h3>${project.name}</h3>
                <p>${project.description}</p>
                <div class="portfolio-tags">
                    ${project.tags.map(tag => `<span class="portfolio-tag">${tag}</span>`).join('')}
                </div>
            </div>
        </article>
    `).join('');

    // Re-initialize icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// ==================== PORTFOLIO SLIDER ====================
let currentSlide = 0;
let slideInterval;

function initSlider() {
    const sliderTrack = document.getElementById('slider-track');
    const dotsContainer = document.getElementById('slider-dots');

    if (!sliderTrack || !dotsContainer) return;

    // Create slides
    sliderTrack.innerHTML = portfolioProjects.slice(0, 4).map(project => `
        <div class="slide">
            <div class="slide-image-wrapper">
                <div class="slide-image" style="background-image: url('${project.image}')" onerror="this.style.backgroundImage='url(${FALLBACK_IMAGE})'"></div>
            </div>
            <div class="slide-content">
                <h3>${project.name}</h3>
                <p>${project.description}</p>
                <a href="${project.link}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                    View Project
                </a>
            </div>
        </div>
    `).join('');

    // Create dots
    const slideCount = Math.min(portfolioProjects.length, 4);
    dotsContainer.innerHTML = Array(slideCount).fill(0).map((_, i) =>
        `<button class="slider-dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>`
    ).join('');

    // Add event listeners
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToSlide(currentSlide - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToSlide(currentSlide + 1);
        });
    }

    // Dot navigation
    dotsContainer.querySelectorAll('.slider-dot').forEach(dot => {
        dot.addEventListener('click', () => {
            goToSlide(parseInt(dot.getAttribute('data-slide')));
        });
    });

    // Auto-play (optional - uncomment to enable)
    // startAutoPlay();

    // Touch/Swipe support
    initTouchSwipe(sliderTrack);
}

function goToSlide(index) {
    const slideCount = Math.min(portfolioProjects.length, 4);
    const sliderTrack = document.getElementById('slider-track');
    const dots = document.querySelectorAll('.slider-dot');

    // Handle wrap-around
    if (index < 0) index = slideCount - 1;
    if (index >= slideCount) index = 0;

    currentSlide = index;

    // Move track
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;

    // Update dots
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
    });

    // Reset autoplay timer if running
    if (slideInterval) {
        clearInterval(slideInterval);
        startAutoPlay();
    }
}

function startAutoPlay() {
    slideInterval = setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 5000);
}

function initTouchSwipe(element) {
    let startX = 0;
    let endX = 0;

    element.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    element.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const diff = startX - endX;
        const threshold = 50;

        if (Math.abs(diff) > threshold) {
            if (diff > 0) {
                goToSlide(currentSlide + 1);
            } else {
                goToSlide(currentSlide - 1);
            }
        }
    }
}

// ==================== FORMS ====================
function initForms() {
    const forms = document.querySelectorAll('.contact-form');

    forms.forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });
}

function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // Validate form
    if (!validateForm(data)) {
        showToast('Please fill in all required fields.', 'error');
        return;
    }

    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    // Simulate form submission (replace with actual API call)
    setTimeout(() => {
        submitBtn.classList.remove('loading');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;

        // Show success message
        showToast('Thank you! Your message has been sent.', 'success');

        // Reset form
        form.reset();
    }, 1500);
}

function validateForm(data) {
    // Basic validation
    for (const key in data) {
        if (typeof data[key] === 'string' && !data[key].trim()) {
            return false;
        }
    }

    // Email validation
    if (data.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            return false;
        }
    }

    return true;
}

function showToast(message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Create new toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Auto-hide after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// ==================== SCROLL REVEAL ANIMATIONS ====================
function initScrollReveal() {
    // Add reveal class to elements
    const revealElements = document.querySelectorAll(
        '.service-card, .value-card, .portfolio-item, .service-detail, .about-col, .contact-item'
    );

    revealElements.forEach((el, index) => {
        el.classList.add('reveal');
        el.classList.add(`reveal-delay-${(index % 6) + 1}`);
    });

    // Set up Intersection Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all reveal elements
    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });
}

function triggerRevealAnimations() {
    // Reset and re-trigger animations on page change
    setTimeout(() => {
        document.querySelectorAll('.reveal').forEach(el => {
            if (isInViewport(el)) {
                el.classList.add('visible');
            }
        });
    }, 100);
}

function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// ==================== UTILITY FUNCTIONS ====================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ==================== EXPORT FOR GLOBAL ACCESS ====================
window.VellonApp = {
    navigateToPage,
    goToSlide,
    showToast,
    portfolioProjects,
    calculateQuote,
    requestQuote,
    PRICING
};

// ==================== EMAIL FUNCTIONS ====================

// EmailJS Configuration
// IMPORTANT: Template IDs must be the ACTUAL IDs from your EmailJS dashboard
// They look like: template_abc123xyz (not just 'template_quote')
// To find them: EmailJS Dashboard → Email Templates → Click on template → Copy the Template ID
const EMAILJS_CONFIG = {
    serviceId: 'service_jb3nr8r',      // ✅ This looks correct (format: service_xxxxx)
    contactTemplateId: 'template_sa4dmgt',  // ⚠️ Replace with actual ID from dashboard
    quoteTemplateId: 'template_kda4xw1'       // ⚠️ Replace with actual ID from dashboard
};

// Expose to window for use in other functions
window.EMAILJS_CONFIG = EMAILJS_CONFIG;

// Diagnostic function to test EmailJS setup
window.testEmailJSSetup = function() {
    console.log('=== EmailJS Setup Diagnostic ===');
    console.log('1. EmailJS loaded:', typeof emailjs !== 'undefined');
    console.log('2. EMAILJS_CONFIG:', window.EMAILJS_CONFIG);
    console.log('3. Service ID:', window.EMAILJS_CONFIG?.serviceId);
    console.log('4. Quote Template ID:', window.EMAILJS_CONFIG?.quoteTemplateId);
    console.log('5. Contact Template ID:', window.EMAILJS_CONFIG?.contactTemplateId);
    
    if (typeof emailjs === 'undefined') {
        console.error('❌ EmailJS is NOT loaded. Check if script is included in index.html');
        return false;
    }
    
    if (!window.EMAILJS_CONFIG) {
        console.error('❌ EMAILJS_CONFIG is NOT defined');
        return false;
    }
    
    // Check if template IDs look like placeholders
    if (window.EMAILJS_CONFIG.quoteTemplateId === 'template_quote' || 
        window.EMAILJS_CONFIG.contactTemplateId === 'template_contact') {
        console.warn('⚠️ WARNING: Template IDs look like placeholders!');
        console.warn('EmailJS template IDs should be unique strings like: template_abc123xyz');
        console.warn('Please update them with actual IDs from your EmailJS dashboard');
        return false;
    }
    
    console.log('✅ Basic setup looks correct');
    return true;
};

// Send Contact Form
function sendContactForm(formData) {
    return emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.contactTemplateId, {
        from_name: formData.name,  // User's name
        sender_name: 'VellonGroup', // Company name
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