/**
 * VELLON Website - JavaScript Application
 * SPA Router, Portfolio System, Quote Calculator, Animations, and Interactions
 */

// ==================== INITIALIZATION ====================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initRouter();
    initNavigation();
    initPortfolio();
    initSlider();
    initForms();
    initQuoteCalculator();
    initScrollReveal();
    initScrollProgress();
    initFloatingButtons();
    initCounters();
    initTiltCards();
    initMagneticElements();
    initCursorGlow();
    initFooterYear();

    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});

// ==================== SPA ROUTER ====================
function initRouter() {
    // Handle initial route without covering the first paint with a transition
    handleRoute(false);

    // Listen for hash changes
    window.addEventListener('hashchange', () => handleRoute(true));
}

function handleRoute(animate = true) {
    let hash = window.location.hash.slice(1) || 'home';

    // Map hash to page
    const validPages = ['home', 'about', 'services', 'portfolio', 'contact', 'privacy', 'terms'];

    if (!validPages.includes(hash)) {
        hash = 'home';
    }

    navigateToPage(hash, animate);
}

function activatePage(pageName) {
    const pages = document.querySelectorAll('.page');
    const navLinks = document.querySelectorAll('.nav-link');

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
    window.scrollTo({ top: 0, behavior: 'auto' });

    // Re-initialize icons for the new page
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Trigger reveal animations
    triggerRevealAnimations();
}

function navigateToPage(pageName, animate = true) {
    const transition = document.getElementById('page-transition');

    if (!animate || prefersReducedMotion || !transition) {
        activatePage(pageName);
        return;
    }

    // Start transition
    transition.classList.add('active');

    setTimeout(() => {
        activatePage(pageName);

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
        const isOpen = navMenu.classList.toggle('active');
        navToggle.classList.toggle('active', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    const closeMobileMenu = () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
    };

    // Close mobile menu on link click
    document.querySelectorAll('.nav-link, .nav-cta-mobile').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Close mobile menu with Escape or an outside click
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMobileMenu();
    });

    document.addEventListener('click', (event) => {
        if (!navMenu.classList.contains('active')) return;
        if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
            closeMobileMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1024) closeMobileMenu();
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
        description: "E-commerce platform for electronics, appliances, power systems, and accessories with product search, promotions, and nationwide customer support.",
        image: "assets/images/portfolio/project-1.webp",
        link: "https://doncent.com.ng/",
        tags: ["E-commerce", "Electronics", "Retail"]
    },
    {
        id: 2,
        name: "CareerNation",
        description: "Recruitment and HR consulting platform connecting employers with specialized staffing, executive search, training, and career opportunities.",
        image: "assets/images/portfolio/project-2.webp",
        link: "https://careernation.com/",
        tags: ["Staffing", "HR Consulting", "Recruitment"]
    },
    {
        id: 3,
        name: "XIOMIN",
        description: "Vehicle investment platform presenting verified vehicle opportunities, operational transparency, and structured investor payout workflows.",
        image: "assets/images/portfolio/project-3.webp",
        link: "https://xiomin.autos/",
        tags: ["Fintech", "Vehicle Investment", "Mobility"]
    },
    {
        id: 4,
        name: "Glazhouse",
        description: "Asset and real-estate management platform showcasing property, healthcare, construction, and investment services with an investor portal.",
        image: "assets/images/portfolio/project-4.webp",
        link: "https://glazhousecorp.com/home",
        tags: ["Asset Management", "Real Estate", "Investor Portal"]
    },
    {
        id: 5,
        name: "Winners Medicare",
        description: "Medical equipment and laboratory solutions commerce platform for healthcare products, consumables, professional services, and procurement support.",
        image: "assets/images/portfolio/project-5.webp",
        link: "https://winnersmedicare.com/",
        tags: ["Healthcare", "Medical Equipment", "E-commerce"]
    },
    {
        id: 6,
        name: "HeartAfrika",
        description: "AI-powered cardiac risk assessment platform designed for preventive heart care, patient education, and clinical decision support across Africa.",
        image: "assets/images/portfolio/project-6.webp",
        link: "https://heartafrika.xyz/",
        tags: ["AI/ML", "Preventive Care", "HealthTech"]
    },
    {
        id: 7,
        name: "FarmPal",
        description: "Farm records and financial intelligence platform for crop budgets, inventory, market prices, and day-to-day farm decision-making.",
        image: "assets/images/portfolio/project-7.webp",
        link: "https://farmpalapp.com/",
        tags: ["AgriTech", "Financial Intelligence", "Farm Records"]
    },
    {
        id: 8,
        name: "Soul and Scripts",
        description: "Literary magazine and creative-services platform for publishing articles, poetry, storytelling, interviews, and personal brand content.",
        image: "assets/images/portfolio/project-8.webp",
        link: "https://soulandscripts.com/",
        tags: ["Publishing", "Creative Services", "Editorial"]
    },
    {
        id: 9,
        name: "Martins Damien Talent Management",
        description: "Football talent-management platform for player representation, scouting, career development, and global club opportunities.",
        image: "assets/images/portfolio/project-9.webp",
        link: "https://martinsdamientalents.com/",
        tags: ["Sports", "Talent Management", "Scouting"]
    },
    {
        id: 10,
        name: "SMAfrica",
        description: "Youth-led African health platform connecting communities with quality healthcare through partnerships, digital solutions, outreach programs, and health-system strengthening.",
        image: "assets/images/portfolio/project-10.webp",
        link: "https://smafrica.org/",
        tags: ["Healthcare", "NGO", "Community Impact"]
    }
];

