/* Visual RAG Memory Map — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, bubble, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const S = 384;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', monospace`;
const halo = (r = 2.6, m = 1) => () => [...onSphere(r + rnd() * .7), m];

/* a semantic map: k clusters, a query point, lines to the top hits */
const CL = [[-1.9, .9, 0], [-.4, 1.5, -.2], [1.6, .9, .1], [-1.2, -1.0, .2], [1.1, -1.1, -.1]];
const semMap = (flat = 1, lit = 2) => compose([
  [.62, () => { const k = (rnd() * CL.length) | 0, p = add(inBall(.62), CL[k]); p[2] *= flat; return [...p, k === lit ? 4 : 0]; }],
  [.12, () => { const k = (rnd() * CL.length) | 0; const p = P.ring(CL[k], .75, .012, 0)(); p[2] *= flat; return p; }],
  [.18, () => { const q = [.2, -.1, .6], t = CL[lit], e = add(t, [gauss() * .4, gauss() * .4, 0]); return [...jit(along(q, e, rnd()), .01), 1]; }],
  [.08, () => [...add(onSphere(.12), [.2, -.1, .6]), 4]],
]);

/* 1 · demo */
const demo = semMap(.35, 2);

/* 2 · problem: three opaque boxes */
const problem = compose([
  [.6, () => { const k = (rnd() * 3) | 0; return P.box([-1.9 + k * 1.9, 0, 0], [1.2, 1.2, 1.2], 0)(); }],
  [.4, () => { const k = (rnd() * 3) | 0; return [...add(inBall(.4), [-1.9 + k * 1.9, 0, 0]), 3]; }],
]);

/* 3–7 · five iterations */
const chat = (extra = []) => compose([
  [.5, glyph(g => { g.lineWidth = 14; bubble(g, S * .1, S * .16, S * .62, S * .26, S * .08, S * .06); g.stroke(); bubble(g, S * .3, S * .56, S * .6, S * .22, S * .08, S * .06); g.stroke(); }, { scale: 3.4, depth: .12, edge: .75 })],
  [.1, halo(2.8)],
  ...extra,
]);
const it1 = chat();
const it2 = chat([[.35, glyph(g => { g.lineWidth = 14; g.beginPath(); g.moveTo(S * .25, S * .1); g.lineTo(S * .6, S * .1); g.lineTo(S * .75, S * .25); g.lineTo(S * .75, S * .9); g.lineTo(S * .25, S * .9); g.closePath(); g.stroke(); [.4, .52, .64, .76].forEach(y => { g.beginPath(); g.moveTo(S * .34, S * y); g.lineTo(S * .66, S * y); g.stroke(); }); }, { scale: 1.6, depth: .1, edge: .8, cx: 2.2, cy: .2, mode: 3 })]]);
const deck = (pulse = -1) => () => { const k = (rnd() * 6) | 0, a = (k - 2.5) * .16; const u = (rnd() - .5) * .9, v = (rnd() - .5) * 1.3;
  const edge = rnd() < .75; let x = u, y = v; if (edge) { if (rnd() < .5) x = rnd() < .5 ? -.45 : .45; else y = rnd() < .5 ? -.65 : .65; }
  return [Math.cos(a) * x - Math.sin(a) * y + (k - 2.5) * .55, Math.sin(a) * x + Math.cos(a) * y - Math.abs(k - 2.5) * .1, k * .05, k === pulse ? 4 : 0]; };
const it3 = compose([[.85, deck()], [.15, halo(2.8)]]);
const it4 = compose([[.55, deck(2)], [.15, () => P.ring([-.28, 0, .1], .95, .03, 4)()], [.3, () => [...add(inBall(.5), [2.4, -1.3, 0]), 3]]]);
const it5 = chat([[.3, () => { const k = (rnd() * 3) | 0; return P.box([-.4 + k * .65, -1.5, 0], [.5, .16, .05], 4)(); }]]);

