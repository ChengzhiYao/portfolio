/* =========================================================
   JESTAZ YAO — home.js
   One persistent particle world. Every section of the page
   is a "stop": a particle form + a camera orbit. Scrolling
   scrubs continuously between stops, so the camera never
   cuts — it travels. The case-study stage is pinned and
   swaps copy / media with directional transitions.
   ========================================================= */
import { createWorld, TAU, reduce, fine, clamp, lerp, smooth, ease, isSmall } from './world.js';
import { buildForms, FORM_INDEX } from './forms.js?v=2';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------------------------------------------------------
   1 · Text splitting + reveals
   --------------------------------------------------------- */
function splitWords(el) {
  const frag = document.createDocumentFragment();
  let i = 0;
  const walk = (node, isEm) => {
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw';
          const s = document.createElement('span'); s.textContent = part;
          if (isEm) s.className = 'is-em';
          s.style.setProperty('--i', i++);
          w.appendChild(s); frag.appendChild(w);
        });
      } else if (n.nodeType === 1) walk(n, isEm || n.tagName === 'EM');
    });
  };
  walk(el, false);
  el.textContent = '';
  el.appendChild(frag);
}
$$('.split').forEach(splitWords);
$$('.proj').forEach(p => $$('.w', p).forEach((w, i) => w.style.setProperty('--wi', i)));

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal,.split').forEach(el => io.observe(el));

/* ---------------------------------------------------------
   2 · Smooth scroll
   --------------------------------------------------------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.3 });
}
const getScroll = () => (lenis ? lenis.scroll : window.scrollY);
function scrollToY(y, duration = 1.8) {
  if (lenis) lenis.scrollTo(y, { duration, easing: t => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}
const docTop = el => el.getBoundingClientRect().top + getScroll();

/* ---------------------------------------------------------
   3 · Layout → scroll "stops"
   --------------------------------------------------------- */
const work = $('#work');
const pin = $('.work__pin');
const projs = $$('.proj');
const frames = $$('.rcard');
const navBtns = $$('.work__nav button');
const N_WORK = projs.length;
let vh = innerHeight, pinTop = 0, stops = [], secs = [];

function measure() {
  vh = innerHeight;
  pinTop = docTop(pin);
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  const s = [0, docTop($('#capabilities')) - vh * .35];
  for (let k = 0; k < N_WORK; k++) s.push(pinTop + k * vh);
  s.push(docTop($('#selected')) - vh * .3);
  s.push(docTop($('#about')) - vh * .3);
  s.push(Math.min(docTop($('#contact')) - vh * .25, max));
  for (let i = 1; i < s.length; i++) s[i] = Math.max(s[i], s[i - 1] + 1);
  stops = s;
  secs = [
    ['#capabilities', docTop($('#capabilities')) - vh * .5],
    ['#work', docTop(work) - vh * .5],
    ['#selected', docTop($('#selected')) - vh * .5],
    ['#about', docTop($('#about')) - vh * .5],
    ['#contact', docTop($('#contact')) - vh * .5],
  ];
}

const STOP_NAMES = ['INDEX', 'CAPABILITIES', 'LINGER', 'MYSTNIGHT', 'DEMON RISING', 'LUMIFINCH', 'ARCHIVE', 'ABOUT', 'CONTACT'];

function sceneAt(s) {
  let i = 0;
  while (i < stops.length - 2 && s >= stops[i + 1]) i++;
  const u = clamp((s - stops[i]) / (stops[i + 1] - stops[i]), 0, 1);
  const inWork = i >= 2 && i < 2 + N_WORK - 1;
  return { i, u, mt: inWork ? smooth(.22, .86, u) : smooth(.04, .96, u) };
}

/* ---------------------------------------------------------
   4 · Stops: camera orbit + palette
   [theta, phi, radius, screenX, screenY]
   --------------------------------------------------------- */
