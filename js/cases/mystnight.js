/* MystNight — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, bubble, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const S = 384;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', monospace`;
const halo = (r = 2.5, m = 1) => () => [...onSphere(r + rnd() * .7), m];

/* 2–5 · five months: one mystery → a place → a library → a habit */
const TL_X = k => -3.3 + k * 2.2;
const tl = [
  g => { g.lineWidth = 22; g.beginPath(); g.arc(S * .42, S * .42, S * .24, 0, TAU); g.stroke(); g.lineWidth = 30; g.beginPath(); g.moveTo(S * .6, S * .6); g.lineTo(S * .86, S * .86); g.stroke(); },
  g => { g.lineWidth = 16; roundRect(g, S * .06, S * .14, S * .56, S * .3, S * .12); g.stroke(); roundRect(g, S * .38, S * .52, S * .56, S * .3, S * .12); g.stroke();
    [.2, .34, .48].forEach(x => { g.beginPath(); g.arc(S * x, S * .29, S * .03, 0, TAU); g.fill(); }); },
  g => { g.beginPath(); g.arc(S * .32, S * .3, S * .16, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S * .4, S * .24, S * .14, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    const h = [.3, .6, .9, .5, 1, .7, .4, .8, .45]; h.forEach((v, i) => { const x = S * (.14 + i * .085), hh = S * .36 * v; roundRect(g, x, S * .74 - hh / 2, S * .04, hh, S * .02); g.fill(); }); },
  g => { g.lineWidth = 12; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const x = S * (.1 + c * .14), y = S * (.16 + r * .15); g.beginPath(); g.arc(x, y, S * .045, 0, TAU); (r * 6 + c < 17) ? g.fill() : g.stroke(); } },
];
const timeline = (() => {
  const gl = tl.map((d, k) => glyph(d, { scale: 1.6, depth: .14, edge: .65, cx: TL_X(k) }));
  return compose([[.86, j => gl[j % 4]()], [.14, () => { const k = (rnd() * 3) | 0; return [lerp(TL_X(k) + .9, TL_X(k + 1) - .9, rnd()), gauss() * .02, gauss() * .02, 1]; }]]);
})();

/* 6 · nine games: a fan of cards */
const fan = (() => {
  const card = glyph(g => { g.lineWidth = 14; roundRect(g, S * .3, S * .14, S * .4, S * .72, S * .05); g.stroke(); g.beginPath(); g.arc(S / 2, S * .44, S * .08, 0, TAU); g.fill(); }, { scale: 1.6, depth: .04, edge: .8 });
  return compose([[.9, j => { const k = j % 9, a = (k - 4) * .2; const p = card(); const x = p[0] * Math.cos(a) - (p[1] + 2.2) * Math.sin(a), y = p[0] * Math.sin(a) + (p[1] + 2.2) * Math.cos(a) - 2.4; return [x, y, p[2] + (k - 4) * .06, 3]; }], [.1, halo(2.8)]]);
})();

/* 7 · the content engine: a library that keeps filling */
const library = compose([
  [.6, () => { const sh = (rnd() * 3) | 0, b = (rnd() * 14) | 0, w = .16, x = -1.55 + b * .225 + (sh % 2) * .05, h = .5 + ((b * 7 + sh * 3) % 5) * .07, y = -1 + sh * .95; return P.box([x, y + h / 2, 0], [w, h, .5])(); }],
  [.18, () => { const sh = (rnd() * 3) | 0; return [lerp(-1.75, 1.75, rnd()), -1 + sh * .95, gauss() * .2, 0]; }],
  [.22, () => { const t = rnd(); return [...jit([2.2 - t * .6, 1.7 - t * 2.6, .3], .05 + .1 * t), 1]; }],
]);

