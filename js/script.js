// Main script extracted from index.html

// Ensure dark mode by default on all pages
(function ensureDefaultDarkMode(){
    function enableDark(){
        try {
            if (!document.body) return;
            document.body.classList.add('dark-mode');
            const icon = document.getElementById('themeIcon');
            if (icon) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            }
        } catch(e){}
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', enableDark);
    } else {
        enableDark();
    }
})();

// Load translations from assets/translations.json
let translations = {};
fetch('assets/translations.json')
  .then(res => res.json())
  .then(data => { translations = data; })
  .catch(err => { console.error('Could not load translations:', err); });

let contactInfo = {};
fetch('assets/contact-info.json')
    .then(res => res.json())
    .then(data => { contactInfo = data; })
    .catch(err => { console.error('Could not load contact information:', err); });

// Small helper: load HTML fragments into elements with `data-include` attribute
async function loadIncludes() {
    const includes = document.querySelectorAll('[data-include]');
    const tasks = Array.from(includes).map(async el => {
        const url = el.getAttribute('data-include');
        if (!url) return;
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to load ' + url + ' (' + res.status + ')');
            const text = await res.text();
            el.innerHTML = text;

            // Execute any inline scripts inside the included fragment
            const scripts = el.querySelectorAll('script');
            scripts.forEach(s => {
                const ns = document.createElement('script');
                if (s.src) {
                    ns.src = s.src;
                    ns.async = false;
                } else {
                    ns.textContent = s.textContent;
                }
                document.head.appendChild(ns);
                s.remove();
            });
        } catch (err) {
            console.error(err);
        }
    });
    await Promise.all(tasks);
}

function applyTranslations(lang = 'en') {
    const elems = document.querySelectorAll('[data-i18n]');
    elems.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) el.innerText = translations[lang][key];
    });
}

function waitForTranslationsAndApply(lang = 'en'){
    if (Object.keys(translations).length === 0) {
        setTimeout(() => waitForTranslationsAndApply(lang), 200);
    } else {
        applyTranslations(lang);
    }
}

function applyContactInfo() {
    const phoneHref = `tel:+91${contactInfo.phone}`;
    const emailHref = `mailto:${contactInfo.email}`;
    const whatsappHref = `https://wa.me/91${contactInfo.phone}?text=${encodeURIComponent(contactInfo.whatsappMessage)}`;

    document.querySelectorAll('[data-contact="phone-link"]').forEach(el => el.href = phoneHref);
    document.querySelectorAll('[data-contact="phone-display"]').forEach(el => el.innerText = contactInfo.phoneDisplay);
    document.querySelectorAll('[data-contact="email-link"]').forEach(el => el.href = emailHref);
    document.querySelectorAll('[data-contact="email"]').forEach(el => el.innerText = contactInfo.email);
    document.querySelectorAll('[data-contact="whatsapp-link"]').forEach(el => el.href = whatsappHref);
    document.querySelectorAll('[data-contact="instagram-link"]').forEach(el => el.href = contactInfo.instagram);
    document.querySelectorAll('[data-contact="location"]').forEach(el => el.innerText = contactInfo.location);
    document.querySelectorAll('[data-contact-email-form]').forEach(form => {
        form.addEventListener('submit', event => {
            event.preventDefault();
            window.location.href = emailHref;
        });
    });
}

// Load includes first (header/footer), then apply translations to newly inserted content
loadIncludes().then(() => {
    const applyContactWhenReady = () => {
        if (Object.keys(contactInfo).length === 0) {
            setTimeout(applyContactWhenReady, 50);
            return;
        }
        applyContactInfo();
    };
    applyContactWhenReady();
    waitForTranslationsAndApply('en');
    initMobileMenu();
    try { setTestimonial(currentTestimonial); } catch(e) {}
    try { setTimeGreeting(); } catch(e) {}
});

function initMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const menu = document.getElementById('primary-navigation');
    if (!toggle || !menu) return;

    const setMenuState = (isOpen) => {
        menu.classList.toggle('is-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        const icon = toggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars', !isOpen);
            icon.classList.toggle('fa-times', isOpen);
        }
    };

    toggle.addEventListener('click', () => {
        setMenuState(!menu.classList.contains('is-open'));
    });
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => setMenuState(false));
    });
    document.addEventListener('click', event => {
        if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenuState(false);
    });
}