/* 8 · framework: five moves on a path */
const framework = compose([
  [.55, () => { const k = (rnd() * 5) | 0; return P.ring([-2.4 + k * 1.2, Math.sin(k) * .25, 0], .32, .02, k === 4 ? 4 : 0)(); }],
  [.3, () => { const t = rnd(); const x = lerp(-2.4, 2.4, t); return [...jit([x, Math.sin((x + 2.4) / 1.2) * .25, 0], .015), 1]; }],
  [.15, halo(3)],
]);
/* 9 · memory cards: six typed cards */
const cards = compose([
  [.8, () => { const k = (rnd() * 6) | 0, c = k % 3, r = (k / 3) | 0; return P.box([-1.4 + c * 1.4, .6 - r * 1.3, 0], [1.15, 1.0, .08], k === 4 ? 4 : 0)(); }],
  [.2, () => [...add(inBall(1), [0, 0, 0]).map((v, i) => v * [2.4, 1.6, .4][i]), 3]],
]);
/* 10 · firing pulse */
const pulse = compose([
  [.3, () => P.box([0, 0, 0], [1.3, 1.6, .1], 4)()],
  [.55, () => { const k = (rnd() * 3) | 0; return P.ring([0, 0, 0], 1.25 + k * .45, .02 + k * .01, 4)(); }],
  [.15, halo(3)],
]);
/* 11 · the 2D map (flat) */
const map2d = semMap(.05, 1);
/* 12 · local-first: one file */
const local = compose([
  [.55, glyph(g => { g.lineWidth = 14; g.beginPath(); g.moveTo(S * .12, S * .2); g.lineTo(S * .4, S * .2); g.lineTo(S * .48, S * .3); g.lineTo(S * .88, S * .3); g.lineTo(S * .88, S * .82); g.lineTo(S * .12, S * .82); g.closePath(); g.stroke(); }, { scale: 3.2, depth: .3, edge: .8, cy: .2 })],
  [.3, glyph(g => { g.font = MONO(500, S * .085); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('config.json · 2.4 MB', S / 2, S / 2); }, { scale: 3.6, depth: .04, edge: .5, cy: -1.6, mode: 3 })],
  [.15, () => [...add(inBall(.5), [0, .15, 0]), 4]],
]);
/* 13 · tradeoffs: chosen (ordered) vs ruled out (scattered) */
const tradeoffs = compose([
  [.45, () => { const k = (rnd() * 4) | 0; return [...jit([-1.6, 1.2 - k * .8, 0], .06), 4]; }],
  [.2, () => { const k = (rnd() * 4) | 0; return P.line([-1.3, 1.2 - k * .8, 0], [1.2, 1.2 - k * .8, 0], .012, 0)(); }],
  [.35, () => { const k = (rnd() * 4) | 0; return [...add(inBall(.32), [1.7, 1.2 - k * .8, 0]), 3]; }],
]);
/* 14 · learned: a lit cluster held in a ring */
const learned = compose([
  [.45, () => [...add(inBall(.7), [0, 0, 0]), 4]],
  [.35, () => P.ring([0, 0, 0], 1.6, .03, 2, 'y')()],
  [.2, halo(2.9)],
]);

const forms = [
  home[FORM_INDEX.rag], demo, problem,
  it1, it2, it3, it4, it5,
  framework, cards, pulse, map2d, local, tradeoffs, learned,
  home[FORM_INDEX.linger],
];
const cams = [
  [4.90, .05, 7.2, 1.85, .25],   // hero — the homepage RAG angle
  [5.25, .2, 8.0, 0, .2],        // demo
  [5.70, .12, 7.6, 1.8, .45],    // problem
  [6.05, .06, 7.6, .2, .8], [6.30, .08, 7.6, .2, .8], [6.55, .06, 7.6, .2, .8], [6.80, .08, 7.6, .2, .8], [7.05, .06, 7.6, .2, .8], // iterations
  [7.55, .14, 7.6, 1.6, .45],    // framework
  [8.00, .1, 7.4, 1.8, .4],      // cards
  [8.45, .08, 7.4, 1.8, .4],     // pulse
  [8.90, .4, 7.6, 1.7, .4],      // map — look down onto the plane
  [9.35, .1, 7.4, 1.8, .45],     // local
  [9.80, .08, 7.6, 1.7, .45],    // tradeoffs
  [10.25, .3, 7.4, 1.7, .4],     // learned
  [5.50 + TAU, .10, 7.0, 1.85, .25], // next → Translator
];
const MINT = ['#9CF5C8', '#CFE3FF'], AMB = ['#9CF5C8', '#FFC772'];
const pals = [
  MINT, AMB, ['#CFE3FF', '#9CF5C8'],
  MINT, ['#9CF5C8', '#FFFFFF'], ['#CFE3FF', '#9CF5C8'], AMB, ['#9CF5C8', '#FFC772'],
  MINT, ['#CFE3FF', '#9CF5C8'], ['#FFC772', '#9CF5C8'], AMB, ['#9CF5C8', '#FFFFFF'], ['#CFE3FF', '#9CF5C8'], AMB,
  ['#D4B86A', '#FFFFFF'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };

pals[pals.length - 1] = ['#FFB5C8', '#FFE3C4']; // next case
runCase({ forms, cams, pals, camFor });

/* embedded live demo: click to interact, so the page scroll is never trapped */
document.querySelectorAll('.embed').forEach(el => {
  el.querySelector('.embed__shield')?.addEventListener('click', () => el.classList.add('is-live'));
  el.addEventListener('mouseleave', () => el.classList.remove('is-live'));
});
