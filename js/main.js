/* ============================================================
   FIGURAID LTD — Main JavaScript
   js/main.js
   ============================================================ */

(function () {
  'use strict';

  /* ---- AOS Init ---- */
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 800,
        easing: 'ease-out-cubic',
        once: true,
        offset: 60
      });
    }

    /* ---- Navbar Scroll Effect ---- */
    var navbar = document.getElementById('mainNavbar');
    if (navbar) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 50) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
      }, { passive: true });
    }

    /* ---- Smooth Scroll Polyfill for all internal anchors ---- */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          var navH = 80;
          var top = target.getBoundingClientRect().top + window.pageYOffset - navH;
          window.scrollTo({ top: top, behavior: 'smooth' });
          // Close mobile menu if open
          var navCollapse = document.getElementById('navbarCollapse');
          if (navCollapse && navCollapse.classList.contains('show')) {
            var bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
            if (bsCollapse) bsCollapse.hide();
          }
        }
      });
    });

    /* ---- Active Nav Link ---- */
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-nav .nav-link').forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && (href === currentPage || href.endsWith('/' + currentPage))) {
        link.classList.add('active-link');
      }
    });

    /* ---- Typed Headline (vanilla JS, no external lib required) ---- */
    var typedEl = document.getElementById('typedHeadline');
    if (typedEl) {
      var phrases = typedEl.dataset.phrases
        ? JSON.parse(typedEl.dataset.phrases)
        : [typedEl.dataset.text || typedEl.textContent];
      typedEl.textContent = '';
      var pi = 0, ci = 0, deleting = false, speed = 60;

      function typeLoop() {
        var phrase = phrases[pi];
        if (!deleting) {
          typedEl.textContent = phrase.slice(0, ci + 1);
          ci++;
          if (ci === phrase.length) {
            deleting = true;
            setTimeout(typeLoop, 2000);
            return;
          }
        } else {
          typedEl.textContent = phrase.slice(0, ci - 1);
          ci--;
          if (ci === 0) {
            deleting = false;
            pi = (pi + 1) % phrases.length;
          }
        }
        setTimeout(typeLoop, deleting ? 30 : speed);
      }
      typeLoop();
    }

    /* ---- Animated Progress Bars on scroll ---- */
    var metricBars = document.querySelectorAll('.metric-bar[data-width]');
    if (metricBars.length) {
      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var bar = entry.target;
            bar.style.width = bar.dataset.width;
            barObserver.unobserve(bar);
          }
        });
      }, { threshold: 0.3 });
      metricBars.forEach(function (bar) { barObserver.observe(bar); });
    }

    /* ---- Filter Pills (Resources page) ---- */
    var filterPills = document.querySelectorAll('.filter-pill');
    var articleCards = document.querySelectorAll('.filterable-card');
    if (filterPills.length && articleCards.length) {
      filterPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          filterPills.forEach(function (p) { p.classList.remove('active'); });
          pill.classList.add('active');
          var tag = pill.dataset.filter;
          articleCards.forEach(function (card) {
            if (tag === 'all' || card.dataset.tag === tag) {
              card.style.display = '';
              card.classList.add('animate-fade-in');
            } else {
              card.style.display = 'none';
            }
          });
        });
      });
    }

    /* ---- Inquiry Cards pre-select form dropdown ---- */
    var inquiryCards = document.querySelectorAll('.inquiry-card[data-inquiry]');
    var inquirySelect = document.getElementById('inquiryType');
    if (inquiryCards.length && inquirySelect) {
      inquiryCards.forEach(function (card) {
        card.addEventListener('click', function () {
          inquiryCards.forEach(function (c) { c.classList.remove('active'); });
          card.classList.add('active');
          inquirySelect.value = card.dataset.inquiry;
          inquirySelect.dispatchEvent(new Event('change'));
          // Scroll to form
          var form = document.getElementById('contactForm');
          if (form) {
            var top = form.getBoundingClientRect().top + window.pageYOffset - 100;
            window.scrollTo({ top: top, behavior: 'smooth' });
          }
        });
      });
    }

    /* ---- Contact / Service Form Validation ---- */
    document.querySelectorAll('.fig-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var valid = true;
        form.querySelectorAll('[required]').forEach(function (field) {
          var err = field.parentElement.querySelector('.invalid-feedback');
          if (!field.value.trim()) {
            field.classList.add('field-error');
            if (err) err.style.display = 'block';
            valid = false;
          } else if (field.type === 'email' && !/\S+@\S+\.\S+/.test(field.value)) {
            field.classList.add('field-error');
            if (err) { err.textContent = 'Please enter a valid email address.'; err.style.display = 'block'; }
            valid = false;
          } else {
            field.classList.remove('field-error');
            if (err) err.style.display = 'none';
          }
        });
        if (valid) {
          var btn = form.querySelector('.btn-submit');
          var successEl = form.closest('.form-wrap') ? form.closest('.form-wrap').querySelector('.form-success') : null;
          if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending…';
            setTimeout(function () {
              btn.disabled = false;
              btn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
              if (successEl) {
                form.style.display = 'none';
                successEl.style.display = 'block';
              } else {
                btn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Sent!';
                setTimeout(function () { btn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message'; }, 3000);
              }
              form.reset();
            }, 1800);
          }
        }
      });

      // Live clear error on input
      form.querySelectorAll('[required]').forEach(function (field) {
        field.addEventListener('input', function () {
          if (field.value.trim()) {
            field.classList.remove('field-error');
            var err = field.parentElement.querySelector('.invalid-feedback');
            if (err) err.style.display = 'none';
          }
        });
      });
    });

    /* ---- Newsletter forms (non-validated, simple UX) ---- */
    document.querySelectorAll('.newsletter-form, .footer-newsletter').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="email"]');
        var btn = form.querySelector('button');
        if (input && btn && input.value && /\S+@\S+\.\S+/.test(input.value)) {
          var orig = btn.textContent;
          btn.textContent = '✓ Subscribed!';
          btn.disabled = true;
          input.value = '';
          setTimeout(function () { btn.textContent = orig; btn.disabled = false; }, 3000);
        }
      });
    });
  });
})();