const CAM = [
  [0.00, .06, 6.6, 1.95, .15],   // hero
  [0.70, .18, 8.2, 2.35, -.55],  // capabilities
  [1.30, .10, 6.8, .72, .55],    // linger
  [2.50, .05, 6.8, .72, .55],    // mystnight
  [3.70, .12, 7.2, .72, .55],    // demon rising — same view as its case page
  [0.95 + TAU, .12, 6.8, .72, .55], // lumifinch
  [6.05 + TAU, .46, 7.0, 0.00, .20],   // archive
  [6.60 + TAU, .14, 6.6, 1.90, .55],   // about
  [7.15 + TAU, .00, 6.9, 2.05, .10],   // contact
];
const PAL = [
  ['#EDE6D6', '#D4B86A'], ['#C9D6FF', '#D4B86A'], ['#FFB5C8', '#FFE3C4'], ['#B9A4FF', '#FF7C8A'],
  ['#FF7A5C', '#FFD27A'], ['#F5C04F', '#FFF1D6'], ['#A7B0C6', '#D4B86A'], ['#EDE6D6', '#D4B86A'],
  ['#D4B86A', '#FFF4D6'],
];
const ACCENT = ['#FFB5C8', '#B9A4FF', '#FF7A5C', '#F5C04F'];

let gl = null;
/* the homepage's own order of forms (Meridian lives in the archive now) */
function homeForms() {
  const f = buildForms();
  return ['hero', 'caps', 'linger', 'mystnight', 'demon', 'lumifinch', 'archive', 'about', 'contact'].map(k => f[FORM_INDEX[k]]);
}
function camForHome(i, c, small) {
  if (small) { c[2] *= (i === 6 ? 1.25 : 1.42); c[3] *= .08; c[4] = i === 6 ? 0 : (i >= 2 && i <= 5 ? 1.05 : .95); }
  return c;
}

/* ---------------------------------------------------------
   9 · Work stage
   --------------------------------------------------------- */
const roll = $('[data-roll]');
const catEl = $('[data-work-cat]');
const navFill = $('[data-nav-fill]');
const ring = $('.ring'), ringStage = $('.ring__stage');
const STEP = 360 / N_WORK;
ring.style.setProperty('--step', STEP + 'deg');
let ringA = 0;
let curProj = 0;

function setProject(k) {
  if (k === curProj) return;
  curProj = k;
  projs.forEach((p, i) => { p.classList.toggle('is-active', i === k); p.classList.toggle('is-before', i < k); p.classList.toggle('is-after', i > k); });
  frames.forEach((f, i) => { f.classList.toggle('is-active', i === k); f.classList.toggle('is-before', i < k); f.classList.toggle('is-after', i > k); });
  navBtns.forEach((b, i) => b.classList.toggle('is-active', i === k));
  roll.style.setProperty('--k', k);
  work.style.setProperty('--accent', ACCENT[k]);
  catEl.textContent = projs[k].dataset.cat;
  syncVideos();
}
let stageVisible = false;
function syncVideos() {
  frames.forEach((f, i) => {
    const v = f.querySelector('video'); if (!v) return;
    if (i === curProj && stageVisible) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else v.pause();
  });
}
new IntersectionObserver(es => { stageVisible = es[0].isIntersecting; syncVideos(); }, { threshold: .2 }).observe($('.work__stage'));
work.style.setProperty('--accent', ACCENT[0]);
projs.forEach((p, i) => { if (i > 0) p.classList.add('is-after'); });
frames.forEach((f, i) => { if (i > 0) f.classList.add('is-after'); });
navBtns.forEach((b, i) => b.addEventListener('click', () => scrollToY(pinTop + i * vh + 2, 1.6)));
/* Chrome can miss the front card when hit-testing a turned 3D ring (a click lands on the stage instead):
   hand such clicks to the front card ourselves, its sound toggle first, else the card's case study */
$('.work__stage').addEventListener('click', e => {
  if (e.target.closest('.rcard,.btn,a,button,.work__nav,.proj')) return;
  const f = frames[curProj]; if (!f) return;
  const inside = el => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  if (!inside(f)) return;
  const snd = f.querySelector('.rcard__sound');
  if (snd && inside(snd)) snd.click(); else f.click();
});
frames.forEach((f, i) => f.addEventListener('click', e => {
  if (i === curProj) return;            // the front card opens its case study
  e.preventDefault(); e.stopImmediatePropagation();
  scrollToY(pinTop + i * vh + 2, 1.4);  // a side card rotates to the front
}, true));

