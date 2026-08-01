/* ==========================================================================
   LUMEN — script.js
   A creative-agency build combining Lenis, GSAP/ScrollTrigger, Three.js and
   Lottie into one cinematic product site.
   ========================================================================== */

import * as THREE from 'three';

/* --------------------------------------------------------------------------
   0. Safety net — runs independently of every library below. If anything
   downstream throws (a CDN hiccup, WebGL missing, etc.) the page must never
   stay stuck behind the preloader or with hidden content.
   -------------------------------------------------------------------------- */
window.setTimeout(() => {
  const pre = document.getElementById('preloader');
  if (pre && pre.style.display !== 'none') {
    pre.style.transition = 'opacity .4s ease';
    pre.style.opacity = '0';
    window.setTimeout(() => { pre.style.display = 'none'; }, 420);
  }
  document.documentElement.classList.remove('is-loading');
  document.querySelectorAll('[data-reveal], .hero__line .char, .cta-banner__title .char').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}, 6000);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Hand-authored Lottie animation — a trimmed, rotating ring used as the
   preloader mark. Kept inline so the project stays to three files.
   -------------------------------------------------------------------------- */
const LOTTIE_RING = {
  v: '5.9.0', fr: 30, ip: 0, op: 90, w: 200, h: 200, nm: 'ring', ddd: 0, assets: [],
  layers: [
    {
      ddd: 0, ind: 1, ty: 4, nm: 'ring-outer', sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 90, s: [360] }] },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [{
        ty: 'gr',
        it: [
          { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [86, 86] }, nm: 'e' },
          { ty: 'tm', s: { a: 0, k: 0 }, e: { a: 1, k: [{ t: 0, s: [8] }, { t: 45, s: [70] }, { t: 90, s: [8] }] }, o: { a: 0, k: 0 }, nm: 'trim' },
          { ty: 'st', c: { a: 0, k: [1, 0.65, 0.45, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 3 }, lc: 2, lj: 1, nm: 'stroke' },
          { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
        ],
        nm: 'grp'
      }],
      ip: 0, op: 90, st: 0
    },
    {
      ddd: 0, ind: 2, ty: 4, nm: 'ring-inner', sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [360] }, { t: 90, s: [0] }] },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [{
        ty: 'gr',
        it: [
          { ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [58, 58] }, nm: 'e' },
          { ty: 'tm', s: { a: 0, k: 0 }, e: { a: 1, k: [{ t: 0, s: [10] }, { t: 45, s: [55] }, { t: 90, s: [10] }] }, o: { a: 0, k: 0 }, nm: 'trim' },
          { ty: 'st', c: { a: 0, k: [0.55, 0.42, 1, 1] }, o: { a: 0, k: 80 }, w: { a: 0, k: 2 }, lc: 2, lj: 1, nm: 'stroke' },
          { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
        ],
        nm: 'grp2'
      }],
      ip: 0, op: 90, st: 0
    }
  ]
};

/* --------------------------------------------------------------------------
   2. Register GSAP plugins
   -------------------------------------------------------------------------- */
gsap.registerPlugin(ScrollTrigger);

/* --------------------------------------------------------------------------
   3. Split-text helper — wraps words, then characters, in spans.
   -------------------------------------------------------------------------- */
function splitChars(el) {
  const text = el.textContent;
  el.textContent = '';
  const frag = document.createDocumentFragment();
  const words = text.split(' ');
  words.forEach((word, i) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'word';
    wordSpan.style.display = 'inline-block';
    [...word].forEach(ch => {
      const charSpan = document.createElement('span');
      charSpan.className = 'char';
      charSpan.style.display = 'inline-block';
      charSpan.textContent = ch;
      wordSpan.appendChild(charSpan);
    });
    frag.appendChild(wordSpan);
    if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
  });
  el.appendChild(frag);
  return el.querySelectorAll('.char');
}

document.querySelectorAll('[data-split="chars"]').forEach(splitChars);

/* --------------------------------------------------------------------------
   4. Lenis smooth scroll wired into GSAP's ticker + ScrollTrigger
   -------------------------------------------------------------------------- */
const lenis = new Lenis({
  duration: 1.05,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 1.2
});
lenis.stop(); // held until the preloader finishes

