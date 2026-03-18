/* ============================================================
   FIGURAID LTD — CountUp.js Scroll Trigger
   js/counters.js
   ============================================================ */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var statEls = document.querySelectorAll('.stat-number[data-count]');
    if (!statEls.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          observer.unobserve(el);

          var end      = parseFloat(el.dataset.count);
          var suffix   = el.dataset.suffix || '';
          var prefix   = el.dataset.prefix || '';
          var decimals = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
          var duration = 2200;
          var start    = 0;
          var startTime = null;

          function easeOutQuart(t) {
            return 1 - Math.pow(1 - t, 4);
          }

          function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var elapsed  = timestamp - startTime;
            var progress = Math.min(elapsed / duration, 1);
            var eased    = easeOutQuart(progress);
            var current  = start + (end - start) * eased;

            /* Format number */
            var formatted;
            if (decimals > 0) {
              formatted = current.toFixed(decimals);
            } else {
              formatted = Math.floor(current).toLocaleString();
            }

            el.textContent = prefix + formatted + suffix;

            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = prefix + (decimals > 0 ? end.toFixed(decimals) : end.toLocaleString()) + suffix;
            }
          }

          requestAnimationFrame(step);
        }
      });
    }, { threshold: 0.3 });

    statEls.forEach(function (el) {
      observer.observe(el);
    });
  });
})();
