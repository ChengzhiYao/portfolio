/* Demon Rising — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const S = 384;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', monospace`;
const halo = (r = 2.6, m = 1) => () => [...onSphere(r + rnd() * .7), m];

/* 1 · the castle */
const castle = compose([
  [.8, glyph(g => { g.beginPath(); g.moveTo(S * .04, S * .92); g.lineTo(S * .04, S * .5); [[.04, .5], [.1, .44], [.16, .5], [.16, .58], [.3, .58], [.3, .3], [.36, .22], [.42, .3], [.42, .46], [.58, .46], [.58, .12], [.64, .04], [.7, .12], [.7, .46], [.82, .46], [.82, .34], [.88, .28], [.94, .34], [.94, .92]].forEach(([x, y]) => g.lineTo(S * x, S * y)); g.closePath(); g.fill();
    g.globalCompositeOperation = 'destination-out'; roundRect(g, S * .45, S * .66, S * .1, S * .26, S * .05); g.fill(); [[.35, .4], [.63, .22], [.87, .52]].forEach(([x, y]) => { g.fillRect(S * x, S * y, S * .03, S * .06); }); }, { scale: 4.4, depth: .3, edge: .7, cy: -.2 })],
  [.12, () => { const x = lerp(-1.2, 1.2, rnd()); return [x, 1.4 + Math.abs(gauss()) * .6, gauss() * .3, 1]; }],
  [.08, () => [...add(onSphere(.24), [1.6, 1.7, -.4]), 4]],
]);

/* 2 · leaderboard: nine clears */
const board = compose([
  [.82, () => { const k = (rnd() * 9) | 0, h = [2.2, 1.4, 1.3, 1.28, 1.25, 1.18, 1.1, 1.05, 1.0][k] * .9; return P.box([-1.9 + k * .48, -1.1 + h / 2, 0], [.32, h, .32])(); }],
  [.18, () => [...add(onSphere(.16), [-1.9, 1.25, 0]), 4]],
]);

/* 3 · core systems: crossed swords */
const swords = compose([
  [.85, glyph(g => { g.lineWidth = 22; g.lineCap = 'round'; [[.18, .18, .78, .78], [.82, .18, .22, .78]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(S * x1, S * y1); g.lineTo(S * x2, S * y2); g.stroke(); });
    g.lineWidth = 16; [[.66, .78, .84, .6], [.34, .78, .16, .6]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(S * x1, S * y1); g.lineTo(S * x2, S * y2); g.stroke(); }); }, { scale: 3.4, depth: .2, edge: .7, mode: 3 })],
  [.15, halo()],
]);

/* 4 · the loop: six steps, the model touches three */
const loop = compose([
  [.3, () => P.ring([0, 0, 0], 1.75, .015, 2, 'z')()],
  [.6, () => { const k = (rnd() * 6) | 0, a = k / 6 * TAU + Math.PI / 2; const ai = k % 2 === 0; return [...add(ai ? onSphere(.3) : inBall(.22), [Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0]), ai ? 4 : 0]; }],
  [.1, () => [...inBall(.35), 0]],
]);

/* 5–7 · devlogs: campaign spine → nine sets → an eye that watches back */
const peaks = compose([
  [.75, glyph(g => { g.lineWidth = 16; g.beginPath(); g.moveTo(S * .02, S * .8); [[.18, .5], [.3, .66], [.5, .22], [.66, .6], [.8, .38], [.98, .8]].forEach(([x, y]) => g.lineTo(S * x, S * y)); g.stroke(); [[.18, .44], [.5, .16], [.8, .32]].forEach(([x, y]) => { g.beginPath(); g.arc(S * x, S * y, S * .035, 0, TAU); g.fill(); }); }, { scale: 4.2, depth: .12, edge: .7 })],
  [.25, () => [lerp(-2, 2, rnd()), -1.1 + gauss() * .02, gauss() * .3, 1]],
]);
const sigils = compose([[.9, j => { const k = j % 9, c = k % 3, r = (k / 3) | 0, ring = rnd() < .5, a = rnd() * TAU; const p = ring ? [Math.cos(a) * .36, Math.sin(a) * .36, gauss() * .02] : onSphere(.2); return [...add(p, [-1.1 + c * 1.1, 1.0 - r * 1.0, 0]), k === 4 ? 4 : 0]; }], [.1, halo()]]);
const eye = compose([
  [.4, () => { const x = lerp(-2, 2, rnd()), y = (rnd() < .5 ? -1 : 1) * .9 * (1 - (x / 2) ** 2); return [...jit([x, y, 0], .02), 0]; }],
  [.3, () => P.ring([0, 0, 0], .62, .02)()],
  [.2, () => [...inBall(.3), 4]],
  [.1, halo()],
]);