// Fallback image for projects without local images
const FALLBACK_IMAGE = "assets/images/Logo.png";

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

    const siteType = form.querySelector('[name="siteType"]:checked')?.value || form.querySelector('[name="siteType"]')?.value || 'landing';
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

    const siteType = form.querySelector('[name="siteType"]:checked')?.value || form.querySelector('[name="siteType"]')?.value || 'landing';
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
                    ${project.link ? `
                        <a href="${project.link}" target="_blank" rel="noopener noreferrer">
                            <i data-lucide="external-link"></i>
                            Visit Site
                        </a>
                    ` : `
                        <a href="#contact">
                            <i data-lucide="arrow-right"></i>
                            Request Details
                        </a>
                    `}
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
    sliderTrack.innerHTML = portfolioProjects.map(project => `
        <div class="slide">
            <div class="slide-image-wrapper">
                <img class="slide-image" src="${project.image}" alt="" loading="eager" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
            </div>
            <div class="slide-content">
                <div class="portfolio-tags slide-tags">
                    ${project.tags.map(tag => `<span class="portfolio-tag">${tag}</span>`).join('')}
                </div>
                <h3>${project.name}</h3>
                <p>${project.description}</p>
                ${project.link ? `
                    <a href="${project.link}" class="btn btn-primary magnetic" target="_blank" rel="noopener noreferrer">
                        View Project
                    </a>
                ` : `
                    <a href="#contact" class="btn btn-primary magnetic">
                        Request Details
                    </a>
                `}
            </div>
        </div>
    `).join('');

    // Create dots
    const slideCount = portfolioProjects.length;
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

    // Auto-play with pause affordances
    if (!prefersReducedMotion) {
        startAutoPlay();
        const slider = sliderTrack.closest('.portfolio-slider');
        if (slider) {
            slider.addEventListener('mouseenter', () => clearInterval(slideInterval));
            slider.addEventListener('mouseleave', () => startAutoPlay());
            slider.addEventListener('focusin', () => clearInterval(slideInterval));
            slider.addEventListener('focusout', () => startAutoPlay());
        }
    }

    // Touch/Swipe support
    initTouchSwipe(sliderTrack);
}

function goToSlide(index) {
    const slideCount = portfolioProjects.length;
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
    clearInterval(slideInterval);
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

async function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // Validate form
    if (!validateForm(form)) {
        showToast('Please fill in all required fields.', 'error');
        return;
    }

    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
        if (typeof emailjs === 'undefined') {
            throw new Error('Email service unavailable');
        }

        await sendContactForm({
            name: data.name,
            email: data.email,
            phone: data.phone,
            subject: data.subject,
            message: data.message
        });

        showToast('Thank you! Your message has been sent.', 'success');
        form.reset();
    } catch (error) {
        console.error('Contact form delivery error:', error);

        const subject = encodeURIComponent(data.subject || 'VELLON project inquiry');
        const body = encodeURIComponent(`Name: ${data.name}
Email: ${data.email}

Message:
${data.message}`);
        showToast('Opening your email client as a fallback...', 'info');
        window.location.href = `mailto:support@vellon.com?subject=${subject}&body=${body}`;
    } finally {
        submitBtn.classList.remove('loading');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function validateForm(form) {
    if (!form.checkValidity()) {
        form.reportValidity();
        return false;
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
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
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
        '.service-card, .value-card, .portfolio-item, .service-detail, .about-col, .contact-item, .problem-card, .process-step, .review-card, .tech-tag, .affiliate-badges span'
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

// ==================== ADVANCED INTERACTIONS ====================
function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    let ticking = false;
    const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        ticking = false;
    };

    const requestUpdate = () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    };

    updateProgress();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
}