lenis.on('scroll', (e) => {
  ScrollTrigger.update();
  const fill = document.getElementById('progressFill');
  if (fill && typeof e.progress === 'number') {
    fill.style.width = (e.progress * 100).toFixed(2) + '%';
  }
  const nav = document.getElementById('nav');
  if (nav) nav.classList.toggle('is-scrolled', e.scroll > 40);
});

gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lag(0);

function scrollTo(target, opts = {}) {
  lenis.scrollTo(target, { offset: -16, duration: 1.3, easing: t => 1 - Math.pow(1 - t, 3), ...opts });
}

/* --------------------------------------------------------------------------
   5. Custom cursor
   -------------------------------------------------------------------------- */
(function initCursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const label = document.getElementById('cursorLabel');
  if (!dot || !ring) return;
  if (window.matchMedia('(pointer:coarse), (hover:none)').matches) return;

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });

  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  }
  loop();

  document.addEventListener('mousedown', () => ring.classList.add('is-press'));
  document.addEventListener('mouseup', () => ring.classList.remove('is-press'));

  const attach = () => {
    document.querySelectorAll('a, button, input, [data-tilt], .faq-item__question').forEach(el => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = '1';
      el.addEventListener('mouseenter', () => {
        ring.classList.add('is-hover');
        const txt = el.getAttribute('data-cursor-text');
        if (txt) { ring.classList.add('is-active'); label.textContent = txt; }
      });
      el.addEventListener('mouseleave', () => {
        ring.classList.remove('is-hover', 'is-active');
        label.textContent = '';
      });
    });
  };
  attach();
  // re-scan periodically for dynamically-relevant nodes (mobile menu links etc.)
  window.setInterval(attach, 2000);
})();

/* --------------------------------------------------------------------------
   6. Magnetic elements
   -------------------------------------------------------------------------- */
function initMagnetic() {
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    if (el.dataset.magneticBound) return;
    el.dataset.magneticBound = '1';
    if (prefersReduced) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.35);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}
initMagnetic();

/* --------------------------------------------------------------------------
   7. Tilt + spotlight cards (bento, placement)
   -------------------------------------------------------------------------- */
function initTilt() {
  document.querySelectorAll('[data-tilt]').forEach(el => {
    if (el.dataset.tiltBound) return;
    el.dataset.tiltBound = '1';
    const strength = parseFloat(el.dataset.tiltStrength || '10');
    const glow = el.querySelector('.bento-card__glow');
    let rectCache = null;

    el.addEventListener('mouseenter', () => { rectCache = el.getBoundingClientRect(); });

    el.addEventListener('mousemove', e => {
      if (prefersReduced) return;
      const r = rectCache || el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotY = (px - 0.5) * strength;
      const rotX = (0.5 - py) * strength;
      gsap.to(el, { rotationX: rotX, rotationY: rotY, duration: 0.5, ease: 'power2.out', transformPerspective: 700 });
      if (glow) {
        glow.style.opacity = '1';
        el.style.setProperty('--mx', (px * 100) + '%');
        el.style.setProperty('--my', (py * 100) + '%');
      }
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
      if (glow) glow.style.opacity = '0';
    });
  });
}
initTilt();

/* --------------------------------------------------------------------------
   8. Nav — mobile menu + smooth anchor links
   -------------------------------------------------------------------------- */
const mobileMenu = document.getElementById('mobileMenu');
const navBurger = document.getElementById('navBurger');

function closeMobileMenu() {
  if (!mobileMenu) return;
  mobileMenu.classList.remove('is-open');
  navBurger?.setAttribute('aria-expanded', 'false');
}
navBurger?.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('is-open');
  navBurger.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1 && document.querySelector(id)) {
      e.preventDefault();
      closeMobileMenu();
      scrollTo(id);
    }
  });
});

document.getElementById('backToTop')?.addEventListener('click', () => scrollTo(0, { duration: 1.6 }));

/* --------------------------------------------------------------------------
   9. Nav glow — a tiny through-line tying the nav dot to the active section
   -------------------------------------------------------------------------- */