/* phones: swipe the stage sideways to turn the ring; a released scroll settles on the nearest project */
if (!fine) {
  const stage = $('.work__stage');
  let sx = 0, sy = 0, touching = false, settleT = null;
  const curK = () => clamp(Math.round((getScroll() - pinTop) / vh), 0, N_WORK - 1);
  const armSettle = () => {
    clearTimeout(settleT);
    settleT = setTimeout(() => {
      if (touching) return;
      const s = getScroll();
      if (s < pinTop - 2 || s > pinTop + (N_WORK - 1) * vh + 2) return;
      const y = pinTop + curK() * vh + 2;
      if (Math.abs(s - y) > 6) scrollToY(y, .8);
    }, 160);
  };
  /* a sideways drag turns the ring live under the finger, then snaps to a project on release */
  let mode = null, startS = 0, dragK = 0;
  const inPin = s => s >= pinTop - 4 && s <= pinTop + (N_WORK - 1) * vh + 4;
  const jumpTo = y => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };
  stage.addEventListener('touchstart', e => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; touching = true; clearTimeout(settleT);
    mode = null; startS = getScroll(); dragK = (startS - pinTop) / vh;
  }, { passive: true });
  stage.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (!mode) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      mode = Math.abs(dx) > Math.abs(dy) * 1.1 && inPin(startS) ? 'h' : 'v';
    }
    if (mode !== 'h') return;
    e.preventDefault();
    const k0 = (startS - pinTop) / vh;
    dragK = clamp(k0 - dx / (stage.clientWidth * .55), 0, N_WORK - 1);
    jumpTo(pinTop + dragK * vh + 2);
  }, { passive: false });
  stage.addEventListener('touchend', e => {
    touching = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (mode === 'h' || (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3 && inPin(startS))) {
      clearTimeout(settleT);
      const k0 = Math.round((startS - pinTop) / vh);
      let k = Math.round(dragK);
      if (k === k0 && Math.abs(dx) > 44) k = k0 + (dx < 0 ? 1 : -1);   // a quick flick always moves one card
      scrollToY(pinTop + clamp(k, 0, N_WORK - 1) * vh + 2, .7);
    } else armSettle();
    mode = null;
  }, { passive: true });
  addEventListener('touchend', () => { touching = false; }, { passive: true });
  addEventListener('scroll', () => { if (!touching) armSettle(); }, { passive: true });
}

/* desktop: drag the stage sideways with the mouse to turn the ring, release to settle on a project */
if (fine) {
  const stage = $('.work__stage');
  let down = false, dragging = false, sx = 0, startS = 0, dragK = 0, moved = false;
  const inPin = s => s >= pinTop - 4 && s <= pinTop + (N_WORK - 1) * vh + 4;
  const jumpTo = y => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.btn,.rcard__sound,.work__nav,.proj a')) return;
    startS = getScroll(); if (!inPin(startS)) return;
    down = true; dragging = false; moved = false; sx = e.clientX; dragK = (startS - pinTop) / vh;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!dragging && Math.abs(dx) > 8) { dragging = true; moved = true; document.body.classList.add('is-dragging'); }
    if (!dragging) return;
    e.preventDefault();
    dragK = clamp((startS - pinTop) / vh - dx / (stage.clientWidth * .45), 0, N_WORK - 1);
    jumpTo(pinTop + dragK * vh + 2);
  });
  addEventListener('pointerup', e => {
    if (!down) return; down = false;
    document.body.classList.remove('is-dragging');
    if (!dragging) return; dragging = false;
    const dx = e.clientX - sx, k0 = Math.round((startS - pinTop) / vh);
    let k = Math.round(dragK);
    if (k === k0 && Math.abs(dx) > 40) k = k0 + (dx < 0 ? 1 : -1);   // a quick flick always moves one card
    scrollToY(pinTop + clamp(k, 0, N_WORK - 1) * vh + 2, .7);
  });
  // a drag must not also open the card under the mouse
  stage.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);
  stage.addEventListener('dragstart', e => e.preventDefault());
}

/* ring: every card's depth, light and focus come from its angle to the viewer */
function updateRing(p, mouseNX, mouseNY) {
  const small = isSmall();
  const target = -p * STEP;
  ringA = reduce ? target : lerp(ringA, target, .14);
  const tiltX = -11 + mouseNY * 3, tiltY = mouseNX * 4;
  ringStage.style.transform = `translateZ(calc(var(--R) * -1)) rotateX(${tiltX.toFixed(2)}deg) rotateY(${(ringA + tiltY).toFixed(3)}deg)`;
  frames.forEach((f, i) => {
    let rel = ((i * STEP + ringA) % 360 + 540) % 360 - 180;   // -180..180, 0 = facing you
    const c = Math.cos(rel * Math.PI / 180), front = Math.max(0, c);
    f.style.opacity = (small ? Math.pow(front, 4) * .9 + (Math.abs(rel) < STEP / 2 ? .1 : 0) : .06 + .94 * Math.pow(front, 2.8)).toFixed(3);
    f.style.pointerEvents = small && Math.abs(rel) > STEP * 1.5 ? 'none' : '';
    f.style.filter = `blur(${((1 - front) * 5).toFixed(2)}px) brightness(${(.3 + .7 * Math.pow(front, 1.5)).toFixed(3)})`;
    f.classList.toggle('is-front', Math.abs(rel) < STEP / 2);
  });
}