function initFloatingButtons() {
    const floatingButtons = document.querySelector('.floating-buttons');
    if (!floatingButtons) return;

    let formControlActive = false;
    const updateVisibility = () => {
        floatingButtons.classList.toggle('visible', window.scrollY > 240 && !formControlActive);
    };

    document.addEventListener('focusin', (event) => {
        if (event.target.matches('input, textarea, select')) {
            formControlActive = true;
            updateVisibility();
        }
    });

    document.addEventListener('focusout', (event) => {
        if (event.target.matches('input, textarea, select')) {
            formControlActive = false;
            updateVisibility();
        }
    });

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
}

function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const setFinalValue = (counter) => {
        counter.textContent = counter.dataset.target || '0';
    };

    if (prefersReducedMotion) {
        counters.forEach(setFinalValue);
        return;
    }

    const animateCounter = (counter) => {
        const target = parseInt(counter.dataset.target || '0', 10);
        const duration = 1500;
        const start = performance.now();

        const tick = (now) => {
            const elapsed = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 4);
            counter.textContent = String(Math.round(target * eased));

            if (elapsed < 1) {
                window.requestAnimationFrame(tick);
            } else {
                counter.textContent = String(target);
            }
        };

        window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.45 });

    counters.forEach(counter => observer.observe(counter));
}

function initTiltCards() {
    if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

    const cards = document.querySelectorAll('.tilt-card, [data-tilt]');
    cards.forEach(card => {
        card.addEventListener('mousemove', (event) => {
            if (window.innerWidth < 900) return;

            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) - 0.5;
            const y = ((event.clientY - rect.top) / rect.height) - 0.5;
            const rotateX = (-y * 7).toFixed(2);
            const rotateY = (x * 9).toFixed(2);

            if (card.hasAttribute('data-tilt')) {
                card.style.transform = `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            } else {
                card.style.setProperty('--rx', `${rotateX}deg`);
                card.style.setProperty('--ry', `${rotateY}deg`);
            }
        });

        card.addEventListener('mouseleave', () => {
            if (card.hasAttribute('data-tilt')) {
                card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
            } else {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            }
        });
    });
}

function initMagneticElements() {
    if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

    document.querySelectorAll('.magnetic').forEach(element => {
        element.addEventListener('mousemove', (event) => {
            const rect = element.getBoundingClientRect();
            const x = event.clientX - rect.left - (rect.width / 2);
            const y = event.clientY - rect.top - (rect.height / 2);
            const strength = element.classList.contains('nav-cta') ? 0.12 : 0.16;

            element.style.setProperty('--mx', `${(x * strength).toFixed(1)}px`);
            element.style.setProperty('--my', `${(y * strength).toFixed(1)}px`);
        });

        element.addEventListener('mouseleave', () => {
            element.style.setProperty('--mx', '0px');
            element.style.setProperty('--my', '0px');
        });
    });
}

function initCursorGlow() {
    if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener('mousemove', (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        glow.style.opacity = '1';
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', () => {
        glow.style.opacity = '0';
    });

    const render = () => {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        glow.style.transform = `translate3d(${currentX - 210}px, ${currentY - 210}px, 0)`;
        window.requestAnimationFrame(render);
    };

    window.requestAnimationFrame(render);
}

function initFooterYear() {
    const yearTarget = document.getElementById('current-year');
    if (yearTarget) {
        yearTarget.textContent = String(new Date().getFullYear());
    }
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
    initScrollReveal,
    initTiltCards,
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
        subject: formData.subject || 'VELLON website inquiry',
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