const navDot = document.getElementById('navDot');
function setNavGlow(hex) {
  if (!navDot) return;
  gsap.to(navDot, { backgroundColor: hex, boxShadow: `0 0 14px 3px ${hex}`, duration: 0.7, ease: 'power2.out' });
}
[
  ['#hero', '#ff6a3d'], ['#inside', '#8b6bff'], ['#placement', '#4cc9f0'],
  ['#stats', '#ff6a3d'], ['#timeline', '#8b6bff'], ['#pricing', '#ff6a3d'],
  ['#faq', '#4cc9f0'], ['#cta', '#ff6a3d']
].forEach(([sel, color]) => {
  const el = document.querySelector(sel);
  if (!el) return;
  ScrollTrigger.create({
    trigger: el, start: 'top 55%', end: 'bottom 55%',
    onEnter: () => setNavGlow(color), onEnterBack: () => setNavGlow(color)
  });
});

/* --------------------------------------------------------------------------
   10. Film modal
   -------------------------------------------------------------------------- */
(function initFilmModal() {
  const modal = document.getElementById('filmModal');
  const openBtn = document.getElementById('watchFilm');
  const closeBtn = document.getElementById('filmModalClose');
  if (!modal || !openBtn) return;
  const open = () => modal.classList.add('is-open');
  const close = () => modal.classList.remove('is-open');
  openBtn.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  modal.querySelector('[data-close]')?.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* --------------------------------------------------------------------------
   11. Newsletter form
   -------------------------------------------------------------------------- */
document.getElementById('newsletterForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const note = document.getElementById('newsletterNote');
  const input = e.target.querySelector('input');
  if (!note || !input.value) return;
  note.textContent = "You're on the list — thank you.";
  note.style.color = 'var(--ember-soft)';
  gsap.fromTo(note, { opacity: 0.4, y: 4 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
  input.value = '';
});

/* --------------------------------------------------------------------------
   12. Animated statistics
   -------------------------------------------------------------------------- */
document.querySelectorAll('[data-counter]').forEach(el => {
  const target = parseFloat(el.dataset.counter);
  const duration = parseFloat(el.dataset.duration || '1.4');
  const obj = { val: 0 };
  ScrollTrigger.create({
    trigger: el, start: 'top 85%', once: true,
    onEnter: () => {
      gsap.to(obj, {
        val: target, duration: prefersReduced ? 0.2 : duration, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(obj.val); }
      });
    }
  });
});

/* --------------------------------------------------------------------------
   13. Timeline — scroll-linked fill + active states
   -------------------------------------------------------------------------- */
(function initTimeline() {
  const section = document.querySelector('.timeline');
  const fill = document.getElementById('timelineFill');
  if (!section || !fill) return;
  ScrollTrigger.create({
    trigger: section, start: 'top 75%', end: 'bottom 55%', scrub: 0.4,
    onUpdate: self => { fill.style.height = (self.progress * 100) + '%'; }
  });
  document.querySelectorAll('.timeline__item').forEach(item => {
    ScrollTrigger.create({
      trigger: item, start: 'top 65%', end: 'bottom 40%',
      toggleClass: { targets: item, className: 'is-active' }
    });
  });
})();

/* --------------------------------------------------------------------------
   14. Pricing toggle
   -------------------------------------------------------------------------- */
(function initPricing() {
  const toggle = document.getElementById('pricingToggle');
  if (!toggle) return;
  const labels = document.querySelectorAll('.pricing-toggle__label');
  const prices = document.querySelectorAll('.pricing-card__price b');
  const notes = document.querySelectorAll('[data-note]');

  function applyState(mode) {
    labels.forEach(l => {
      if (l.dataset.state === mode) l.setAttribute('data-active', 'true');
      else l.removeAttribute('data-active');
    });
    prices.forEach(p => {
      const val = mode === 'full' ? p.dataset.full : p.dataset.deposit;
      gsap.to(p, {
        opacity: 0, y: -6, duration: 0.18, ease: 'power2.in', onComplete: () => {
          p.textContent = val;
          gsap.to(p, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' });
        }
      });
    });
    notes.forEach(n => {
      const priceEl = n.closest('.pricing-card').querySelector('.pricing-card__price b');
      n.textContent = mode === 'full' ? 'Charged today · in full' : `Due today · $${priceEl.dataset.full} total`;
    });
  }

  toggle.addEventListener('click', () => {
    const nowFull = toggle.getAttribute('aria-checked') !== 'true';
    toggle.setAttribute('aria-checked', String(nowFull));
    applyState(nowFull ? 'full' : 'deposit');
  });
})();

/* --------------------------------------------------------------------------
   15. FAQ accordion
   -------------------------------------------------------------------------- */
(function initFaq() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-item__question');
    const answer = item.querySelector('.faq-item__answer');
    const isOpenDefault = question.getAttribute('aria-expanded') === 'true';
    if (isOpenDefault) {
      item.classList.add('is-open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
    question.addEventListener('click', () => {
      const open = item.classList.toggle('is-open');
      question.setAttribute('aria-expanded', String(open));
      answer.style.maxHeight = open ? answer.scrollHeight + 'px' : '0px';
    });
  });
  function refreshOpenHeights() {
    document.querySelectorAll('.faq-item.is-open .faq-item__answer').forEach(a => {
      a.style.maxHeight = a.scrollHeight + 'px';
    });
  }
  window.addEventListener('resize', refreshOpenHeights);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(refreshOpenHeights); }
})();

/* --------------------------------------------------------------------------
   16. Generic scroll reveals for section content
   -------------------------------------------------------------------------- */
(function initReveals() {
  const groups = [
    '.bento-card', '.placement-card', '.pricing-card',
    '.stat-item', '.faq-item', '.timeline__item', '.footer__col'
  ];
  groups.forEach(sel => {
    const els = gsap.utils.toArray(sel);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 34 });
    ScrollTrigger.batch(els, {
      start: 'top 88%',
      onEnter: batch => gsap.to(batch, {
        opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out',
        onComplete: () => gsap.set(batch, { clearProps: 'transform' })
      }),
      once: true
    });
  });

  gsap.utils.toArray('.section-head').forEach(el => {
    gsap.set(el, { opacity: 0, y: 24 });
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' })
    });
  });

  const ctaChars = document.querySelectorAll('.cta-banner__title .char');
  if (ctaChars.length) {
    gsap.set(ctaChars, { opacity: 0, y: 24 });
    ScrollTrigger.create({
      trigger: '.cta-banner', start: 'top 75%', once: true,
      onEnter: () => gsap.to(ctaChars, { opacity: 1, y: 0, duration: 0.7, stagger: 0.012, ease: 'power3.out' })
    });
  }

  gsap.set('.footer__wordmark', { opacity: 0, y: 30 });
  ScrollTrigger.create({
    trigger: '.footer__wordmark', start: 'top 92%', once: true,
    onEnter: () => gsap.to('.footer__wordmark', { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' })
  });
})();

