/* ============================================================
   NECTAVYA — interactions & motion system
   One connected system: Lenis smooth scroll + GSAP ScrollTrigger,
   shared easing, layered parallax, pinned honey sequence,
   hero entrance, tabs, accordions, menu, floating CTA.
   Everything degrades gracefully: content is visible by default,
   animation only enhances.
   ============================================================ */

(function () {
  'use strict';

  var CFG = window.NECTAVYA || {};
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia('(pointer: fine)').matches;
  var isDesktop = window.matchMedia('(min-width: 1024px)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var hasLenis = typeof window.Lenis !== 'undefined';

  var motionEnabled = !prefersReduced && hasGsap;
  var lenis = null;
  var motionPaused = false;

  /* ---------- WhatsApp links: rebuilt from central config ---------- */
  if (CFG.whatsappDigits && CFG.whatsappMessages) {
    document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
      var msg = CFG.whatsappMessages[a.getAttribute('data-whatsapp')];
      if (msg) {
        a.href = 'https://wa.me/' + CFG.whatsappDigits + '?text=' + encodeURIComponent(msg);
      }
    });
  }

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- header: opaque on scroll, hide on scroll down ---------- */
  var header = document.getElementById('site-header');
  var lastY = 0;
  function onScrollHeader() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 40);
    if (y > 320 && y > lastY + 6 && !menuOpen) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= 320) header.classList.remove('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- mobile menu ---------- */
  var menu = document.getElementById('mobile-menu');
  var menuToggle = document.getElementById('menu-toggle');
  var menuClose = document.getElementById('menu-close');
  var menuOpen = false;
  var lastFocused = null;

  function openMenu() {
    lastFocused = document.activeElement;
    menu.hidden = false;
    void menu.offsetWidth; // reflow so the transition runs
    menu.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuOpen = true;
    header.classList.remove('is-hidden');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    menuClose.focus();
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuOpen = false;
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    setTimeout(function () { menu.hidden = true; }, 380);
    if (lastFocused) lastFocused.focus();
  }
  if (menuToggle) {
    menuToggle.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });
    menuClose.addEventListener('click', closeMenu);
    menu.addEventListener('click', function (e) { if (e.target === menu) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) closeMenu(); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  }

  /* ---------- Lenis smooth scroll ---------- */
  if (motionEnabled && hasLenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis; // exposed for debugging/testing
    lenis.on('scroll', function () {
      window.ScrollTrigger.update();
      onScrollHeader();
    });
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- anchor navigation ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (menuOpen) closeMenu();
      if (lenis && !motionPaused) {
        lenis.scrollTo(target, { offset: -66, duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- tabs (everyday rituals) ---------- */
  var tablist = document.querySelector('.tab-list');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    function selectTab(tab, focus) {
      tabs.forEach(function (t, i) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        var panel = panels[i];
        if (selected) {
          panel.hidden = false;
          panel.classList.add('is-switching');
          // restart the gentle image settle
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { panel.classList.remove('is-switching'); });
          });
          panel.classList.add('is-active');
        } else {
          panel.hidden = true;
          panel.classList.remove('is-active');
        }
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
  }

  /* ---------- FAQ: smooth <details> enhancement (works without JS) ---------- */
  document.querySelectorAll('.acc-item').forEach(function (item) {
    var summary = item.querySelector('.acc-summary');
    var body = item.querySelector('.acc-body');
    summary.addEventListener('click', function (e) {
      if (prefersReduced) return; // let native toggle happen
      e.preventDefault();
      if (item.open) {
        var h = body.offsetHeight;
        var anim = body.animate(
          [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 260, easing: 'cubic-bezier(.22,.61,.21,1)' }
        );
        anim.onfinish = function () { item.open = false; };
      } else {
        item.open = true;
        var h2 = body.offsetHeight;
        body.animate(
          [{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }],
          { duration: 320, easing: 'cubic-bezier(.22,.61,.21,1)' }
        );
      }
    });
  });

  /* ---------- floating mobile CTA ---------- */
  var floatCta = document.getElementById('floating-cta');
  var contactSection = document.getElementById('contact');
  if (floatCta && 'IntersectionObserver' in window) {
    var heroVisible = true, contactVisible = false;
    var heroEl = document.getElementById('top');
    function updateFloat() {
      floatCta.classList.toggle('is-visible', !heroVisible && !contactVisible);
    }
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting; updateFloat();
    }, { threshold: 0.25 }).observe(heroEl);
    new IntersectionObserver(function (entries) {
      contactVisible = entries[0].isIntersecting; updateFloat();
    }, { threshold: 0.15 }).observe(contactSection);
  }

  /* ---------- hero entrance + word split ---------- */
  function splitWords(el) {
    var lines = el.querySelectorAll('.line');
    lines.forEach(function (line) {
      var walk = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach(function (piece) {
              if (!piece) return;
              if (/^\s+$/.test(piece)) { frag.appendChild(document.createTextNode(' ')); return; }
              var span = document.createElement('span');
              span.className = 'w';
              span.textContent = piece;
              frag.appendChild(span);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1) walk(child);
        });
      };
      walk(line);
    });
  }

  /* The animation setup lives in initMotion(), called on load
     so fonts/layout are stable before measuring. */
  function initMotion() {
    if (!motionEnabled) {
      document.querySelector('.honey').classList.add('honey-static');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    var EASE = 'power2.out';

    // --- hero entrance
    var title = document.querySelector('.hero-title');
    splitWords(title);
    var words = title.querySelectorAll('.w');
    var tlIntro = gsap.timeline({ defaults: { ease: EASE } });
    tlIntro
      .from('.hero-jar', { y: 60, opacity: 0, scale: 1.04, duration: 1.5 }, 0)
      .from('.hero-glow', { opacity: 0, duration: 2 }, 0.2)
      .from(words, { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.25)
      .from('[data-hero]', { y: 26, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.55)
      .from('.scroll-cue', { opacity: 0, duration: 0.8 }, 1.2);

    // --- hero scroll parallax: visual drifts slower, copy lifts away
    gsap.to('.hero-visual', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-copy', {
      yPercent: -8, opacity: 0.25, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true }
    });

    // --- generic reveals (content is visible by default; we set the
    //     start state here, only when animation is actually enabled)
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 30, opacity: 0, duration: 0.9, ease: EASE,
        scrollTrigger: { trigger: el, start: 'top 86%' }
      });
    });
    gsap.utils.toArray('[data-reveal-img]').forEach(function (el) {
      var img = el.querySelector('img');
      gsap.fromTo(el, { clipPath: 'inset(8% 6% 8% 6%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE,
        scrollTrigger: { trigger: el, start: 'top 82%' }
      });
      gsap.from(img, {
        scale: 1.12, duration: 1.4, ease: EASE,
        scrollTrigger: { trigger: el, start: 'top 82%' }
      });
    });

    // --- data-driven parallax depths (story images etc.)
    gsap.utils.toArray('[data-parallax]').forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.08;
      gsap.fromTo(el, { yPercent: speed * 100 }, {
        yPercent: -speed * 100, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // --- signature honey sequence (desktop + motion only)
    if (isDesktop) {
      var honeyTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.honey-stage',
          start: 'top top',
          end: '+=170%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1
        }
      });
      honeyTl
        .fromTo('.honey-figure',
          { clipPath: 'inset(6% 16% 6% 16% round 220px 220px 10px 10px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.2, ease: 'none' }, 0)
        .to('#honey-img', { scale: 1, duration: 1.6, ease: 'none' }, 0)
        .from('.honey-bg', { opacity: 0.25, duration: 1.2, ease: 'none' }, 0)
        .from('[data-honey-line="0"]', { opacity: 0, y: 40, duration: 0.4 }, 0.25)
        .to('[data-honey-line="0"]', { opacity: 0, y: -40, duration: 0.4 }, 0.85)
        .from('[data-honey-line="1"]', { opacity: 0, y: 40, duration: 0.4 }, 1.05)
        .to('[data-honey-line="1"]', { opacity: 0, y: -40, duration: 0.4 }, 1.55)
        .from('[data-honey-line="2"]', { opacity: 0, y: 40, duration: 0.45 }, 1.8)
        .to({}, { duration: 0.4 }); // settle before unpin
    } else {
      // mobile: same narrative, shorter and unpinned — lines reveal on scroll
      document.querySelector('.honey').classList.add('honey-static');
      gsap.utils.toArray('.honey-line').forEach(function (el) {
        gsap.from(el, {
          y: 26, opacity: 0, duration: 0.8, ease: EASE,
          scrollTrigger: { trigger: el, start: 'top 88%' }
        });
      });
      gsap.from('.honey-figure', {
        y: 40, opacity: 0, duration: 1, ease: EASE,
        scrollTrigger: { trigger: '.honey-figure', start: 'top 85%' }
      });
      gsap.to('#honey-img', {
        scale: 1.02, ease: 'none',
        scrollTrigger: { trigger: '.honey-figure', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    // --- subtle pointer tilt on the hero (desktop, fine pointer only)
    var visual = document.getElementById('hero-visual');
    if (isFinePointer && isDesktop && visual) {
      var layers = visual.querySelectorAll('[data-depth]');
      var setters = Array.prototype.map.call(layers, function (layer) {
        return {
          depth: parseFloat(layer.getAttribute('data-depth')),
          x: gsap.quickTo(layer, 'x', { duration: 0.9, ease: 'power2.out' }),
          y: gsap.quickTo(layer, 'y', { duration: 0.9, ease: 'power2.out' }),
          rx: gsap.quickTo(layer, 'rotationX', { duration: 0.9, ease: 'power2.out' }),
          ry: gsap.quickTo(layer, 'rotationY', { duration: 0.9, ease: 'power2.out' })
        };
      });
      var hero = document.querySelector('.hero');
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        setters.forEach(function (s) {
          s.x(nx * s.depth * 900);
          s.y(ny * s.depth * 700);
          s.rx(-ny * 4);   // max ~4 degrees
          s.ry(nx * 5);
        });
      });
      hero.addEventListener('mouseleave', function () {
        setters.forEach(function (s) { s.x(0); s.y(0); s.rx(0); s.ry(0); });
      });
    }

    ScrollTrigger.refresh();
  }

  if (document.readyState === 'complete') initMotion();
  else window.addEventListener('load', initMotion);

  /* ---------- motion pause control ---------- */
  var motionToggle = document.getElementById('motion-toggle');
  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      motionPaused = !motionPaused;
      document.body.classList.toggle('motion-paused', motionPaused);
      motionToggle.setAttribute('aria-pressed', String(motionPaused));
      motionToggle.textContent = motionPaused ? 'Resume motion' : 'Pause motion';
      if (hasGsap) {
        if (motionPaused) {
          gsap.globalTimeline.pause();
          ScrollTrigger.getAll().forEach(function (st) { st.disable(false); });
        } else {
          gsap.globalTimeline.play();
          ScrollTrigger.getAll().forEach(function (st) { st.enable(false); });
          ScrollTrigger.refresh();
        }
      }
      if (lenis) motionPaused ? lenis.stop() : lenis.start();
    });
    if (prefersReduced) {
      motionToggle.textContent = 'Motion reduced by system';
      motionToggle.disabled = true;
    }
  }
})();
