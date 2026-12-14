/* Linger — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, bubble, P, compose, rotX } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const MONO = px => `500 ${px}px 'Geist Mono', 'JetBrains Mono', monospace`;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;

/* ---- the life engine pipeline: six nodes on one line ---- */
const NODE_X = k => -3.9 + k * 1.56;
const nodes = [
  // 01 clock
  g => { const S = 384; g.lineWidth = 22; g.beginPath(); g.arc(S / 2, S / 2, S * .38, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2, S * .24); g.moveTo(S / 2, S / 2); g.lineTo(S * .68, S * .58); g.stroke(); },
  // 02 their day: sun + moon
  g => { const S = 384; g.lineWidth = 20; g.beginPath(); g.arc(S * .38, S * .5, S * .16, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(S * .38 + Math.cos(a) * S * .24, S * .5 + Math.sin(a) * S * .24); g.lineTo(S * .38 + Math.cos(a) * S * .3, S * .5 + Math.sin(a) * S * .3); g.stroke(); }
    g.beginPath(); g.arc(S * .72, S * .36, S * .16, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S * .79, S * .3, S * .14, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; },
  // 03 decide: a diamond that splits
  g => { const S = 384; g.lineWidth = 20; g.beginPath(); g.moveTo(S * .5, S * .14); g.lineTo(S * .78, S * .42); g.lineTo(S * .5, S * .7); g.lineTo(S * .22, S * .42); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(S * .5, S * .7); g.lineTo(S * .26, S * .9); g.moveTo(S * .5, S * .7); g.lineTo(S * .74, S * .9); g.stroke(); },
  // 04 write: { }
  g => { const S = 384; g.font = MONO(S * .62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('{ }', S / 2, S * .52); },
  // 05 voice: waveform
  g => { const S = 384, h = [.25, .5, .8, .55, 1, .7, .4, .85, .5, .3]; h.forEach((v, i) => { const x = S * (.14 + i * .08), hh = S * .64 * v; roundRect(g, x, S / 2 - hh / 2, S * .04, hh, S * .02); g.fill(); }); },
  // 06 deliver: phone with a message
  g => { const S = 384; g.lineWidth = 18; roundRect(g, S * .3, S * .08, S * .4, S * .84, S * .07); g.stroke(); roundRect(g, S * .37, S * .3, S * .26, S * .12, S * .05); g.fill(); roundRect(g, S * .37, S * .47, S * .18, S * .1, S * .05); g.fill(); },
];
const pipeline = (() => {
  const gl = nodes.map((d, k) => glyph(d, { scale: 1.05, depth: .12, edge: .7, cx: NODE_X(k), cy: 0 }));
  return compose([
    [.84, (j) => gl[j % 6]()],
    [.16, () => { const x = lerp(NODE_X(0) + .55, NODE_X(5) - .55, rnd()); const a = rnd() * TAU, r = Math.abs(gauss()) * .03; return [x, -.72 + Math.cos(a) * r, Math.sin(a) * r, 1]; }],
  ]);
})();

/* ---- film: DNA double helix ---- */
const helix = (j, n) => {
  const f = j / n;
  if (f < .66) { const t = rnd(), a = t * TAU * 2.4 + (j % 2) * Math.PI; return [...jit([(t - .5) * 5.2, Math.cos(a) * .75, Math.sin(a) * .75], .035), 0]; }
  if (f < .9) { const k = (rnd() * 30) | 0, t = k / 29, a = t * TAU * 2.4, s = rnd() * 2 - 1; return [...jit([(t - .5) * 5.2, Math.cos(a) * .75 * s, Math.sin(a) * .75 * s], .01), 0]; }
  return [...onSphere(2.4 + rnd() * .8), 1];
};

/* ---- build log ---- */
const quiet = compose([ // "ok" … then three unanswered bubbles
  [.22, glyph(g => { const S = 384; g.lineWidth = 16; roundRect(g, S * .08, S * .1, S * .34, S * .18, S * .09); g.stroke(); g.font = SANS(500, S * .1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ok', S * .25, S * .195); }, { scale: 3.2, depth: .14, edge: .7 })],
  [.62, glyph(g => { const S = 384; g.lineWidth = 14; [[.4, .34, .5], [.46, .54, .44], [.52, .74, .38]].forEach(([x, y, w]) => { roundRect(g, S * x, S * y, S * w, S * .14, S * .07); g.stroke(); g.beginPath(); g.moveTo(S * (x + .06), S * (y + .07)); g.lineTo(S * (x + w - .08), S * (y + .07)); g.stroke(); }); }, { scale: 3.2, depth: .14, edge: .75, mode: 3 })],
  [.16, () => [...inBall(2.6), 1]],
]);
const voice = compose([
  [.62, glyph(g => { const S = 384; const n = 26; for (let i = 0; i < n; i++) { const v = .15 + .85 * Math.abs(Math.sin(i * .55) * Math.cos(i * .21)); const x = S * (.06 + i * .034), hh = S * .5 * v; roundRect(g, x, S * .56 - hh / 2, S * .016, hh, S * .008); g.fill(); } }, { scale: 3.8, depth: .08, edge: .3, mode: 1 })],
  [.28, glyph(g => { const S = 384; g.font = MONO(S * .085); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('{laughing}  {whispering}', S / 2, S * .2); }, { scale: 3.8, depth: .06, edge: .5, mode: 3 })],
  [.1, () => [...inBall(2.4), 1]],
]);
const noAddress = compose([
  [.85, glyph(g => { const S = 384; g.lineWidth = 22; g.beginPath(); g.arc(S / 2, S / 2, S * .4, 0, TAU); g.stroke();
    g.lineWidth = 16; g.beginPath(); g.moveTo(S * .3, S * .5); g.lineTo(S * .5, S * .32); g.lineTo(S * .7, S * .5); g.moveTo(S * .36, S * .46); g.lineTo(S * .36, S * .68); g.lineTo(S * .64, S * .68); g.lineTo(S * .64, S * .46); g.stroke();
    g.lineWidth = 22; g.beginPath(); g.moveTo(S * .22, S * .22); g.lineTo(S * .78, S * .78); g.stroke(); }, { scale: 3.0, depth: .2, edge: .7 })],
  [.15, () => { const R = .9 + rnd() * .1; return P.ring([0, -1.75, 0], R + (rnd() < .5 ? 0 : .5), .015, 2, 'y')(); }],
]);
const shield = compose([
  [.9, glyph(g => { const S = 384; g.lineWidth = 20; g.beginPath(); g.moveTo(S / 2, S * .06); g.lineTo(S * .84, S * .2); g.quadraticCurveTo(S * .84, S * .74, S / 2, S * .94); g.quadraticCurveTo(S * .16, S * .74, S * .16, S * .2); g.closePath(); g.stroke();
    g.font = SANS(600, S * .26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('18+', S / 2, S * .48); }, { scale: 3.0, depth: .22, edge: .72, mode: 3 })],
  [.1, () => [...onSphere(2.2 + rnd() * .4), 1]],
]);

/* ---- life engine: five nested layers ---- */
const engine = compose([
  [.16, P.ball([0, 0, 0], .42, 4)],                                         // body
  [.26, () => [...jit(onSphere(.85), .012), 0]],                            // memory
  [.2, () => { const k = (rnd() * 3) | 0; const p = P.ring([0, 0, 0], 1.25, .012, 0, 'y')(); const q = rotX([p[0], p[1], p[2]], k * 1.05); return [q[0], q[1], q[2], 2]; }], // beliefs
  [.16, () => { const p = onSphere(1.68); return rnd() < .5 ? [...p, 0] : [p[0], p[1] * .2, p[2], 0]; }],   // attention
  [.22, () => { const p = P.ring([0, 0, 0], 2.15 + gauss() * .04, .02, 2, 'y')(); return p; }], // world
]);

/* ---- findings: two constellations from scattered memories ---- */
const findings = (() => {
  const A = [[-1.9, .8], [-1.4, 1.25], [-.8, 1.0], [-.95, .35], [-1.5, .05], [-.4, .55], [-.1, 1.3]];
  const B = [[.5, -.4], [1.0, .1], [1.55, -.15], [1.9, .45], [1.3, -.8], [.75, -1.15], [2.1, -.7]];
  const star = s => () => { const c = s[(rnd() * s.length) | 0]; return [...add(inBall(.08), [c[0], c[1], 0]), 4]; };
  const edge = s => () => { const k = (rnd() * (s.length - 1)) | 0, a = s[k], b = s[k + 1]; return [...jit(along([a[0], a[1], 0], [b[0], b[1], 0], rnd()), .006), 0]; };
  return compose([[.14, star(A)], [.14, star(B)], [.16, edge(A)], [.16, edge(B)], [.4, () => [(rnd() - .5) * 6, (rnd() - .5) * 3.6, (rnd() - .5) * 2, 3]]]);
})();

/* ---- growing a personality: five identical twins, one root, five lives ---- */
const twins = (() => {
  const ends = [[.95, .35], [.2, -.55], [-.85, .2], [-.35, .9], [.55, -.95]]; // where each life took them (y, z)
  const at = (e, t) => { const k = Math.pow(t, 1.7), w = Math.sin(t * 9 + e[0] * 3) * .05 * t; return [-2.5 + 5 * t, e[0] * 1.5 * k + w, e[1] * 1.2 * k]; };
  return compose([
    [.18, P.ball([-2.5, 0, 0], .16, 4)],                                                        // shared genome
    [.52, () => { const e = ends[(rnd() * 5) | 0], t = rnd(); return [...jit(at(e, t), .012 + .01 * t), 0]; }], // five strands
    [.12, () => { const e = ends[(rnd() * 5) | 0]; return [...add(inBall(.09), at(e, 1)), 4]; }],                // who they became
    [.18, () => [lerp(.85, 2.6, rnd()), (rnd() - .5) * 3.4, (rnd() - .5) * 2.6, 3]],          // the shared "ordinary life" stretch
  ]);
})();

/* ---- checked against people: a population curve, with her inside it ---- */
const population = (() => {
  const SD = .9, curve = x => -1.05 + 2.3 * Math.exp(-(x * x) / (2 * SD * SD));
  return compose([
    [.36, () => { const x = Math.max(-2.6, Math.min(2.6, gauss() * SD)), b = Math.round(x / .22) * .22, h = curve(b) + 1.05; return [b + (rnd() - .5) * .1, -1.05 + rnd() * h, (rnd() - .5) * .5, 3]; }], // real people
    [.3, () => { const x = lerp(-2.7, 2.7, rnd()); return [...jit([x, curve(x), 0], .01), 0]; }],                // the distribution
    [.14, () => [.42 + gauss() * .012, lerp(-1.05, curve(.42) + .25, rnd()), gauss() * .012, 4]],                 // where the engine lands
    [.08, () => [lerp(-2.8, 2.8, rnd()), -1.08 + gauss() * .006, gauss() * .006, 2]],                             // axis
    [.12, () => [...onSphere(2.6 + rnd() * .6), 1]],
  ]);
})();

/* ---- scaling: a database, egress shrinking ---- */
const database = compose([
  [.42, () => { const k = (rnd() * 3) | 0, y = .75 - k * .62; return P.ring([-.6, y, 0], .85, .012, 0, 'y')(); }],
  [.1, () => { const a = rnd() < .5 ? 0 : Math.PI; return [-.6 + Math.cos(a) * .85, lerp(-.5, .75, rnd()), 0, 0]; }],
  [.2, () => { const t = rnd(); return [...jit([-.6 + (rnd() - .5) * .5 * (1 - t), -.8 - t * 1.3, 0], .02), 1]; }],
  [.28, glyph(g => { const S = 384; g.font = SANS(500, S * .5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10×', S / 2, S * .54); }, { scale: 1.8, depth: .16, edge: .75, cx: 1.15, cy: .25, mode: 3 })],
]);

/* ---- learned: a typing bubble that says nothing ---- */
const restraint = compose([
  [.6, glyph(g => { const S = 384; g.lineWidth = 16; bubble(g, S * .08, S * .3, S * .84, S * .36, S * .18, S * .08); g.stroke(); }, { scale: 3.4, depth: .2, edge: .75, mode: 3 })],
  [.4, glyph(g => { const S = 384; [.32, .5, .68].forEach(x => { g.beginPath(); g.arc(S * x, S * .48, S * .05, 0, TAU); g.fill(); }); }, { scale: 3.4, depth: .1, edge: .4, mode: 4 })],
]);

/* ---- stops: 1 hero · 1 film · 6 system · 4 build log · engine · findings · growing · checked · data · first yes · coming back · scaling · learned · next ---- */
/* 04 · would she lie? what she says (outer shell) vs what she feels (a lit core, off-centre) */
const halo = (r = 2.8, m = 1) => () => [...onSphere(r + rnd() * .7), m];
const mask = compose([
  [.5, () => [...onSphere(1.35), 2]],
  [.3, () => [...add(inBall(.5), [.45, .2, .3]), 4]],
  [.2, halo(2.9)],
]);

/* 08 · the data: a field of messages, the ones sent into silence lit and fading */
const field = compose([
  [.62, () => { const x = -3 + rnd() * 6, y = -1.3 + rnd() * 2.6; return [x, y, gauss() * .15, x > 1.2 ? 4 : 2]; }],
  [.14, () => [1.2 + gauss() * .01, -1.5 + rnd() * 3, 0, 1]],
  [.12, () => { const t = rnd(); return [-3 + t * 6, -1.25 + .2 * Math.sin(t * 9), .1, 1]; }],
  [.12, halo(3.1)],
]);

/* 09 · the first yes: forty messages climbing, the fortieth lit, and the one who stayed */
const forty = compose([
  [.55, () => { const k = (rnd() * 40) | 0, t = k / 39, x = -2.6 + t * 5.2, y = -1.1 + 1.9 * Math.pow(t, 1.6); return [...add(inBall(.05 + .02 * t), [x, y, 0]), k === 39 ? 4 : 2]; }],
  [.2, () => [...add(inBall(.32), [2.6, .8, 0]), 4]],
  [.13, () => { const t = rnd(); return [...jit([-2.6 + t * 5.2, -1.1 + 1.9 * Math.pow(t, 1.6), 0], .008), 0]; }],
  [.12, halo(3.0)],
]);

/* 10 · coming back: one short strand that stops, one that loops away and returns, lit where it lands */
const returner = compose([
  [.24, () => { const t = rnd(); return [...jit([-2.7 + t * 2.2, -.9 + 1.1 * Math.sin(t * 2.2), 0], .012), 2]; }],
  [.42, () => { const t = rnd(), a = t * TAU; return [...jit([.2 + 1.9 * Math.sin(a), -.1 + .8 * Math.sin(2 * a), .5 * Math.cos(a)], .012), 0]; }],
  [.2, () => [...add(inBall(.3), [.2, -.1, .5]), 4]],
  [.14, halo(3.0)],
]);

const forms = [
  home[FORM_INDEX.linger], helix,
  engine, findings, twins, mask, population,
  pipeline, pipeline, pipeline, pipeline, pipeline, pipeline,
  quiet, voice, noAddress, shield,
  field, forty, returner, database, restraint,
  home[FORM_INDEX.mystnight],
];
const keys = forms.map((_, i) => (i >= 7 && i <= 12 ? 'pipe' : null));
const sysCam = k => [-.32 + k * .07, .1, 4.6, 1.35 - NODE_X(k), .05];
const cams = [
  [1.30, .10, 6.4, 1.85, .25],   // hero — same angle the homepage used for Linger
  [1.75, .14, 7.0, 0, .2],       // film
  [2.55, .3, 7.0, 1.6, .7],      // 01 engine
  [3.10, .08, 7.2, 0, .9],       // 02 findings
  [3.38, .16, 7.0, 1.7, .35],    // 03 growing — twins
  [3.55, .10, 6.6, 1.7, .35],    // 04 would she lie?
  [3.62, .05, 7.0, 1.75, .3],    // 05 checked against people
  sysCam(0), sysCam(1), sysCam(2), sysCam(3), sysCam(4), sysCam(5), // 06 the system
  [0.30, .10, 7.0, 1.95, .35], [0.85, .06, 6.8, 1.95, .35], [1.40, .10, 7.0, 1.95, .35], [1.95, .08, 7.0, 1.95, .35], // 07 build log
  [2.30, .06, 7.6, 1.6, .4],     // 08 the data
  [3.05, .10, 7.0, 1.5, .4],     // 09 the first yes
  [3.40, .12, 7.0, 1.6, .4],     // 10 coming back
  [3.90, .12, 7.2, 1.7, .45],    // 11 scaling
  [4.30, .06, 6.8, 1.8, .2],     // 12 learned
  [1.90 + TAU, .20, 7.3, 1.9, .25], // next → MystNight
];
const ROSE = ['#FFB5C8', '#FFE3C4'];
const pals = [
  ROSE, ['#FFB5C8', '#B9A4FF'],
  ['#D4B86A', '#FFB5C8'], ['#F1DEA4', '#FFB5C8'], ['#FFB5C8', '#8FB0FF'], ['#FFC9D6', '#B9A4FF'], ['#E6ECFF', '#FFB5C8'],
  ...Array(6).fill(['#FFD6E0', '#D4B86A']),
  ['#FFB5C8', '#FFFFFF'], ['#FFC9D6', '#D4B86A'], ['#FF8FA3', '#FFE3C4'], ['#FFB5C8', '#FFFFFF'],
  ['#FFB5C8', '#D4B86A'], ['#FFE3C4', '#FFB5C8'], ['#B9A4FF', '#FFB5C8'], ['#FFB5C8', '#8FB0FF'], ROSE,
  ['#B9A4FF', '#FF7C8A'],
];
const camFor = (i, c, small) => {
  if (!small) return c;
  if (i >= 7 && i <= 12) { c[2] = 5.6; c[3] = -NODE_X(i - 7); c[4] = .95; return c; }
  c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c;
};

runCase({ forms, keys, cams, pals, camFor });
