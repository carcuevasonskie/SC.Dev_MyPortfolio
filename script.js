const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const sections = document.querySelectorAll('section[id]');
const contactForm = document.getElementById('contactForm');
const statusMessage = document.querySelector('.form-status');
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
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        if (!name || !email || !message) {
            if (statusMessage) {
                statusMessage.textContent = 'Please fill all fields before sending your message.';
                statusMessage.style.color = '#fca5a5';
            }
            return;
        }

        if (statusMessage) {
            statusMessage.textContent = `Opening your email app, ${name}...`;
            statusMessage.style.color = '#86efac';
        }

        const subject = encodeURIComponent(`Portfolio message from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:carcuevasonskie@gmail.com?subject=${subject}&body=${body}`;
        contactForm.reset();
    });
}