/* 8 · the round table */
const table = compose([
  [.3, () => P.ring([0, -.5, 0], 1.7, .02, 2, 'y')()],
  [.45, () => { const k = (rnd() * 5) | 0, a = k / 5 * TAU; return [...add(onSphere(.26), [Math.cos(a) * 1.7, -.2, Math.sin(a) * 1.7]), 2]; }],
  [.25, () => { const h = rnd(); return [...jit([0, -.5 + h * 1.4, 0], .15 * (1 - h) + .02), 1]; }],
]);

/* 9 · the First Hero: five stages, one break */
const stages = compose([
  [.75, () => { const k = (rnd() * 5) | 0; return P.box([-1.8 + k * .9, -1.2 + k * .38 + .1, 0], [.7, .2 + (k === 3 ? .06 : 0), .5])(); }],
  [.25, () => [...jit([1.8, .5 + rnd() * .6, 0], .12), k4()]],
]);
function k4() { return 4; }

/* 10 · offline-first: three layers */
const layers = compose([
  [.6, () => { const k = (rnd() * 3) | 0, r = .7 + k * .65; return P.ring([0, 0, 0], r, .015 + k * .005, k === 0 ? 4 : 0)(); }],
  [.4, glyph(g => { g.font = MONO(500, S * .075); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO LLM REQUIRED', S / 2, S / 2); }, { scale: 3.6, depth: .04, edge: .5, cy: -2.0, mode: 3 })],
]);

/* 11 · voice pipeline: ten characters around one small model */
const voices = compose([
  [.45, () => { const k = (rnd() * 10) | 0, a = k / 10 * TAU; return [...add(onSphere(.17), [Math.cos(a) * 1.9, Math.sin(a) * 1.1, Math.sin(a) * .4]), 2]; }],
  [.4, glyph(g => { for (let i = 0; i < 24; i++) { const v = .15 + .85 * Math.abs(Math.sin(i * .6) * Math.cos(i * .23)); const x = S * (.08 + i * .036), hh = S * .5 * v; roundRect(g, x, S * .5 - hh / 2, S * .016, hh, S * .008); g.fill(); } }, { scale: 2.6, depth: .06, edge: .3, mode: 1 })],
  [.15, () => [...inBall(.25), 4]],
]);

/* 12 · leak defense: three nested shields */
const shields = compose([[.9, j => { const k = j % 3, s = 1 - k * .22; const g = shieldG(); const p = g(); return [p[0] * s, p[1] * s, p[2] + k * .2, k === 2 ? 4 : 0]; }], [.1, halo()]]);
let _sh = null;
function shieldG() { return _sh ??= glyph(g => { g.lineWidth = 12; g.beginPath(); g.moveTo(S / 2, S * .06); g.lineTo(S * .86, S * .2); g.quadraticCurveTo(S * .86, S * .74, S / 2, S * .94); g.quadraticCurveTo(S * .14, S * .74, S * .14, S * .2); g.closePath(); g.stroke(); }, { scale: 3.4, depth: .04, edge: 1 }); }

/* 13 · polish: a z-index ladder of framed panels */
const ladder = compose([[.9, () => { const k = (rnd() * 5) | 0; return P.box([-.6 + k * .3, -1.0 + k * .5, -k * .3], [2.2, .9, .02])(); }], [.1, halo()]]);

/* 14 · design system: the corner-bracket frame */
const frame = compose([
  [.6, glyph(g => { g.lineWidth = 18; const c = [[.08, .08, 1, 1], [.92, .08, -1, 1], [.08, .92, 1, -1], [.92, .92, -1, -1]]; c.forEach(([x, y, dx, dy]) => { g.beginPath(); g.moveTo(S * x, S * (y + dy * .2)); g.lineTo(S * x, S * y); g.lineTo(S * (x + dx * .2), S * y); g.stroke(); }); g.lineWidth = 4; g.strokeRect(S * .14, S * .14, S * .72, S * .72); }, { scale: 3.6, depth: .1, edge: .8 })],
  [.4, glyph(g => { g.font = SANS(600, S * .3); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DR', S / 2, S * .54); }, { scale: 2.2, depth: .16, edge: .7, mode: 3 })],
]);

/* 15 · learned: an empty throne */
const throne = compose([
  [.85, glyph(g => { g.lineWidth = 16; g.beginPath(); g.moveTo(S * .3, S * .94); g.lineTo(S * .3, S * .2); g.lineTo(S * .38, S * .08); g.lineTo(S * .5, S * .16); g.lineTo(S * .62, S * .08); g.lineTo(S * .7, S * .2); g.lineTo(S * .7, S * .94); g.stroke(); g.beginPath(); g.moveTo(S * .2, S * .6); g.lineTo(S * .8, S * .6); g.moveTo(S * .2, S * .6); g.lineTo(S * .2, S * .94); g.moveTo(S * .8, S * .6); g.lineTo(S * .8, S * .94); g.stroke(); }, { scale: 3.2, depth: .24, edge: .75, mode: 3 })],
  [.15, halo()],
]);

const forms = [
  home[FORM_INDEX.demon], castle, board, swords, loop,
  peaks, sigils, eye,
  table, stages, layers, voices, shields, ladder, frame, throne,
  home[FORM_INDEX.rag],
];
const cams = [
  [3.70, .12, 6.8, 1.85, .25],   // hero — the homepage Demon Rising angle
  [4.10, .08, 7.8, 0, .2],       // trailer
  [4.60, .2, 7.6, 1.8, .45],     // leaderboard
  [5.10, .06, 7.4, 1.8, .4],     // core systems
  [5.60, .06, 7.2, 1.7, .45],    // thesis loop
  [.10, .06, 7.6, .2, .8], [.45, .06, 7.6, .2, .8], [.8, .06, 7.6, .2, .8], // devlogs
  [1.30, .4, 7.6, 1.8, .4],      // council
  [1.80, .12, 7.6, 1.6, .45],    // first hero
  [2.30, .06, 7.6, 1.7, .55],    // offline-first
  [2.80, .06, 7.4, 1.7, .45],    // voice pipeline
  [3.30, .06, 7.2, 1.8, .45],    // defense
  [3.80, .2, 7.6, 1.6, .45],     // polish
  [4.30, .06, 7.4, 1.8, .45],    // design system
  [4.80, .1, 7.4, 1.7, .45],     // learned
  [4.30 + TAU, .24, 6.6, 1.85, .25], // next → Director
];
const EMBER = ['#FF7A5C', '#FFD27A'];
const pals = [
  EMBER, ['#FF6A55', '#E9B949'], ['#E9B949', '#FF7A5C'], ['#FF7A5C', '#FFFFFF'], ['#FF7A5C', '#E9B949'],
  ['#FF8C70', '#E9B949'], ['#D23B52', '#E9B949'], ['#FF7A5C', '#FFD27A'],
  ['#E9B949', '#FF7A5C'], ['#FF9A80', '#FFFFFF'], ['#FF7A5C', '#E9B949'], ['#FF6A55', '#FFD27A'], ['#E9B949', '#FF7A5C'], ['#B04AD6', '#E9B949'], ['#E9B949', '#D23B52'], EMBER,
  ['#7FE3FF', '#D4B86A'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };

pals[pals.length - 1] = ['#9CF5C8', '#CFE3FF']; // next case
runCase({ forms, cams, pals, camFor });