/* ---------------------------------------------------------
   10 · UI wiring
   --------------------------------------------------------- */
$$('[data-scroll]').forEach(a => a.addEventListener('click', e => {
  const sel = a.dataset.scroll, t = $(sel); if (!t) return;
  e.preventDefault();
  document.body.classList.remove('menu-open');
  $('.nav__burger').setAttribute('aria-expanded', 'false');
  if (lenis) lenis.start();   // the open menu stops lenis; restart it or the page stays frozen and the jump never runs
  const y = sel === '#top' ? 0 : sel === '#work' ? docTop(work) : docTop(t);
  scrollToY(y);
}));
$('.nav__burger').addEventListener('click', e => {
  const open = document.body.classList.toggle('menu-open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
  if (lenis) open ? lenis.stop() : lenis.start();
});

// page-leave transition: particles stream past the lens, curtain closes
let warpTarget = 0;
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-transition]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  document.body.classList.add('is-leaving');
  warpTarget = 1;
  setTimeout(() => { location.href = a.href; }, reduce ? 0 : 1150);
});
addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('is-leaving'); warpTarget = 0; } });

// glass spotlight + tilt
$$('.glass').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    if (fine && !reduce) el.style.transform = `perspective(1000px) rotateX(${(.5 - y / r.height) * 5}deg) rotateY(${(x / r.width - .5) * 6}deg) translateZ(0)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// clock
const clock = $('[data-clock]');
const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour12: false }); };
tick(); setInterval(tick, 1000);

// cursor
const cursor = $('.cursor'), cDot = $('.cursor__dot'), cRing = $('.cursor__ring'), cLabel = $('.cursor__label');
const mouse = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2, nx: 0, ny: 0, last: -1e9 };
addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = -(e.clientY / innerHeight * 2 - 1);
  mouse.last = performance.now();
}, { passive: true });
document.addEventListener('pointerover', e => {
  const lab = e.target.closest('[data-cursor]');
  const link = e.target.closest('a,button');
  cursor.classList.toggle('is-label', !!lab);
  cursor.classList.toggle('is-link', !!link && !lab);
  cLabel.textContent = lab ? lab.dataset.cursor : '';
});

/* ---------------------------------------------------------
   11 · Intro
   --------------------------------------------------------- */
const intro = $('.intro'), pctEl = $('[data-pct]'), bar = $('.intro__bar span');
let introStart = 0, introOn = false; // loading screen removed: show content immediately

/* ---------------------------------------------------------
   12 · Main loop
   --------------------------------------------------------- */
const hudN = $('[data-scene-n]'), hudName = $('[data-scene-name]'), hudProg = $('[data-progress]'), hudCam = $('[data-cam]');
const navLinks = $$('.nav__links a[data-scroll]');
let time = 0, last = performance.now(), warp = 0, intro01 = reduce ? 1 : 0, lastStopName = '', lastNav = '';

let frameErrs = 0, aliveAt = 0;
function frame(now) {
  requestAnimationFrame(frame);   // keep the page alive even if one step below throws (e.g. the GPU drops the WebGL context)
  try { frameBody(now); aliveAt = now; }
  catch (err) { if (frameErrs++ < 3) console.error('[home] frame', err); if (String(err).includes('WebGL') || frameErrs > 30) gl = null; }
}
function frameBody(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  if (lenis) lenis.raf(now);
  const s = getScroll();
  const small = isSmall();

  // intro curve
  if (introStart && intro01 < 1) intro01 = Math.min(1, (now - introStart) / 2800);
  const iE = 1 - Math.pow(1 - intro01, 3);

  // scene state
  // the homepage intro (js/intro.js) can drive the particle world through window.__introP, a float stop index
  const ip = window.__introP;
  const st = ip != null ? (() => { const i = Math.min(Math.floor(ip), stops.length - 2), u = clamp(ip - i, 0, 1); return { i, u, mt: smooth(.04, .96, u) }; })() : sceneAt(s);
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  hudProg.style.transform = `scaleX(${clamp(s / max, 0, 1)})`;

  // work stage
  if (s >= pinTop - vh * .5) {
    const k = clamp(Math.floor((s - pinTop) / vh + .45), 0, N_WORK - 1);
    setProject(k);
    navFill.style.setProperty('--f', clamp((s - pinTop) / (vh * (N_WORK - 1)), 0, 1));
  } else { setProject(0); navFill.style.setProperty('--f', 0); }

  // HUD only over the hero and the pinned stage, so it never sits on top of copy
  const hudOn = s < vh * .5 || (s >= pinTop - 4 && s <= pinTop + pin.offsetHeight - vh);
  if (hudOn !== document.body.classList.contains('hud-on')) document.body.classList.toggle('hud-on', hudOn);
  // HUD label
  const near = st.u > .55 ? st.i + 1 : st.i;
  const name = STOP_NAMES[near];
  if (name !== lastStopName) { lastStopName = name; hudN.textContent = 'SC.' + String(near + 1).padStart(2, '0'); hudName.textContent = name; }
  let navSel = '';
  for (const [sel, y] of secs) if (s >= y) navSel = sel;
  if (navSel !== lastNav) { lastNav = navSel; navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.scroll === navSel)); }

  // the carousel turns with the scroll, holding on each project while its form settles
  {
    const raw = clamp((s - pinTop) / vh, 0, N_WORK - 1), k0 = Math.floor(raw), u = raw - k0;
    updateRing(k0 + smooth(.22, .86, u), mouse.nx, mouse.ny);
  }
  // cursor
  if (fine) {
    mouse.rx = lerp(mouse.rx, mouse.x, .18); mouse.ry = lerp(mouse.ry, mouse.y, .18);
    cDot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
    cRing.style.transform = `translate3d(${mouse.rx}px,${mouse.ry}px,0)`;
  }

  // 3D
  warp = lerp(warp, warpTarget, warpTarget ? .045 : .2);
  if (gl) {
    const cam = gl.update(st, { time, intro: iE, warp, mouse, mouseOn: fine && now - mouse.last < 2500 });
    hudCam.textContent = `CAM θ ${String(Math.round(((cam.th * 57.3) % 360 + 360) % 360)).padStart(3, '0')}° · φ ${String(Math.round(cam.ph * 57.3)).padStart(2, '0')}° · R ${cam.R.toFixed(2)}`;
  }
}
/* the custom cursor replaces the system one only while it is actually following the mouse;
   if the animation ever stalls, the normal cursor comes back instead of leaving you with none */
setInterval(() => {
  const live = fine && performance.now() - aliveAt < 700 && mouse.last > 0;
  document.documentElement.classList.toggle('cur-live', live);
}, 300);

function onResize() {
  measure();
  if (gl) gl.resize();
}

/* ---------------------------------------------------------
   13 · Boot
   --------------------------------------------------------- */
// arriving from a case study with #work / #about etc.
function jumpToHash() {
  const h = location.hash; if (!h || h === '#top') return;
  const t = document.querySelector(h); if (!t) return;
  measure();
  const y = h === '#work' ? pinTop : docTop(t);
  if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
}
function boot() {
  gl = createWorld({ canvas: $('#gl'), forms: homeForms(), cams: CAM, pals: PAL, camFor: (i, c, small) => camForHome(i, c, small) });
  measure();
  addEventListener('resize', onResize);
  new ResizeObserver(() => measure()).observe(document.body);
  addEventListener('load', measure);
  requestAnimationFrame(frame);

  if (!introOn) { intro.classList.add('is-done'); document.body.classList.add('is-ready'); introStart = performance.now(); intro01 = 1; jumpToHash(); return; }
  document.body.classList.add('is-loading');
  if (lenis) lenis.stop();
  window.scrollTo(0, 0);
  const t0 = performance.now(), dur = 1500;
  const step = now => {
    const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 2);
    pctEl.textContent = String(Math.round(e * 100)).padStart(3, '0');
    bar.style.setProperty('--p', e);
    if (p < 1) requestAnimationFrame(step);
    else {
      intro.classList.add('is-done');
      introStart = performance.now();
      setTimeout(() => {
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
        if (lenis) lenis.start();
        jumpToHash();
      }, 350);
    }
  };
  requestAnimationFrame(step);
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
(document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(boot);