/* --------------------------------------------------------------------------
   17. Hero mouse spotlight + parallax canvas wrap
   -------------------------------------------------------------------------- */
(function initHeroInteractions() {
  const hero = document.getElementById('hero');
  const spotlight = document.getElementById('heroSpotlight');
  if (!hero || !spotlight) return;
  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    spotlight.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100) + '%');
    spotlight.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100) + '%');
    spotlight.style.opacity = '1';
  });
  hero.addEventListener('mouseleave', () => { spotlight.style.opacity = '0'; });

  if (!prefersReduced) {
    gsap.to('.hero__canvas-wrap', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero__content', {
      yPercent: -12, opacity: 0.4, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
  }
})();

/* --------------------------------------------------------------------------
   18. Three.js — hero scene: faceted orb, floating shapes, mouse-driven light
   -------------------------------------------------------------------------- */
function initHeroScene() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || window.innerWidth < 769) return null;
  const wrap = canvas.parentElement;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  const group = new THREE.Group();
  scene.add(group);

  const mainMat = new THREE.MeshStandardMaterial({
    color: 0xff6a3d, metalness: 0.3, roughness: 0.2,
    emissive: 0x431a0c, emissiveIntensity: 0.5, flatShading: true
  });
  const mainMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 1), mainMat);
  group.add(mainMesh);

  const wireMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.7, 1),
    new THREE.MeshBasicMaterial({ color: 0xffb37a, wireframe: true, transparent: true, opacity: 0.32 })
  );
  group.add(wireMesh);

  const floaterDefs = [
    { geo: new THREE.OctahedronGeometry(0.32), color: 0x8b6bff, pos: [-2.5, 1.3, -1] },
    { geo: new THREE.TorusGeometry(0.26, 0.085, 12, 32), color: 0x4cc9f0, pos: [2.3, -1.1, -0.5] },
    { geo: new THREE.IcosahedronGeometry(0.2, 0), color: 0xffb37a, pos: [-1.7, -1.6, 0.5] },
    { geo: new THREE.OctahedronGeometry(0.17), color: 0x4cc9f0, pos: [2.7, 1.5, 0.3] }
  ];
  const floaters = floaterDefs.map(def => {
    const mesh = new THREE.Mesh(def.geo, new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.35, metalness: 0.2, flatShading: true }));
    mesh.position.set(...def.pos);
    group.add(mesh);
    return { mesh, base: def.pos, seed: Math.random() * 10 };
  });

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const mouseLight = new THREE.PointLight(0xff8a4c, 2.6, 14);
  mouseLight.position.set(0, 0, 3);
  scene.add(mouseLight);
  const rimLight = new THREE.PointLight(0x8b6bff, 1.3, 16);
  rimLight.position.set(-4, -2, -3);
  scene.add(rimLight);

  let mnx = 0, mny = 0, curRotX = 0, curRotY = 0;
  window.addEventListener('mousemove', e => {
    const r = wrap.getBoundingClientRect();
    mnx = ((e.clientX - r.left) / r.width) * 2 - 1;
    mny = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let raf;
  function tick() {
    const t = clock.getElapsedTime();
    curRotX += (mny * 0.28 - curRotX) * 0.04;
    curRotY += (mnx * 0.4 - curRotY) * 0.04;
    group.rotation.x = curRotX + Math.sin(t * 0.15) * 0.05;
    group.rotation.y = curRotY + (prefersReduced ? 0 : t * 0.08);
    mouseLight.position.x = mnx * 3;
    mouseLight.position.y = -mny * 3;
    floaters.forEach(f => {
      f.mesh.position.y = f.base[1] + Math.sin(t * 0.6 + f.seed) * 0.18;
      f.mesh.position.x = f.base[0] + Math.cos(t * 0.4 + f.seed) * 0.12;
      f.mesh.rotation.x = t * 0.3 + f.seed;
      f.mesh.rotation.y = t * 0.25 + f.seed;
    });
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  tick();

  return {
    reveal() { gsap.to(wrap, { opacity: 1, duration: 1.4, ease: 'power2.out' }); }
  };
}

/* --------------------------------------------------------------------------
   19. Three.js — story scene: single object, color + rotation driven by scroll
   -------------------------------------------------------------------------- */
function initStoryScene() {
  const canvas = document.getElementById('storyCanvas');
  if (!canvas || window.innerWidth < 1025) return null;
  const wrap = canvas.parentElement;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  const mat = new THREE.MeshStandardMaterial({
    color: 0xff6a3d, roughness: 0.2, metalness: 0.3, flatShading: true,
    emissive: 0x220f08, emissiveIntensity: 0.55
  });
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 2), mat);
  scene.add(mesh);

  const wireMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.85, 1),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.12 })
  );
  scene.add(wireMesh);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const key = new THREE.PointLight(0xff8a4c, 2.2, 16); key.position.set(3, 2, 4); scene.add(key);
  const rim = new THREE.PointLight(0x4cc9f0, 1.2, 16); rim.position.set(-3, -2, 2); scene.add(rim);

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const stops = [0xff6a3d, 0x8b6bff, 0xffffff, 0x4cc9f0, 0xff6a3d];
  const cA = new THREE.Color(); const cB = new THREE.Color();
  let progress = 0;

  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();
    const scaled = progress * (stops.length - 1);
    const idx = Math.min(Math.floor(scaled), stops.length - 2);
    const localT = scaled - idx;
    cA.set(stops[idx]); cB.set(stops[idx + 1]);
    const mixed = cA.clone().lerp(cB, localT);
    mat.color.copy(mixed);
    mat.emissive.copy(mixed).multiplyScalar(0.22);
    key.color.copy(mixed);
    mesh.rotation.y = progress * Math.PI * 3 + (prefersReduced ? 0 : t * 0.05);
    mesh.rotation.x = Math.sin(progress * Math.PI) * 0.4;
    wireMesh.rotation.copy(mesh.rotation);
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();

  return { setProgress(p) { progress = p; } };
}

