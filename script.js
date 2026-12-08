const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const sections = document.querySelectorAll('section[id]');
const contactForm = document.getElementById('contactForm');
const statusMessage = document.querySelector('.form-status');
const yearSpan = document.getElementById('year');
const themeToggle = document.querySelector('.theme-toggle');
const themeToggleText = document.querySelector('.theme-toggle-text');
const emailJsConfig = {
    // Replace these IDs with values from EmailJS. Set the template's recipient to your
    // Gmail address and its Reply-To field to {{reply_to}} in the EmailJS dashboard.
    serviceId: 'YOUR_EMAILJS_SERVICE_ID',
    templateId: 'YOUR_EMAILJS_TEMPLATE_ID',
    publicKey: 'YOUR_EMAILJS_PUBLIC_KEY'
};

const setTheme = (isBright) => {
    document.body.classList.toggle('bright-mode', isBright);

    if (themeToggle) {
        themeToggle.setAttribute('aria-pressed', String(isBright));
        themeToggle.setAttribute(
            'aria-label',
            isBright ? 'Switch to dark mode' : 'Switch to bright mode'
        );
    }

    if (themeToggleText) {
        themeToggleText.textContent = isBright ? 'Darkness' : 'Brightness';
    }
};

const savedTheme = localStorage.getItem('portfolio-theme');
setTheme(savedTheme === 'bright');

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isBright = !document.body.classList.contains('bright-mode');
        setTheme(isBright);
        localStorage.setItem('portfolio-theme', isBright ? 'bright' : 'dark');
    });
}

if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

const updateActiveLink = () => {
    let currentSection = 'home';

    sections.forEach((section) => {
        const top = window.scrollY;
        const offset = section.offsetTop - 140;
        const height = section.offsetHeight;

        if (top >= offset && top < offset + height) {
            currentSection = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-links a').forEach((link) => {
        const isActive = link.getAttribute('href') === `#${currentSection}`;
        link.classList.toggle('active', isActive);
    });
};

window.addEventListener('scroll', updateActiveLink);
updateActiveLink();

if (contactForm) {
    let isSending = false;

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (isSending) {
            return;
        }

        const nameField = contactForm.elements.namedItem('name');
        const emailField = contactForm.elements.namedItem('email');
        const subjectField = contactForm.elements.namedItem('subject');
        const messageField = contactForm.elements.namedItem('message');
        const submitButton = contactForm.querySelector('button[type="submit"]');
        const buttonLabel = submitButton && submitButton.querySelector('.button-label');

        if (!contactForm.reportValidity()) {
            return;
        }

        const templateParams = {
            name: nameField.value.trim(),
            email: emailField.value.trim(),
            reply_to: emailField.value.trim(),
            subject: subjectField.value.trim(),
            message: messageField.value.trim()
        };

        if (Object.values(templateParams).some((value) => !value)) {
            if (statusMessage) {
                statusMessage.textContent = 'Please fill in all fields before sending your message.';
                statusMessage.dataset.state = 'error';
            }
            return;
        }

        const configIsMissing = Object.values(emailJsConfig).some((value) =>
            value.startsWith('YOUR_EMAILJS_')
        );
        if (configIsMissing || !window.emailjs || typeof window.emailjs.send !== 'function') {
            if (statusMessage) {
                statusMessage.textContent = 'The contact form is not configured yet. Please try again later.';
                statusMessage.dataset.state = 'error';
            }
            return;
        }

        isSending = true;
        if (statusMessage) {
            statusMessage.textContent = 'Sending your message...';
            statusMessage.dataset.state = 'sending';
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.setAttribute('aria-busy', 'true');
        }
        if (buttonLabel) {
            buttonLabel.textContent = 'Sending...';
        }
        contactForm.setAttribute('aria-busy', 'true');

        try {
            await window.emailjs.send(
                emailJsConfig.serviceId,
                emailJsConfig.templateId,
                templateParams,
                { publicKey: emailJsConfig.publicKey }
            );

            if (statusMessage) {
                statusMessage.textContent = 'Message sent successfully!';
                statusMessage.dataset.state = 'success';
            }
            contactForm.reset();
        } catch (error) {
            console.error('EmailJS failed to send the contact form message:', error);
            if (statusMessage) {
                statusMessage.textContent = 'Sorry, your message could not be sent. Please try again later.';
                statusMessage.dataset.state = 'error';
            }
        } finally {
            isSending = false;
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.removeAttribute('aria-busy');
            }
            if (buttonLabel) {
                buttonLabel.textContent = 'Send Message';
            }
            contactForm.removeAttribute('aria-busy');
        }
    });
}
