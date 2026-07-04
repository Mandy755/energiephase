/* FILE: assets/js/app.js */
/* ============================================================
   Energiephase · App
   Modular site interactions. Each concern is an isolated init()
   so it maps cleanly to WordPress enqueue / conditional loading.
   The Solar-Check quiz is handled independently in quiz.js.
   ============================================================ */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var supportsIO = 'IntersectionObserver' in window;

  /* ---------- Navbar: scrolled state ---------- */
  function initNavbarScroll() {
    var nav = document.querySelector('.ep-nav');
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 20); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    var nav = document.querySelector('.ep-nav');
    var burger = document.querySelector('.ep-nav__burger');
    var backdrop = document.querySelector('.ep-nav__backdrop');
    if (!nav || !burger) return;

    var close = function () {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('ep-no-scroll');
    };
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('ep-no-scroll', open);
    });
    if (backdrop) backdrop.addEventListener('click', close);
    Array.prototype.forEach.call(
      document.querySelectorAll('.ep-nav__mobile-link, .ep-nav__mobile-cta'),
      function (a) { a.addEventListener('click', close); }
    );
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- Scroll reveal (flash-free) ----------
     Elements are visible by default. We only "arm" (hide) elements that are
     currently below the fold, then reveal them as they scroll into view. */
  function initReveal() {
    var els = document.querySelectorAll('.ep-reveal');
    if (!els.length) return;

    if (prefersReducedMotion || !supportsIO) {
      // Leave everything visible, no animation.
      return;
    }

    var threshold = window.innerHeight * 0.9;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    Array.prototype.forEach.call(els, function (el) {
      // Only hide (arm) elements the user cannot currently see -> no flash.
      if (el.getBoundingClientRect().top > threshold) {
        el.classList.add('is-armed');
        io.observe(el);
      } else {
        el.classList.add('is-visible'); // in view already: show immediately
      }
    });
  }

  /* ---------- Stat counters ---------- */
  function initCounters() {
    var stats = document.querySelectorAll('[data-count]');
    if (!stats.length) return;

    var format = function (n, decimals) {
      return n.toLocaleString('de-DE', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    };

    var run = function (el) {
      var target = parseFloat(el.dataset.count);
      var decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
      if (prefersReducedMotion) { el.textContent = format(target, decimals); return; }
      var duration = 1600;
      var start = null;
      var step = function (now) {
        if (start === null) start = now;
        var p = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(target * eased, decimals);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = format(target, decimals);
      };
      requestAnimationFrame(step);
    };

    if (!supportsIO) {
      Array.prototype.forEach.call(stats, function (el) {
        el.textContent = format(parseFloat(el.dataset.count),
          el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0);
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(stats, function (el) { io.observe(el); });
  }

  /* ---------- Active nav link on scroll ---------- */
  function initScrollSpy() {
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.ep-nav__link');
    if (!sections.length || !navLinks.length || !supportsIO) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          Array.prototype.forEach.call(navLinks, function (l) {
            l.classList.toggle('is-active', l.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(sections, function (s) { io.observe(s); });
  }

  /* ---------- Savings Calculator ---------- */
  function initCalculator() {
    var calc = document.querySelector('[data-calc]');
    if (!calc) return;

    var consumption = calc.querySelector('[data-calc-consumption]');
    var consumptionOut = calc.querySelector('[data-calc-consumption-out]');
    var roof = calc.querySelector('[data-calc-roof]');
    var roofOut = calc.querySelector('[data-calc-roof-out]');
    var resultOut = calc.querySelector('[data-calc-result]');
    var segBtns = calc.querySelectorAll('.calc__seg-btn');
    var orientationFactor = 1; // Süd default

    var compute = function () {
      var kwh = parseInt(consumption.value, 10);
      var roofM2 = parseInt(roof.value, 10);
      var pricePerKwh = 0.35;
      var kwpFromRoof = roofM2 / 6.5;              // ~6.5 m² per kWp
      var yieldPerKwp = 950 * orientationFactor;   // kWh/kWp/yr
      var produced = kwpFromRoof * yieldPerKwp;
      var selfUsed = Math.min(produced * 0.55, kwh * 0.7);
      var feedIn = Math.max(produced - selfUsed, 0) * 0.08;
      var savings = selfUsed * pricePerKwh + feedIn;
      var rounded = Math.round(savings / 10) * 10;
      resultOut.textContent = rounded.toLocaleString('de-DE');
    };

    var syncLabels = function () {
      consumptionOut.textContent = parseInt(consumption.value, 10).toLocaleString('de-DE') + ' kWh';
      roofOut.textContent = roof.value + ' m²';
    };

    [consumption, roof].forEach(function (inp) {
      if (inp) inp.addEventListener('input', function () { syncLabels(); compute(); });
    });
    Array.prototype.forEach.call(segBtns, function (btn) {
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(segBtns, function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        orientationFactor = parseFloat(btn.dataset.factor);
        compute();
      });
    });

    syncLabels();
    compute();
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    var el = document.querySelector('[data-year]');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------- Boot ---------- */
  function boot() {
    initNavbarScroll();
    initMobileMenu();
    initReveal();
    initCounters();
    initScrollSpy();
    initCalculator();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