const heroScene = initHeroScene();
const storyScene = initStoryScene();

/* --------------------------------------------------------------------------
   20. Story pinned scroll storytelling
   -------------------------------------------------------------------------- */
(function initStory() {
  const section = document.querySelector('.story');
  const pin = document.querySelector('.story__pin');
  if (!section || !pin) return;

  const panels = document.querySelectorAll('.story__panel');
  const railDots = document.querySelectorAll('.story__rail-dot');
  const panelColors = ['#ff6a3d', '#8b6bff', '#ffffff', '#4cc9f0', '#ff6a3d'];

  function setActive(index) {
    panels.forEach((p, i) => p.classList.toggle('is-active', i === index));
    railDots.forEach((d, i) => d.classList.toggle('is-active', i === index));
  }
  setActive(0);

  ScrollTrigger.create({
    trigger: section, start: 'top top', end: 'bottom bottom',
    pin: pin, scrub: 1,
    onUpdate: self => {
      storyScene && storyScene.setProgress(self.progress);
      const idx = Math.min(panels.length - 1, Math.floor(self.progress * panels.length));
      setActive(idx);
      setNavGlow(panelColors[idx]);
    }
  });

  railDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.panel, 10);
      const trigger = section;
      const start = trigger.offsetTop;
      const total = trigger.offsetHeight - window.innerHeight;
      scrollTo(start + total * (idx / (panels.length - 1)) + 1, { duration: 1.2 });
    });
  });
})();