// --- Light/Dark Mode Toggle ---
function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    document.documentElement.classList.toggle('dark-mode', isDarkMode);
    const icon = document.getElementById('themeIcon');
    if (isDarkMode) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// --- Testimonial Carousel ---
// Simple avatar generator (single-letter SVG) for male/female avatars
function avatarData(letter, bg) {
        const svg = `
        <svg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'>
            <rect width='100%' height='100%' rx='20' fill='${bg}' />
            <text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Poppins, sans-serif' font-size='64' fill='#ffffff'>${letter}</text>
        </svg>`;
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const testimonials = [
    {
        text: '"Sangita and her team understood our vision perfectly and turned our Kothrud house into a beautiful home. Highly recommended!"',
        name: "Riya Sharma",
        loc: "Bhugaon",
        gender: 'female',
        img: avatarData('R', '#d66d8c')
    },
    {
        text: '"The modular kitchen design is absolutely stunning and so functional. The handover was on time without any hassle."',
        name: "Amit Deshmukh",
        loc: "Wakad",
        gender: 'male',
        img: avatarData('A', '#4aa3ff')
    },
    {
        text: '"Exceptional corporate office setup. It boosted our team morale. Kudos to Room & Bloom Interiors!"',
        name: "Neha Patil",
        loc: "Shivaji Nagar",
        gender: 'female',
        img: avatarData('N', '#d66d8c')
    },
    {
        text: '"Sangita brought warmth and character to every corner of our home. The final design feels completely ours."',
        name: "Siddhant Kumar",
        loc: "Ravet",
        gender: 'male',
        img: avatarData('S', '#4aa3ff')
    },
    {
        text: '"From the first consultation to the final styling, the team was thoughtful, creative and easy to work with."',
        name: "Priya Chaure",
        loc: "Pune",
        gender: 'female',
        img: avatarData('P', '#d66d8c')
    },
    {
        text: '"Our new living room is both elegant and practical. Every detail was planned beautifully and delivered as promised."',
        name: "Rahul Mehta",
        loc: "Pune",
        gender: 'male',
        img: avatarData('R', '#4aa3ff')
    }
];

let currentTestimonial = 0;
function setTestimonial(index) {
    currentTestimonial = index;
    document.getElementById('testimonialText').innerText = testimonials[index].text;
    document.getElementById('testimonialName').innerText = testimonials[index].name;
    document.getElementById('testimonialLoc').innerText = testimonials[index].loc;
    document.getElementById('testimonialImg').src = testimonials[index].img;
    
    const dots = document.querySelectorAll('.carousel-dots .dot');
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

function showPreviousTestimonial() {
    setTestimonial((currentTestimonial - 1 + testimonials.length) % testimonials.length);
}

function showNextTestimonial() {
    setTestimonial((currentTestimonial + 1) % testimonials.length);
}

// --- Vernacular Language Support (Hindi, Marathi, English) ---
function changeLanguage() {
    const lang = document.getElementById('langSwitch').value;
    const elements = document.querySelectorAll('[data-i18n]');

    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            el.innerText = translations[lang][key];
        }
    });
}
// translations are applied by waitForTranslationsAndApply after includes are loaded

// --- Time-based Greeter ---
function getTimeGreeting() {
    const d = new Date();
    const h = d.getHours();
    if (h >= 5 && h < 12) return 'Good morning';
    if (h >= 12 && h < 16) return 'Good afternoon';
    // Use 'Good evening' for late afternoon/evening hours; do not return 'Good night'
    if (h >= 16 && h < 24) return 'Good evening';
    // Between 21:00 - 05:00, return empty to show no greeting
    return '';
}

function setTimeGreeting() {
    const el = document.getElementById('timeGreeting');
    if (!el) return;
    const g = getTimeGreeting();
    if (!g) {
        el.style.display = 'none';
    } else {
        el.style.display = '';
        el.innerText = g;
    }
}
