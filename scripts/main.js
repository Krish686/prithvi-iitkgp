// ===========================
// MAIN UI & ANIMATIONS
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Mobile Menu Logic
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeMenu = document.getElementById('closeMenu');

    function toggleMenu(show) {
        if (!mobileMenu) return;
        const isOpen = show !== undefined ? show : !mobileMenu.classList.contains('active');
        mobileMenu.classList.toggle('active', isOpen);
    }

    if (hamburger) hamburger.addEventListener('click', () => toggleMenu(true));
    if (closeMenu) closeMenu.addEventListener('click', () => toggleMenu(false));

    // Close menu when clicking a link
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => toggleMenu(false));
    });

    // 2. Newsletter Subscription
    window.handleNewsletterSubmit = async function(e) {
        e.preventDefault();
        const btn = e.target.querySelector('.news-btn');
        const originalContent = btn.innerHTML;
        
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

        try {
            if(typeof emailjs !== 'undefined') {
                await emailjs.sendForm('service_3rh241b', 'template_djrpfme', e.target);
                showToast('Subscribed!', "success");
                e.target.reset();
            } else {
                console.warn("EmailJS not loaded");
            }
        } catch (error) {
            showToast('Failed to subscribe.', "error");
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalContent;
        }
    };

    // 3. GSAP Scroll Reveal
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        gsap.utils.toArray('.reveal').forEach(elem => {
            gsap.from(elem, {
                y: 50, opacity: 0, duration: 1, ease: 'power3.out',
                scrollTrigger: { trigger: elem, start: "top 85%", once: true }
            });
        });
    }

    // 4. Vanilla Tilt (3D Card Effect)
    if (typeof VanillaTilt !== 'undefined') {
        const tiltElements = document.querySelectorAll('[data-tilt]');
        if (tiltElements.length > 0) {
            VanillaTilt.init(tiltElements, {
                max: 10,
                speed: 400,
                glare: true,
                "max-glare": 0.5,
            });
        }
    }

    // 5. Scroll Progress Bar
    window.addEventListener('scroll', () => {
        const scrollProgress = document.getElementById('scroll-progress');
        if (scrollProgress) {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            scrollProgress.style.width = scrolled + "%";
        }
    });

    // 6. Magnetic Buttons (Hover Effect)
    const buttons = document.querySelectorAll('.btn-primary');
    buttons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            btn.style.transform = `translate(${(x - rect.width/2)/5}px, ${(y - rect.height/2)/5}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0, 0)';
        });
    });
});

// 7. Preloader (Runs after window load)
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => {
            preloader.style.visibility = 'hidden';
            // Trigger Hero Animation
            const heroText = document.querySelector('.hero h1');
            if(heroText) heroText.classList.add('reveal-active');
        }, 500);
    }
});