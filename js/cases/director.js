/* Director — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const S = 384;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', monospace`;
const halo = (r = 2.6, m = 1) => () => [...onSphere(r + rnd() * .7), m];

/* a Director → four-agent DAG; `lit` = which edges are routed */
const D = [0, 1.25, 0], A = [[-2.1, -1.0, 0], [-.7, -1.0, 0], [.7, -1.0, 0], [2.1, -1.0, 0]];
const dag = (lit = [1, 1, 1, 1], extra = []) => compose([
  [.18, () => P.box(D, [1.3, .45, .3], 4)()],
  [.34, () => { const k = (rnd() * 4) | 0; return P.box(A[k], [1.05, .4, .26], lit[k] ? 4 : 0)(); }],
  [.4, () => { const k = (rnd() * 4) | 0, t = rnd(); const a = [D[0], D[1] - .22, 0], b = [A[k][0], A[k][1] + .2, 0];
    const p = along(a, b, t); p[1] += Math.sin(t * Math.PI) * .0; return [...jit(p, lit[k] ? .018 : .006), lit[k] ? 1 : 0]; }],
  [.08, halo(3.0)],
  ...extra,
]);

/* 1 · demo: the graph, all edges live */
const graph = dag([1, 1, 1, 1]);

/* 2 · problem: three signals scattered around a question */
const problem = compose([
  [.4, glyph(g => { g.font = SANS(400, S * .7); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', S / 2, S * .55); }, { scale: 2.6, depth: .2, edge: .7, mode: 3 })],
  [.6, () => { const k = (rnd() * 3) | 0, c = [[-2.2, .9, -.3], [2.1, .6, .2], [.2, -1.9, .4]][k]; return [...add(inBall(.45), c), [1, 3, 4][k]]; }],
]);

/* 3 · architecture: math below (grid), language above (cloud) */
const layers = compose([
  [.5, () => { const x = ((rnd() * 9) | 0) - 4, z = ((rnd() * 5) | 0) - 2; return P.box([x * .55, -1.1, z * .55], [.36, .12, .36])(); }],
  [.35, () => { const p = inBall(1.0); return [p[0] * 2.2, 1.0 + p[1] * .45, p[2] * 1.1, 3]; }],
  [.15, () => { const x = lerp(-2, 2, rnd()); return [...jit([x, lerp(-1, .6, rnd()), 0], .02), 1]; }],
]);

/* 4–9 · six surfaces */
const empty = compose([
  [.55, glyph(g => { g.lineWidth = 12; g.setLineDash([22, 16]); roundRect(g, S * .08, S * .14, S * .84, S * .72, S * .06); g.stroke(); g.setLineDash([]);
    g.lineWidth = 18; g.beginPath(); g.moveTo(S / 2, S * .66); g.lineTo(S / 2, S * .32); g.moveTo(S * .38, S * .44); g.lineTo(S / 2, S * .32); g.lineTo(S * .62, S * .44); g.stroke(); }, { scale: 3.6, depth: .12, edge: .75 })],
  [.3, glyph(g => { g.font = MONO(500, S * .07); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UPLOAD YOUR CSVs', S / 2, S / 2); }, { scale: 3.2, depth: .04, edge: .5, cy: -1.6, mode: 3 })],
  [.15, halo(3)],
]);
const streaming = compose([
  [.55, () => { const k = (rnd() * 4) | 0; return [...add(onSphere(.28 + k * .02), [-1.8 + k * 1.2, 0, 0]), k < 2 ? 0 : 4]; }],
  [.3, () => { const t = rnd(); return [...jit([lerp(-1.8, 1.8, t), Math.sin(t * TAU * 2) * .06, 0], .02), 1]; }],
  [.15, () => { const k = (rnd() * 4) | 0, a = rnd() * TAU, r = .55 + rnd() * .1; return [-1.8 + k * 1.2 + Math.cos(a) * r, Math.sin(a) * r, 0, k >= 2 ? 4 : 0]; }],
]);
const routing = dag([1, 0, 1, 0], [[.1, () => [...add(inBall(.18), D), 4]]]);
const citation = compose([
  [.6, () => { const r = (rnd() * 7) | 0, c = (rnd() * 4) | 0; return P.box([-1.5 + c * 1.0, 1.2 - r * .4, 0], [.9, .3, .05], r === 2 ? 4 : 0)(); }],
  [.3, () => P.ring([1.5, -1.3, .4], .55, .03, 0)()],
  [.1, () => P.line([1.9, -1.7, .4], [2.5, -2.3, .4], .03)()],
]);
const trace = compose([
  [.3, () => P.box([-1.9, 0, 0], [1.1, .5, .3], 0)()],
  [.25, () => P.ring([0, 0, 0], .55, .025, 4)()],
  [.3, () => P.box([1.9, 0, 0], [1.1, .5, .3], 0)()],
  [.15, () => { const s = rnd() < .5; return P.line(s ? [-1.3, 0, 0] : [.6, 0, 0], s ? [-.6, 0, 0] : [1.3, 0, 0], .015, 1)(); }],
]);
const bars = (h, k0 = 2) => compose([
  [.85, () => { const k = (rnd() * h.length) | 0, w = .6, x = (k - (h.length - 1) / 2) * 1.1; return P.box([x, -1.4 + h[k] / 2, 0], [w, h[k], w], k === k0 ? 4 : 0)(); }],
  [.15, () => P.line([-2.2, -1.42, 0], [2.2, -1.42, 0], .01)()],
]);
const evalForm = bars([2.67, 2.82, 2.88], 1);

/* 10 · decisions: three pillars */
const decisions = compose([
  [.8, () => { const k = (rnd() * 3) | 0; return P.box([-1.6 + k * 1.6, 0, 0], [.7, 2.6, .7], k === 2 ? 4 : 0)(); }],
  [.2, () => [lerp(-2.4, 2.4, rnd()), 1.4 + gauss() * .02, gauss() * .3, 1]],
]);

/* 11–14 · iterations */
const it1 = compose([ // empty → asks for your data
  [.6, glyph(g => { g.lineWidth = 12; roundRect(g, S * .1, S * .16, S * .8, S * .68, S * .05); g.stroke(); g.font = MONO(500, S * .09); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DATASET · —', S / 2, S / 2); }, { scale: 3.6, depth: .1, edge: .7 })],
  [.4, () => [...add(inBall(.9), [0, 0, 0]).map((v, i) => v * [2.2, 1.4, .6][i]), 3]],
]);
const it3 = compose([ // test & save: gear + check
  [.5, glyph(g => { g.lineWidth = 16; g.beginPath(); g.arc(S / 2, S / 2, S * .2, 0, TAU); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(S / 2 + Math.cos(a) * S * .22, S / 2 + Math.sin(a) * S * .22); g.lineTo(S / 2 + Math.cos(a) * S * .32, S / 2 + Math.sin(a) * S * .32); g.stroke(); } }, { scale: 2.6, depth: .2, edge: .75, cx: -1.2, mode: 2 })],
  [.4, glyph(g => { g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(S * .2, S * .52); g.lineTo(S * .42, S * .74); g.lineTo(S * .82, S * .28); g.stroke(); }, { scale: 2.0, depth: .16, edge: .8, cx: 1.4, mode: 4 })],
  [.1, halo(2.8)],
]);
const it5 = compose([ // a zip → mapped columns
  [.35, () => P.box([-1.8, 0, 0], [1.0, 1.3, .5], 0)()],
  [.15, () => P.line([-1.8, .65, .25], [-1.8, -.65, .25], .02, 1)()],
  [.2, () => { const t = rnd(); return [...jit([lerp(-1.2, .9, t), (rnd() - .5) * lerp(1.2, .3, t), 0], .02), 1]; }],
  [.3, () => { const r = (rnd() * 5) | 0; return P.box([1.8, .8 - r * .4, 0], [1.2, .26, .05], r === 1 ? 4 : 0)(); }],
]);
const it6 = compose([ // encoding: São Paulo, München
  [.55, glyph(g => { g.font = SANS(500, S * .13); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('São Paulo', S / 2, S * .38); g.fillText('München', S / 2, S * .6); }, { scale: 3.8, depth: .12, edge: .65, cy: .35, mode: 3 })],
  [.3, glyph(g => { g.font = MONO(500, S * .08); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('utf-8-sig → utf-8 → latin-1', S / 2, S / 2); }, { scale: 4.0, depth: .04, edge: .5, cy: -1.5 })],
  [.15, halo(3)],
]);
/* 15 · four more: a divider between two panels */
const divider = compose([
  [.4, () => P.box([0, .85, 0], [3.6, 1.3, .2], 0)()],
  [.4, () => P.box([0, -.95, 0], [3.6, 1.0, .2], 0)()],
  [.2, () => [...jit([lerp(-.4, .4, rnd()), -.05, 0], .03), 4]],
]);
/* 16 · eval: F1 vs latency, three points on a curve */
const curve = compose([
  [.35, () => { const t = rnd(); return [...jit([lerp(-2.2, 2.2, t), lerp(-1.1, 1.2, Math.pow(t, .35)), 0], .02), 1]; }],
  [.45, () => { const k = (rnd() * 3) | 0, x = [-2.0, -.3, 2.1][k], t = (x + 2.2) / 4.4; return [...add(onSphere(.22 + k * .02), [x, lerp(-1.1, 1.2, Math.pow(t, .35)), 0]), k === 1 ? 4 : 0]; }],
  [.2, () => rnd() < .5 ? P.line([-2.4, -1.5, 0], [2.4, -1.5, 0], .01)() : P.line([-2.4, -1.5, 0], [-2.4, 1.6, 0], .01)()],
]);
/* 17 · reflections: what-if branches */
const branches = compose([
  [.3, () => P.line([-2.4, 0, 0], [-.4, 0, 0], .02)()],
  [.55, () => { const k = (rnd() * 3) | 0, e = [1.9, .3 + (k - 1) * 1.1, 0]; const t = rnd(), p = along([-.4, 0, 0], e, t); p[1] = lerp(0, e[1], t * t * (3 - 2 * t)); return [...jit(p, .02), k === 1 ? 1 : 0]; }],
  [.15, () => { const k = (rnd() * 3) | 0; return [...add(inBall(.15), [2.1, (k - 1) * 1.1, 0]), 4]; }],
]);
/* 18 · learned: a lens that makes the room legible */
const lens = compose([
  [.4, () => P.ring([0, 0, 0], 1.25, .03, 2, 'z')()],
  [.4, () => { const p = inBall(1.15); return [p[0], p[1], p[2] * .3, 3]; }],
  [.2, halo(2.8)],
]);

const forms = [
  home[FORM_INDEX.director], graph, problem, layers,
  empty, streaming, routing, citation, trace, evalForm,
  decisions, it1, it3, it5, it6, divider,
  curve, branches, lens,
  home[FORM_INDEX.translator],
];
const cams = [
  [4.30, .24, 7.0, 1.85, .25],   // hero — the homepage Director angle
  [4.60, .1, 8.2, 0, .2],        // demo
  [5.00, .14, 7.6, 1.8, .45],    // problem
  [5.40, .32, 7.8, 1.7, .45],    // two layers
  [5.70, .06, 7.6, .2, .8], [5.95, .08, 7.6, .2, .8], [6.20, .06, 7.6, .2, .8], [6.45, .1, 7.6, .2, .8], [6.70, .06, 7.6, .2, .8], [6.95, .1, 7.6, .2, .8], // six surfaces
  [7.40, .18, 7.4, 1.8, .4],     // decisions
  [7.70, .06, 7.6, .1, .8], [7.95, .08, 7.6, .1, .8], [8.20, .06, 7.6, .1, .8], [8.45, .08, 7.6, .1, .8], // iterations
  [8.90, .12, 7.4, 1.8, .45],    // four more
  [9.40, .08, 7.6, 1.8, .45],    // eval
  [9.90, .1, 7.4, 1.7, .45],     // reflections
  [10.40, .3, 7.4, 1.7, .4],     // learned
  [4.90 + TAU, .05, 6.8, 1.85, .25], // next → Visual RAG
];
const CY = ['#7FE3FF', '#D4B86A'];
const pals = [
  CY, ['#7FE3FF', '#FFFFFF'], ['#A9EEFF', '#D4B86A'], ['#7FE3FF', '#D4B86A'],
  ['#A9EEFF', '#FFFFFF'], ['#7FE3FF', '#57E08F'], ['#7FE3FF', '#D4B86A'], ['#A9EEFF', '#D4B86A'], ['#7FE3FF', '#B9A4FF'], ['#D4B86A', '#7FE3FF'],
  ['#7FE3FF', '#D4B86A'], ['#A9EEFF', '#FFFFFF'], ['#7FE3FF', '#57E08F'], ['#A9EEFF', '#D4B86A'], ['#7FE3FF', '#FF7C8A'], ['#A9EEFF', '#D4B86A'],
  ['#D4B86A', '#7FE3FF'], ['#7FE3FF', '#FFFFFF'], CY,
  ['#9CF5C8', '#CFE3FF'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };

pals[pals.length - 1] = ['#D4B86A', '#FFFFFF']; // next case
runCase({ forms, cams, pals, camFor });
