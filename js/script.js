// Main script extracted from index.html

// Load translations from assets/translations.json
let translations = {};
fetch('assets/translations.json')
  .then(res => res.json())
  .then(data => { translations = data; })
  .catch(err => { console.error('Could not load translations:', err); });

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

// Load includes first (header/footer), then apply translations to newly inserted content
loadIncludes().then(() => {
    waitForTranslationsAndApply('en');
    try { setTestimonial(currentTestimonial); } catch(e) {}
});

// --- Light/Dark Mode Toggle ---
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const icon = document.getElementById('themeIcon');
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// --- Testimonial Carousel ---
const testimonials = [
    {
        text: '"Sangita and her team understood our vision perfectly and turned our Kothrud house into a beautiful home. Highly recommended!"',
        name: "Riya Sharma",
        loc: "Mumbai",
        img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80"
    },
    {
        text: '"The modular kitchen design is absolutely stunning and so functional. The handover was on time without any hassle."',
        name: "Amit Deshmukh",
        loc: "Pune",
        img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80"
    },
    {
        text: '"Exceptional corporate office setup. It boosted our team morale. Kudos to Room & Bloom Interiors!"',
        name: "Neha Patil",
        loc: "Pune",
        img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&q=80"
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

// Auto transition testimonials
setInterval(() => {
    currentTestimonial = (currentTestimonial + 1) % testimonials.length;
    setTestimonial(currentTestimonial);
}, 5000);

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
