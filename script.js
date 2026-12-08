const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const sections = document.querySelectorAll('section[id]');
const contactForm = document.getElementById('form');
const statusMessage = document.getElementById('form-status');
const yearSpan = document.getElementById('year');
const themeToggle = document.querySelector('.theme-toggle');
const themeToggleText = document.querySelector('.theme-toggle-text');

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

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const buttonLabel = submitButton && submitButton.querySelector('.button-label');

        if (!contactForm.reportValidity()) {
            return;
        }

        const requiredFields = contactForm.querySelectorAll('[required]');
        const hasBlankRequiredField = Array.from(requiredFields).some((field) => !field.value.trim());
        if (hasBlankRequiredField) {
            if (statusMessage) {
                statusMessage.textContent = 'Please fill in all fields before sending your message.';
                statusMessage.dataset.state = 'error';
            }
            return;
        }

        const accessKeyField = contactForm.querySelector('[name="access_key"]');
        const accessKey = accessKeyField ? accessKeyField.value.trim() : '';
        if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
            if (statusMessage) {
                statusMessage.textContent = 'Contact form setup is incomplete. Add your Web3Forms access key in index.html.';
                statusMessage.dataset.state = 'error';
            }
            return;
        }

        isSending = true;
        if (statusMessage) {
            statusMessage.textContent = 'Sending...';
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
            const formData = new FormData(contactForm);
            formData.set('name', String(formData.get('name') || '').trim());
            const email = String(formData.get('email') || '').trim();
            formData.set('email', email);
            formData.set('replyto', email);
            formData.set('message', String(formData.get('message') || '').trim());

            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Web3Forms submission failed.');
            }

            if (statusMessage) {
                statusMessage.textContent = 'Your message has been sent successfully!';
                statusMessage.dataset.state = 'success';
            }
            contactForm.reset();
        } catch (error) {
            console.error('Web3Forms failed to send the contact form message:', error);
            if (statusMessage) {
                statusMessage.textContent = 'Something went wrong. Please try again later.';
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
