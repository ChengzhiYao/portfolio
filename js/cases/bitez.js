/* Bitez — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, bubble, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const S = 384;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', monospace`;
const halo = (r = 2.5, m = 1) => () => [...onSphere(r + rnd() * .7), m];

/* 1 · fifty options → one */
const fiftyToOne = compose([
  [.55, () => { const k = (rnd() * 49) | 0, c = k % 7, r = (k / 7) | 0; return [...add(inBall(.05), [-1.95 + c * .65, 1.5 - r * .5, 0]), 0]; }],
  [.3, () => [...add(onSphere(.32), [0, -2.1, .6]), 4]],
  [.15, () => { const k = (rnd() * 49) | 0, c = k % 7, r = (k / 7) | 0; return [...jit(along([-1.95 + c * .65, 1.5 - r * .5, 0], [0, -2.1, .6], rnd()), .01), 1]; }],
]);

/* 2 · PARSE: messy words → typed fields */
const parse = compose([
  [.4, glyph(g => { g.font = SANS(400, S * .1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('“curry-something hearty”', S / 2, S / 2); }, { scale: 3.8, depth: .05, edge: .5, cy: 1.3, mode: 3 })],
  [.45, glyph(g => { g.font = MONO(500, S * .068); g.textAlign = 'left'; g.textBaseline = 'middle'; ['{', '  dish: "curry",', '  cuisine: "Indian",', '  isHearty: true', '}'].forEach((l, i) => g.fillText(l, S * .1, S * (.26 + i * .12))); }, { scale: 3.4, depth: .06, edge: .5, cy: -.55 })],
  [.15, () => { const t = rnd(); return [...jit([0, lerp(.95, .35, t), 0], .04), 1]; }],
]);

/* 3 · DECIDE: weighted signals */
const decide = compose([
  [.8, () => { const k = (rnd() * 6) | 0, w = [2.2, 1.6, 1.3, 1.05, .8, .55][k]; return P.box([-1.6 + w / 2, 1.1 - k * .45, 0], [w, .2, .2])(); }],
  [.2, () => [...add(inBall(.12), [1.6, -1.4, 0]), 4]],
]);

/* 4 · NARRATE: one warm sentence */
const narrate = compose([
  [.45, glyph(g => { g.lineWidth = 14; bubble(g, S * .06, S * .28, S * .88, S * .4, S * .14, S * .1); g.stroke(); g.font = SANS(500, S * .075); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Out of everything nearby,', S / 2, S * .42); g.fillText('this is the one. Trust me.', S / 2, S * .54); }, { scale: 3.8, depth: .14, edge: .65, cy: .5, mode: 3 })],
  [.35, glyph(g => { g.lineWidth = 10; [0, 1, 2].forEach(i => { roundRect(g, S * .12, S * (.2 + i * .22), S * .76, S * .14, S * .05); g.stroke(); }); }, { scale: 2.4, depth: .06, edge: .8, cy: -1.25 })],
  [.2, halo(2.8)],
]);

/* 5 · learning loop: on-device, private */
const device = compose([
  [.55, glyph(g => { g.lineWidth = 16; roundRect(g, S * .3, S * .06, S * .4, S * .88, S * .08); g.stroke(); g.lineWidth = 12; g.beginPath(); g.arc(S / 2, S * .43, S * .07, Math.PI, 0); g.stroke(); roundRect(g, S * .4, S * .43, S * .2, S * .15, S * .02); g.fill(); }, { scale: 3.0, depth: .16, edge: .7, mode: 3 })],
  [.45, () => { const a = rnd() * TAU, r = 1.0 + rnd() * .25; return [Math.cos(a) * r * .55, Math.sin(a) * r * 1.1, Math.sin(a * 2) * .3, 2]; }],
]);

/* 6 · two modes: fork & knife | cup */
const modes = compose([
  [.45, glyph(g => { g.lineWidth = 16; g.beginPath(); [-.06, 0, .06].forEach(o => { g.moveTo(S * (.3 + o), S * .14); g.lineTo(S * (.3 + o), S * .36); }); g.moveTo(S * .24, S * .36); g.lineTo(S * .36, S * .36); g.moveTo(S * .3, S * .36); g.lineTo(S * .3, S * .86); g.stroke();
    g.beginPath(); g.moveTo(S * .66, S * .86); g.lineTo(S * .66, S * .14); g.quadraticCurveTo(S * .8, S * .3, S * .67, S * .5); g.stroke(); }, { scale: 2.0, depth: .14, edge: .75, cx: -1.4 })],
  [.4, glyph(g => { g.lineWidth = 16; g.beginPath(); g.moveTo(S * .2, S * .38); g.lineTo(S * .26, S * .82); g.lineTo(S * .66, S * .82); g.lineTo(S * .72, S * .38); g.closePath(); g.stroke(); g.beginPath(); g.arc(S * .78, S * .55, S * .1, -Math.PI / 2, Math.PI / 2); g.stroke();
    [.36, .46, .56].forEach(x => { g.beginPath(); g.moveTo(S * x, S * .3); g.quadraticCurveTo(S * (x + .04), S * .22, S * x, S * .14); g.stroke(); }); }, { scale: 2.0, depth: .14, edge: .75, cx: 1.4, mode: 3 })],
  [.15, () => [0, lerp(-1.2, 1.2, rnd()), gauss() * .02, 1]],
]);

/* 7 · transparency: $$ below $$$$ */
const honesty = compose([
  [.6, glyph(g => { g.font = SANS(500, S * .2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$$  <  $$$$', S / 2, S * .52); }, { scale: 3.8, depth: .16, edge: .7, cy: .2 })],
  [.25, glyph(g => { g.font = MONO(500, S * .07); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STILL YOUR BEST MATCH', S / 2, S / 2); }, { scale: 3.6, depth: .04, edge: .5, cy: -.9, mode: 3 })],
  [.15, halo(2.8)],
]);

/* 8 · caching: eight LRU pools */
const pools = compose([
  [.8, () => { const k = (rnd() * 8) | 0, c = k % 4, r = (k / 4) | 0; return P.ring([-1.5 + c, .55 - r * 1.1, 0], .36, .015, k === 2 ? 2 : 0, 'z')(); }],
  [.2, () => [...add(inBall(.1), [-.5, .55, 0]), 4]],
]);

/* 9 · 26 builds */
const builds = compose([
  [.35, () => [lerp(-2.6, 2.6, rnd()), gauss() * .015, gauss() * .015, 1]],
  [.65, () => { const k = (rnd() * 26) | 0, x = -2.6 + k * .208, h = .15 + ((k * 37) % 11) / 11 * .9; return [...add(inBall(.05), [x, (k % 2 ? 1 : -1) * h, 0]), k % 5 === 0 ? 4 : 0]; }],
]);

/* 10 · before / after: two phones */
const twoPhones = compose([
  [.5, glyph(g => { g.lineWidth = 14; roundRect(g, S * .3, S * .05, S * .4, S * .9, S * .08); g.stroke(); [.25, .4, .55].forEach(y => { roundRect(g, S * .36, S * y, S * .28, S * .1, S * .02); g.stroke(); }); }, { scale: 2.6, depth: .1, edge: .8, cx: -1.0 })],
  [.5, glyph(g => { g.lineWidth = 14; roundRect(g, S * .3, S * .05, S * .4, S * .9, S * .08); g.stroke(); roundRect(g, S * .36, S * .24, S * .28, S * .2, S * .03); g.fill(); roundRect(g, S * .36, S * .5, S * .28, S * .06, S * .02); g.stroke(); }, { scale: 2.6, depth: .1, edge: .7, cx: 1.0, mode: 3 })],
]);

/* 11 · adaptive: a steering wheel */
const wheel = compose([
  [.55, () => P.ring([0, 0, 0], 1.45, .05)()],
  [.25, () => { const k = (rnd() * 3) | 0, a = [Math.PI / 2, Math.PI * 7 / 6, -Math.PI / 6][k]; return [...jit(along([0, 0, 0], [Math.cos(a) * 1.45, -Math.sin(a) * 1.45, 0], rnd()), .04), 0]; }],
  [.12, () => [...inBall(.3), 4]],
  [.08, halo(2.6)],
]);

/* 12 · design system: swatches + Aa */
const system = compose([
  [.45, () => { const k = (rnd() * 12) | 0, c = k % 4, r = (k / 4) | 0; return P.box([-1.5 + c * .5, .9 - r * .5, 0], [.36, .36, .06])(); }],
  [.45, glyph(g => { g.font = SANS(400, S * .5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Aa', S / 2, S * .54); }, { scale: 1.8, depth: .16, edge: .7, cx: 1.3, cy: .4, mode: 3 })],
  [.1, halo(2.8)],
]);

/* 13 · hard calls: a cut wire */
const cut = compose([
  [.45, () => { const t = rnd(), left = t < .5; const x = left ? lerp(-2.4, -.25, t * 2) : lerp(.25, 2.4, (t - .5) * 2); return [...jit([x, Math.sin(x * 1.3) * .25, 0], .03), left ? 0 : 1]; }],
  [.2, () => { const s = rnd() < .5 ? -1 : 1; return [...add(inBall(.1), [s * .25, Math.sin(s * .25 * 1.3) * .25, 0]), 4]; }],
  [.35, glyph(g => { g.lineWidth = 16; g.beginPath(); g.arc(S * .35, S * .7, S * .1, 0, TAU); g.stroke(); g.beginPath(); g.arc(S * .65, S * .7, S * .1, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(S * .4, S * .62); g.lineTo(S * .62, S * .16); g.moveTo(S * .6, S * .62); g.lineTo(S * .38, S * .16); g.stroke(); }, { scale: 1.6, depth: .12, edge: .75, cy: 1.15, mode: 3 })],
]);

/* 14 · learned: one pick, held */
const onePick = compose([
  [.5, () => [...add(onSphere(.5), [0, .3, 0]), 4]],
  [.5, () => { const a = rnd() * TAU, r = 1.6 + gauss() * .3; return [Math.cos(a) * r, -1.1 + gauss() * .02, Math.sin(a) * r, 2]; }],
]);

const forms = [
  home[FORM_INDEX.bitez], fiftyToOne,
  parse, decide, narrate,
  device, modes, honesty, pools, builds, twoPhones, wheel, system, cut, onePick,
  home[FORM_INDEX.director],
];
const cams = [
  [3.10, .16, 6.4, 1.85, .25],   // hero — the homepage's Bitez angle
  [3.55, .08, 7.6, 1.8, .2],     // core need
  [.20, .06, 7.6, .15, .75], [.55, .1, 7.6, .15, .75], [.9, .06, 7.6, .15, .75], // model reads / code decides / model narrates
  [1.40, .08, 7.2, 1.9, .3],     // learning loop
  [1.90, .06, 7.4, 1.8, .4],     // two modes
  [2.40, .08, 7.6, 1.6, .5],     // transparency
  [2.90, .10, 7.4, 1.8, .45],    // cache
  [3.40, .06, 7.6, 0, .9],       // builds
  [3.90, .08, 7.4, 1.8, .4],     // before/after
  [4.40, .12, 7.2, 1.8, .35],    // adaptive
  [4.90, .08, 7.4, 1.8, .4],     // design system
  [5.40, .1, 7.4, 1.6, .5],      // hard calls
  [5.90, .3, 7.4, 1.7, .4],      // learned
  [3.70 + TAU, .12, 6.8, 1.85, .25], // next → Demon Rising
];
const AMB = ['#FFC772', '#FFFFFF'];
const pals = [
  AMB, ['#FFC772', '#FF3B30'],
  ['#FFD5A8', '#B9A4FF'], ['#FFC772', '#34C759'], ['#FFD5A8', '#FFFFFF'],
  ['#B9A4FF', '#FFC772'], ['#FFC772', '#FFD5A8'], ['#FFC772', '#FF3B30'], ['#FFD5A8', '#34C759'], ['#FFC772', '#FFFFFF'],
  ['#FFD5A8', '#FFC772'], ['#FF9500', '#FFFFFF'], ['#FF3B30', '#FFD5A8'], ['#FFC772', '#FF3B30'], AMB,
  ['#FF7A5C', '#FFD27A'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };

pals[pals.length - 1] = ['#7FE3FF', '#D4B86A']; // next case
runCase({ forms, cams, pals, camFor });
