/* ==========================================================================
   Aashraya — Portfolio
   Interactions: preloader, header state, reveal animations, counters,
   sliders (Swiper), scroll-to-top and contact form.
   ========================================================================== */
(function () {
    'use strict';

    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

    /* ---------- Preloader ---------- */
    function hidePreloader() {
        document.body.classList.add('is-loaded');
    }
    if (document.readyState === 'complete') {
        hidePreloader();
    } else {
        window.addEventListener('load', hidePreloader);
    }
    // Safety net: never let the preloader stick around.
    setTimeout(hidePreloader, 1800);

    /* ---------- Header scrolled state ---------- */
    var header = $('#siteHeader');
    var goTop = $('#goTop');

    function onScroll() {
        var y = window.pageYOffset || document.documentElement.scrollTop;
        if (header) header.classList.toggle('is-scrolled', y > 30);
        if (goTop) goTop.classList.toggle('is-visible', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (goTop) {
        goTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- Reveal on scroll ---------- */
    var revealEls = $$('[data-reveal]');
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || prefersReduced) {
        revealEls.forEach(function (el) { el.classList.add('is-in'); });
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ---------- Counters ---------- */
    var counters = $$('.counter');

    function animateCounter(el) {
        var target = parseInt(el.getAttribute('data-target'), 10) || 0;
        var duration = 1600;
        var start = null;

        function step(ts) {
            if (!start) start = ts;
            var progress = Math.min((ts - start) / duration, 1);
            // easeOutExpo
            var eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            el.textContent = String(Math.round(target * eased));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = String(target);
            }
        }
        window.requestAnimationFrame(step);
    }

    if (counters.length) {
        if (!('IntersectionObserver' in window) || prefersReduced) {
            counters.forEach(function (el) {
                el.textContent = el.getAttribute('data-target');
            });
        } else {
            var counterObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            counters.forEach(function (el) { counterObserver.observe(el); });
        }
    }

    /* ---------- Sliders (Swiper) ---------- */
    function initSwipers() {
        if (typeof Swiper === 'undefined') return;

        // Awards: vertical looping list
        var awardEl = $('#awardSwiper');
        if (awardEl) {
            new Swiper(awardEl, {
                direction: 'vertical',
                slidesPerView: 3,
                spaceBetween: 0,
                loop: true,
                speed: 700,
                allowTouchMove: false,
                autoplay: {
                    delay: 1600,
                    disableOnInteraction: false
                }
            });
        }

        // Testimonials
        var tesEl = $('#testimonialSwiper');
        if (tesEl) {
            // Loop mode needs enough slides to fill both sides of the centered view.
            var wrapper = $('.swiper-wrapper', tesEl);
            var realSlides = $$('.swiper-slide', tesEl);
            if (wrapper && realSlides.length && realSlides.length < 6) {
                var needed = Math.max(0, 6 - realSlides.length);
                for (var i = 0; i < needed; i++) {
                    wrapper.appendChild(realSlides[i % realSlides.length].cloneNode(true));
                }
            }

            new Swiper(tesEl, {
                slidesPerView: 1.15,
                centeredSlides: true,
                spaceBetween: 16,
                loop: true,
                speed: 700,
                grabCursor: true,
                autoplay: {
                    delay: 4500,
                    disableOnInteraction: false
                },
                pagination: {
                    el: tesEl.querySelector('.tes-dots'),
                    clickable: true
                },
                navigation: {
                    nextEl: tesEl.querySelector('.tes-next'),
                    prevEl: tesEl.querySelector('.tes-prev')
                },
                breakpoints: {
                    768: {
                        slidesPerView: 2.15,
                        spaceBetween: 24
                    }
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSwipers);
    } else {
        initSwipers();
    }

    /* ---------- Mobile menu: close when a link is tapped ---------- */
    var mobileMenu = $('#mobileMenu');
    if (mobileMenu) {
        $$('.mobile-nav a', mobileMenu).forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.bootstrap && window.bootstrap.Offcanvas) {
                    var instance = window.bootstrap.Offcanvas.getOrCreateInstance(mobileMenu);
                    instance.hide();
                }
            });
        });
    }

    /* ---------- Contact form (mailto) ---------- */
    var form = $('#contactForm');
    var feedback = $('#formFeedback');

    if (form) {
        var requiredFields = $$('input[required], select[required]', form);

        requiredFields.forEach(function (field) {
            field.addEventListener('input', function () { field.classList.remove('is-invalid'); });
            field.addEventListener('change', function () { field.classList.remove('is-invalid'); });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var valid = true;
            var firstInvalid = null;

            requiredFields.forEach(function (field) {
                var value = (field.value || '').trim();
                var ok = value !== '';
                if (ok && field.type === 'email') {
                    ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
                }
                field.classList.toggle('is-invalid', !ok);
                if (!ok && !firstInvalid) firstInvalid = field;
                if (!ok) valid = false;
            });

            if (!valid) {
                if (feedback) {
                    feedback.textContent = 'Please fill in the highlighted fields with valid details.';
                    feedback.classList.add('is-error');
                }
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            var data = {
                name: $('#cfName').value.trim(),
                email: $('#cfEmail').value.trim(),
                interest: $('#cfInterest').value,
                budget: $('#cfBudget').value,
                details: $('#cfDetails').value.trim()
            };

            var subject = 'Project enquiry from ' + data.name;
            var body = [
                'Name: ' + data.name,
                'Email: ' + data.email,
                'Interested in: ' + data.interest,
                'Budget: ' + data.budget,
                '',
                'Project details:',
                data.details
            ].join('\n');

            var mailto = 'mailto:aashrayapokhrel14@gmail.com'
                + '?subject=' + encodeURIComponent(subject)
                + '&body=' + encodeURIComponent(body);

            if (feedback) {
                feedback.classList.remove('is-error');
                feedback.textContent = 'Thanks, ' + data.name + '! Opening your email app with the message ready to send…';
            }

            window.location.href = mailto;
        });
    }

    /* ---------- Footer year (keeps the copyright current) ---------- */
    // Year is intentionally hard-coded in the markup (2026); nothing to do here.

})();
