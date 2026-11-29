/* =========================================================
   case.js — the case-study runtime.
   A case study is a film in chapters. Every [data-stop] element
   is a camera stop with its own particle form; a .stepper is a
   pinned chapter whose steps are stops of their own, so the
   camera can travel along one object while the copy changes.
   ========================================================= */
import { createWorld, reduce, fine, clamp, lerp, smooth } from './world.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function runCase({ forms, keys, cams, pals, camFor }) {
  /* ---------- split text + reveals ---------- */
  const splitWords = (el, cls = 'sw') => {
    const frag = document.createDocumentFragment(); let i = 0;
    const walk = (node, isEm) => node.childNodes.forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = cls;
        const s = document.createElement('span'); s.textContent = part; if (isEm) s.className = 'is-em';
        s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
      });
      else if (n.nodeType === 1) walk(n, isEm || n.tagName === 'EM');
    });
    walk(el, false); el.textContent = ''; el.appendChild(frag); return i;
  };
  $$('.split').forEach(el => splitWords(el));
  const scrubs = $$('.scrub').map(el => ({ el, n: splitWords(el, 'sc'), words: null }));
  scrubs.forEach(s => { s.words = $$('.sc', s.el); });
  $$('.step').forEach(p => $$('.w', p).forEach((w, i) => w.style.setProperty('--wi', i)));

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in'); io.unobserve(e.target);
    if (e.target.hasAttribute('data-count')) countUp(e.target);
  }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal,.split,[data-count]').forEach(el => io.observe(el));

  function countUp(el) {
    const raw = el.dataset.count, m = raw.replace(/,/g, '').match(/^([^\d]*)([\d.]+)(.*)$/), sep = raw.includes(',');
    if (!m || reduce) { el.textContent = raw; return; }
    const [, pre, num, post] = m, end = parseFloat(num), dec = (num.split('.')[1] || '').length, t0 = performance.now(), d = 1600;
    const tick = now => { const p = clamp((now - t0) / d, 0, 1), e = 1 - Math.pow(1 - p, 4); const v = (end * e).toFixed(dec); el.textContent = pre + (sep ? Number(v).toLocaleString('en-US') : v) + post; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.3 });
  const getScroll = () => (lenis ? lenis.scroll : window.scrollY);
  const scrollToY = (y, duration = 1.8) => lenis ? lenis.scrollTo(y, { duration, easing: t => 1 - Math.pow(1 - t, 4) }) : window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  const docTop = el => el.getBoundingClientRect().top + getScroll();

  /* ---------- stops ---------- */
  const steppers = $$('.stepper').map(el => ({ el, pin: $('.stepper__pin', el), steps: $$('.step', el), dots: $$('.stepper__nav button', el), fill: $('.stepper__fill', el), cur: -1 }));
  steppers.forEach(sp => sp.el.style.setProperty('--n', sp.steps.length));
  const cinemas = $$('.cinema').map(el => ({ el, video: $('video', el), btn: $('.cinema__sound', el), frame: $('.cinema__frame', el) }));
  // autoplay must start muted; one tap turns the sound on (and restarts the film once)
  cinemas.forEach(c => {
    if (!c.video) return;
    const label = c.btn && $('.cinema__sound-label', c.btn);
    const sync = () => { const on = !c.video.muted; c.el.classList.toggle('has-sound', on); if (c.btn) c.btn.setAttribute('aria-pressed', String(on)); if (label) label.textContent = on ? 'Mute' : 'Play with sound'; };
    const toggle = () => {
      const v = c.video;
      if (v.muted && !v.dataset.heard) { v.currentTime = 0; v.dataset.heard = '1'; }
      v.muted = !v.muted; v.volume = 1; v.play().catch(() => {}); sync();
    };
    if (c.btn) c.btn.addEventListener('click', toggle);
    if (c.frame) c.frame.addEventListener('click', toggle);
    c.video.addEventListener('volumechange', sync);
  });
  const chapters = $$('[data-chapter]');
  const rail = $('.chapters');
  let vh = innerHeight, stops = [], chapterTops = [];

  function measure() {
    vh = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const s = [];
    $$('[data-stop]').forEach(el => {
      if (el.classList.contains('stepper')) {
        const sp = steppers.find(x => x.el === el), top = docTop(sp.pin);
        sp.top = top;
        sp.steps.forEach((_, k) => s.push({ y: top + k * vh, hold: k < sp.steps.length - 1 }));
      } else s.push({ y: el.dataset.stop === 'top' ? 0 : Math.min(docTop(el) - vh * .35, max), hold: false });
    });
    for (let i = 1; i < s.length; i++) s[i].y = Math.max(s[i].y, s[i - 1].y + 1);
    stops = s;
    cinemas.forEach(c => { c.top = docTop(c.el); c.len = c.el.offsetHeight - vh; });
    scrubs.forEach(sc => { sc.top = docTop(sc.el); });
    chapterTops = chapters.map(el => docTop(el) - vh * .5);
    if (stops.length !== forms.length) console.warn(`[case] ${stops.length} stops in DOM, ${forms.length} forms`);
  }
  function sceneAt(s) {
    let i = 0;
    while (i < stops.length - 2 && s >= stops[i + 1].y) i++;
    const u = clamp((s - stops[i].y) / (stops[i + 1].y - stops[i].y), 0, 1);
    return { i, u, mt: stops[i].hold ? smooth(.22, .86, u) : smooth(.04, .96, u) };
  }

  /* ---------- steppers ---------- */
  function setStep(sp, k) {
    if (k === sp.cur) return; sp.cur = k;
    sp.steps.forEach((st, i) => { st.classList.toggle('is-active', i === k); st.classList.toggle('is-before', i < k); st.classList.toggle('is-after', i > k); });
    sp.dots.forEach((d, i) => d.classList.toggle('is-active', i === k));
    sp.el.style.setProperty('--k', k);
    $$('video', sp.el).forEach(v => { const on = v.closest('.step') === sp.steps[k]; if (on) v.play().catch(() => {}); else v.pause(); });
  }
  steppers.forEach(sp => {
    sp.steps.forEach((st, i) => { if (i) st.classList.add('is-after'); });
    setStep(sp, 0);
    sp.dots.forEach((d, i) => d.addEventListener('click', () => scrollToY(sp.top + i * vh + 2, 1.4)));
  });

  /* ---------- accordion ---------- */
  $$('.acc__head').forEach(h => h.addEventListener('click', () => {
    const item = h.closest('.acc__item'), open = !item.classList.contains('is-open');
    item.classList.toggle('is-open', open); h.setAttribute('aria-expanded', String(open));
    setTimeout(measure, 650);
  }));

  /* ---------- gallery drag ---------- */
  $$('.gallery__track').forEach(tr => {
    let down = false, sx = 0, sl = 0;
    tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('is-drag'); });
    addEventListener('pointerup', () => { down = false; tr.classList.remove('is-drag'); });
    addEventListener('pointermove', e => { if (down) tr.scrollLeft = sl - (e.clientX - sx) * 1.3; });
    tr.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
  });
  // autoplay muted loops only when visible
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .25 });
  $$('video[data-auto]').forEach(v => vio.observe(v));

  /* ---------- chapter rail ---------- */
  if (rail) {
    chapters.forEach((el, i) => {
      const b = document.createElement('button');
      b.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i><span>${el.dataset.chapter}</span>`;
      b.addEventListener('click', () => scrollToY(i === 0 ? 0 : docTop(el)));
      rail.appendChild(b);
    });
  }
  const railBtns = rail ? $$('button', rail) : [];

  /* ---------- page transitions ---------- */
  let warpTarget = 0;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-transition]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    document.body.classList.add('is-leaving'); warpTarget = 1;
    setTimeout(() => { location.href = a.href; }, reduce ? 0 : 1150);
  });
  addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('is-leaving'); warpTarget = 0; } });
  $$('[data-top]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollToY(0); }));

  /* ---------- glass + cursor + clock ---------- */
  $$('.glass').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    });
  });
  const clock = $('[data-clock]');
  if (clock) { const t = () => { clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour12: false }); }; t(); setInterval(t, 1000); }
  const cursor = $('.cursor'), cDot = $('.cursor__dot'), cRing = $('.cursor__ring'), cLabel = $('.cursor__label');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2, nx: 0, ny: 0, last: -1e9 };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = -(e.clientY / innerHeight * 2 - 1); mouse.last = performance.now(); }, { passive: true });
  document.addEventListener('pointerover', e => {
    if (!cursor) return;
    const lab = e.target.closest('[data-cursor]'), link = e.target.closest('a,button');
    cursor.classList.toggle('is-label', !!lab); cursor.classList.toggle('is-link', !!link && !lab);
    cLabel.textContent = lab ? lab.dataset.cursor : '';
  });
  const burger = $('.nav__burger');
  if (burger) burger.addEventListener('click', () => { const o = document.body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', String(o)); });

  /* ---------- loop ---------- */
  const hudCh = $('[data-ch]'), hudProg = $('[data-progress]');
  let world = null, time = 0, last = performance.now(), warp = 0, intro01 = reduce ? 1 : 0, introStart = 0, lastCh = -1;

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    if (lenis) lenis.raf(now);
    const s = getScroll();
    if (introStart && intro01 < 1) intro01 = Math.min(1, (now - introStart) / 2400);
    const iE = 1 - Math.pow(1 - intro01, 3);
    const st = sceneAt(s);

    // steppers
    steppers.forEach(sp => {
      const p = (s - sp.top) / vh, k = clamp(Math.floor(p + .45), 0, sp.steps.length - 1);
      setStep(sp, k);
      if (sp.fill) sp.fill.style.setProperty('--f', clamp(p / (sp.steps.length - 1), 0, 1));
      // the stage dims a little during a morph so the form reads
      const local = clamp(p - Math.floor(p), 0, 1), inside = p > 0 && p < sp.steps.length - 1;
      sp.el.style.setProperty('--br', inside ? Math.sin(smooth(.22, .86, local) * Math.PI).toFixed(3) : 0);
    });
    // cinema: the frame opens to full-bleed as you scroll through it
    cinemas.forEach(c => {
      const p = clamp((s - c.top) / Math.max(1, c.len), 0, 1);
      c.el.style.setProperty('--p', p.toFixed(4));
      if (c.video) { const vis = s > c.top - vh && s < c.top + c.len + vh * .5; if (vis && c.video.paused) c.video.play().catch(() => {}); if (!vis && !c.video.paused) c.video.pause(); }
    });
    // scroll-scrubbed statement
    scrubs.forEach(sc => {
      const p = clamp((s - sc.top + vh * .75) / (vh * .7), 0, 1), on = Math.floor(p * sc.n * 1.05);
      sc.words.forEach((w, i) => w.classList.toggle('on', i < on));
    });
    // chapters
    let ch = 0; chapterTops.forEach((y, i) => { if (s >= y) ch = i; });
    if (ch !== lastCh) {
      lastCh = ch; railBtns.forEach((b, i) => b.classList.toggle('is-active', i === ch));
      if (hudCh) hudCh.textContent = `CH.${String(ch + 1).padStart(2, '0')} ${chapters[ch] ? chapters[ch].dataset.chapter.toUpperCase() : ''}`;
    }
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (hudProg) hudProg.style.transform = `scaleX(${clamp(s / max, 0, 1)})`;

    if (fine && cursor) {
      mouse.rx = lerp(mouse.rx, mouse.x, .18); mouse.ry = lerp(mouse.ry, mouse.y, .18);
      cDot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
      cRing.style.transform = `translate3d(${mouse.rx}px,${mouse.ry}px,0)`;
    }
    warp = lerp(warp, warpTarget, warpTarget ? .045 : .2);
    if (world) world.update(st, { time, intro: iE, warp, mouse, mouseOn: fine && now - mouse.last < 2500 });
    requestAnimationFrame(frame);
  }

  /* ---------- boot ---------- */
  function boot() {
    world = createWorld({ canvas: $('#gl'), forms, cams, pals, keys, camFor });
    measure();
    addEventListener('resize', () => { measure(); world && world.resize(); });
    new ResizeObserver(() => measure()).observe(document.body);
    addEventListener('load', measure);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    requestAnimationFrame(frame);
    // arrive: the curtain the previous page closed now opens, and the form assembles
    requestAnimationFrame(() => {
      document.body.classList.add('is-arrived');
      setTimeout(() => { introStart = performance.now(); document.body.classList.add('is-ready'); }, reduce ? 0 : 250);
    });
  }
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(boot);
}