/* --------------------------------------------------------------------------
   21. Preloader sequence — counts up, then curtain-reveals the page
   -------------------------------------------------------------------------- */
(function initPreloader() {
  const preloader = document.getElementById('preloader');
  const countEl = document.getElementById('preloaderCount');
  const lottieHost = document.getElementById('preloaderLottie');
  if (!preloader) { runEntrance(); return; }

  document.documentElement.classList.add('is-loading');

  if (window.lottie && lottieHost) {
    try {
      lottie.loadAnimation({
        container: lottieHost, renderer: 'svg', loop: true, autoplay: true, animationData: LOTTIE_RING
      });
    } catch (err) { /* non-fatal */ }
  }

  const counter = { val: 0 };
  gsap.to(counter, {
    val: 100, duration: 2.1, ease: 'power2.out',
    onUpdate: () => { if (countEl) countEl.textContent = Math.round(counter.val); },
    onComplete: dismiss
  });

  function dismiss() {
    const tl = gsap.timeline({ onComplete: () => {
      preloader.style.display = 'none';
      document.documentElement.classList.remove('is-loading');
      lenis.start();
      ScrollTrigger.refresh();
      runEntrance();
    }});
    tl.to('.preloader__inner', { opacity: 0, y: -16, duration: 0.5, ease: 'power2.in' })
      .to('.preloader__curtain--l', { xPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.1')
      .to('.preloader__curtain--r', { xPercent: 100, duration: 0.9, ease: 'power4.inOut' }, '<');
  }
})();

/* --------------------------------------------------------------------------
   22. Hero entrance timeline
   -------------------------------------------------------------------------- */
function runEntrance() {
  const nav = document.getElementById('nav');
  gsap.set(nav, { opacity: 0, y: -14 });

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.to(nav, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.1);
  tl.call(() => { heroScene && heroScene.reveal(); }, null, 0.15);

  const lines = document.querySelectorAll('.hero__line');
  lines.forEach((line, i) => {
    tl.to(line.querySelectorAll('.char'), {
      y: '0%', duration: 1, stagger: 0.018
    }, 0.25 + i * 0.16);
  });

  tl.to('[data-reveal]', {
    opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'power3.out'
  }, 0.75);
}

/* --------------------------------------------------------------------------
   23. Refresh ScrollTrigger once web fonts / late assets settle
   -------------------------------------------------------------------------- */
window.addEventListener('load', () => { ScrollTrigger.refresh(); });
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