/* 8 · the story performs itself: a moon, a voice, a line of text */
const stage = compose([
  [.3, glyph(g => { g.beginPath(); g.arc(S / 2, S / 2, S * .36, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S * .66, S * .4, S * .32, 0, TAU); g.fill(); }, { scale: 1.6, depth: .14, edge: .6, cx: -1.4, cy: .9, mode: 3 })],
  [.42, glyph(g => { const n = 30; for (let i = 0; i < n; i++) { const v = .12 + .88 * Math.abs(Math.sin(i * .5) * Math.cos(i * .17)); const x = S * (.04 + i * .031), hh = S * .5 * v; roundRect(g, x, S * .5 - hh / 2, S * .014, hh, S * .007); g.fill(); } }, { scale: 4.0, depth: .06, edge: .3, cy: -.35, mode: 1 })],
  [.2, glyph(g => { g.font = SANS(500, S * .12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('still up?', S / 2, S / 2); }, { scale: 3.0, depth: .05, edge: .5, cx: .9, cy: .95, mode: 3 })],
  [.08, halo(2.8)],
]);

/* 9 · fair AI: a padlock over a hidden file */
const lock = compose([
  [.62, glyph(g => { g.lineWidth = 22; g.beginPath(); g.arc(S / 2, S * .38, S * .17, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(S * .33, S * .38); g.lineTo(S * .33, S * .46); g.moveTo(S * .67, S * .38); g.lineTo(S * .67, S * .46); g.stroke();
    roundRect(g, S * .22, S * .46, S * .56, S * .42, S * .05); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S / 2, S * .62, S * .05, 0, TAU); g.fill(); g.fillRect(S * .485, S * .62, S * .03, S * .14); }, { scale: 2.8, depth: .24, edge: .7, mode: 3 })],
  [.26, () => { const a = rnd() * TAU, r = 1.9 + gauss() * .02; return [Math.cos(a) * r, Math.sin(a) * r * .35 - .2, Math.sin(a) * r, 2]; }],
  [.12, halo(2.9)],
]);

/* 10 · a habit: the moon calendar */
const calendar = compose([
  [.55, () => { const k = (rnd() * 30) | 0, a = k / 30 * TAU - Math.PI / 2, r = 1.75; const c = [Math.cos(a) * r, Math.sin(a) * r, 0]; return [...add(k < 17 ? inBall(.09) : onSphere(.09), c), k < 17 ? 4 : 0]; }],
  [.35, glyph(g => { g.beginPath(); g.arc(S / 2, S / 2, S * .3, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S * .62, S * .42, S * .27, 0, TAU); g.fill(); }, { scale: 1.9, depth: .2, edge: .6, mode: 3 })],
  [.1, halo(2.8)],
]);

/* 11 · business: a price ladder */
const ladder = compose([
  [.75, () => { const k = (rnd() * 5) | 0, h = [.35, .7, 1.1, 1.6, 2.2][k]; return P.box([-1.6 + k * .8, -1.1 + h / 2, 0], [.5, h, .5])(); }],
  [.15, glyph(g => { g.font = SANS(500, S * .5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', S / 2, S * .54); }, { scale: 1.3, depth: .14, edge: .7, cx: 1.6, cy: 1.65, mode: 3 })],
  [.1, halo(2.8)],
]);

/* 12 · running it alone: three servers, mail, a cloud */
const ops = compose([
  [.55, () => { const k = (rnd() * 3) | 0; return P.box([-.7, -.9 + k * .62, 0], [1.6, .46, .9])(); }],
  [.12, () => { const k = (rnd() * 3) | 0; return [...add(inBall(.05), [-.05, -.9 + k * .62, .46]), 4]; }],
  [.23, glyph(g => { g.lineWidth = 16; g.beginPath(); g.arc(S * .36, S * .55, S * .14, Math.PI * .5, Math.PI * 1.5); g.arc(S * .52, S * .4, S * .18, Math.PI * 1.1, Math.PI * 1.95); g.arc(S * .7, S * .56, S * .13, Math.PI * 1.5, Math.PI * .5); g.closePath(); g.stroke(); }, { scale: 1.7, depth: .12, edge: .75, cx: 1.6, cy: .9, mode: 3 })],
  [.1, halo(2.8)],
]);

/* 13 · learned: an empty seat, filled */
/* the wall: a table of players, a human Keeper lit at the head, a small die in the middle */
const table = compose([
  [.42, () => { const k = (rnd() * 6) | 0, a = k / 6 * TAU + Math.PI / 2; return [...add(onSphere(.2), [Math.cos(a) * 1.7, -.4, Math.sin(a) * 1.0]), 2]; }],
  [.22, () => [...add(inBall(.34), [0, -.15, 1.25]), 4]],
  [.14, () => P.box([0, -.4, 0], [.42, .42, .42])().slice(0, 3).concat([2])],
  [.12, () => P.ring([0, -.65, 0], 1.95, .01, 2, 'y')()],
  [.1, halo(2.9)],
]);

const seat = compose([
  [.5, () => { const k = (rnd() * 6) | 0, a = k / 6 * TAU; return [...add(onSphere(.24), [Math.cos(a) * 1.6, -.6, Math.sin(a) * 1.6]), k === 0 ? 4 : 2]; }],
  [.3, () => P.ring([0, -.6, 0], 1.6, .012, 2, 'y')()],
  [.2, () => [...inBall(.45), 4]],
]);

const forms = [
  home[FORM_INDEX.mystnight], home[FORM_INDEX.contact],
  timeline, timeline, timeline, timeline,
  fan, library, stage, lock, calendar, ladder, ops, table, seat,
  home[FORM_INDEX.bitez],
];
const keys = [null, null, 'tl', 'tl', 'tl', 'tl', null, null, null, null, null, null, null, null, null, null];
const tlCam = k => [.08 * k - .12, .1, 5.3, 1.25 - TL_X(k), .1];
const cams = [
  [2.50, .05, 6.5, 1.85, .25],    // hero — the homepage MystNight angle
  [2.95, .0, 7.4, 0, .4],         // film
  tlCam(0), tlCam(1), tlCam(2), tlCam(3),
  [.70, .10, 7.6, 1.9, .2],       // nine games
  [1.25, .18, 7.4, 1.8, .4],      // engine
  [1.80, .06, 7.6, 1.5, .45],     // stage
  [2.35, .12, 7.2, 1.8, .35],     // fairness
  [2.90, .05, 7.2, 1.8, .4],      // habit
  [3.45, .20, 7.6, 1.8, .45],     // business
  [4.00, .18, 7.4, 1.7, .45],     // ops
  [4.30, .22, 6.8, 1.7, .4],      // the wall — a human Keeper
  [4.55, .30, 7.4, 1.7, .5],      // learned
  [3.10 + TAU, .16, 6.2, 1.85, .25], // next → Bitez
];
const VIO = ['#B9A4FF', '#FF7C8A'];
const pals = [
  VIO, ['#D4B86A', '#FFF4D6'],
  ...Array(4).fill(['#C9B8FF', '#D4B86A']),
  ['#B9A4FF', '#FFD27A'], ['#B9A4FF', '#D4B86A'], ['#E6E0FF', '#FF7C8A'], ['#B9A4FF', '#FFFFFF'], ['#D4B86A', '#B9A4FF'], ['#57E08F', '#D4B86A'], ['#8FB0FF', '#B9A4FF'], ['#D4B86A', '#E6E0FF'], ['#B9A4FF', '#FF7C8A'],
  ['#FFC772', '#FFFFFF'],
];
const camFor = (i, c, small) => {
  if (!small) return c;
  if (i >= 2 && i <= 5) { c[2] = 5.6; c[3] = -TL_X(i - 2); c[4] = .95; return c; }
  c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c;
};

pals[pals.length - 1] = ['#FFC772', '#FFFFFF']; // next case
runCase({ forms, keys, cams, pals, camFor });

/* ---- listen: real Fish intros from the live product, with a big-text stage ---- */
(() => {
  const stageEl = document.querySelector('.listen__stage'); if (!stageEl) return;
  const audio = new Audio(); audio.preload = 'none';
  let words = [], cur = null, raf = 0;
  const render = text => {
    stageEl.textContent = '';
    words = text.split(/\s+/).map(w => { const s = document.createElement('span'); s.textContent = w + ' '; stageEl.appendChild(s); return s; });
  };
  const tick = () => {
    if (!audio.duration) { raf = requestAnimationFrame(tick); return; }
    const p = audio.currentTime / audio.duration, n = Math.floor(p * words.length * 1.04);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
    if (!audio.paused) raf = requestAnimationFrame(tick);
  };
  document.querySelectorAll('.listen__btn').forEach(b => b.addEventListener('click', () => {
    if (cur === b && !audio.paused) { audio.pause(); b.classList.remove('is-playing'); return; }
    document.querySelectorAll('.listen__btn').forEach(x => x.classList.remove('is-playing'));
    if (cur !== b) { audio.src = b.dataset.src; render(b.dataset.text); }
    cur = b; b.classList.add('is-playing');
    audio.play().catch(() => {}); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }));
  audio.addEventListener('ended', () => { document.querySelectorAll('.listen__btn').forEach(x => x.classList.remove('is-playing')); words.forEach(w => w.classList.add('on')); });
})();
