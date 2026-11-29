/* Meridian — chapter forms + camera path */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', 'JetBrains Mono', monospace`;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const S = 384;
const halo = (r = 2.5, m = 1) => () => [...onSphere(r + rnd() * .7), m];

/* 1 · one system, two surfaces: a Figma frame ↔ code */
const twoSurfaces = compose([
  [.4, glyph(g => { g.lineWidth = 14; roundRect(g, S * .08, S * .14, S * .84, S * .72, S * .05); g.stroke(); g.lineWidth = 10;
    [[.16, .26], [.52, .26], [.16, .56], [.52, .56]].forEach(([x, y]) => { roundRect(g, S * x, S * y, S * .32, S * .22, S * .04); g.stroke(); }); }, { scale: 2.1, depth: .14, edge: .75, cx: -1.35 })],
  [.36, glyph(g => { g.font = MONO(500, S * .5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('</>', S / 2, S * .52); }, { scale: 2.0, depth: .16, edge: .75, cx: 1.4 })],
  [.16, () => { const t = rnd(), x = lerp(-.2, .35, t); return [x, Math.sin(t * Math.PI) * .25 + gauss() * .02, gauss() * .02, 1]; }],
  [.08, halo()],
]);

/* 2–5 · the stack: tokens → components → patterns → product */
const STACK_X = k => -3.3 + k * 2.2;
const stackNodes = [
  g => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { roundRect(g, S * (.12 + c * .27), S * (.12 + r * .27), S * .22, S * .22, S * .05); g.fill(); } },
  g => { g.lineWidth = 12; roundRect(g, S * .1, S * .16, S * .56, S * .2, S * .1); g.fill(); roundRect(g, S * .1, S * .46, S * .5, S * .16, S * .08); g.stroke();
    roundRect(g, S * .62, S * .44, S * .28, S * .18, S * .09); g.stroke(); g.beginPath(); g.arc(S * .81, S * .53, S * .06, 0, TAU); g.fill();
    roundRect(g, S * .1, S * .72, S * .14, S * .14, S * .03); g.stroke(); roundRect(g, S * .32, S * .72, S * .58, S * .14, S * .07); g.stroke(); },
  g => { g.lineWidth = 12; roundRect(g, S * .08, S * .1, S * .84, S * .8, S * .04); g.stroke(); g.beginPath(); g.moveTo(S * .3, S * .1); g.lineTo(S * .3, S * .9); g.stroke();
    [[.38, .18, .24], [.66, .18, .2]].forEach(([x, y, w]) => { roundRect(g, S * x, S * y, S * w, S * .2, S * .03); g.stroke(); }); roundRect(g, S * .38, S * .46, S * .48, S * .36, S * .03); g.stroke(); },
  g => { g.lineWidth = 12; roundRect(g, S * .06, S * .12, S * .88, S * .76, S * .05); g.stroke(); g.beginPath(); g.moveTo(S * .06, S * .24); g.lineTo(S * .94, S * .24); g.stroke();
    g.lineWidth = 14; g.beginPath(); g.moveTo(S * .14, S * .74); g.lineTo(S * .34, S * .56); g.lineTo(S * .5, S * .64); g.lineTo(S * .7, S * .4); g.lineTo(S * .86, S * .46); g.stroke(); },
];
const stack = (() => {
  const gl = stackNodes.map((d, k) => glyph(d, { scale: 1.55, depth: .14, edge: .6, cx: STACK_X(k) }));
  return compose([
    [.86, j => gl[j % 4]()],
    [.14, () => { const k = (rnd() * 3) | 0, x = lerp(STACK_X(k) + .85, STACK_X(k + 1) - .85, rnd()); return [x, gauss() * .02, gauss() * .02, 1]; }],
  ]);
})();

/* 6 · token architecture: primitive → semantic → component */
const tiers = (() => {
  const Y = [-1.0, 0, 1.0], W = [3.0, 2.3, 1.6];
  return compose([
    [.6, () => { const t = (rnd() * 3) | 0, w = W[t], n = [10, 7, 5][t]; const c = (rnd() * n) | 0, r = (rnd() * 3) | 0;
      const x = lerp(-w / 2, w / 2, (c + .5) / n), z = lerp(-.6, .6, (r + .5) / 3); return P.box([x, Y[t], z], [.16, .02, .16])(); }],
    [.25, () => { const t = (rnd() * 2) | 0, x = (rnd() - .5) * W[t + 1] * .9, z = (rnd() - .5) * 1.1; return [...jit(along([x * 1.25, Y[t], z], [x, Y[t + 1], z], rnd()), .006), 1]; }],
    [.15, halo(2.6)],
  ]);
})();

/* 7 · light / dark: one toggle */
const toggle = compose([
  [.5, glyph(g => { g.lineWidth = 16; roundRect(g, S * .14, S * .32, S * .72, S * .36, S * .18); g.stroke(); g.beginPath(); g.arc(S * .68, S * .5, S * .13, 0, TAU); g.fill(); }, { scale: 3.0, depth: .2, edge: .7, mode: 3 })],
  [.18, glyph(g => { g.lineWidth = 12; g.beginPath(); g.arc(S / 2, S / 2, S * .16, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(S / 2 + Math.cos(a) * S * .26, S / 2 + Math.sin(a) * S * .26); g.lineTo(S / 2 + Math.cos(a) * S * .34, S / 2 + Math.sin(a) * S * .34); g.stroke(); } }, { scale: 1.0, depth: .08, cx: -1.95, cy: .1, mode: 2 })],
  [.18, glyph(g => { g.beginPath(); g.arc(S / 2, S / 2, S * .3, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(S * .64, S * .4, S * .26, 0, TAU); g.fill(); }, { scale: 1.0, depth: .08, cx: 1.95, cy: .1, mode: 3 })],
  [.14, halo(2.6)],
]);

/* 8 · the Figma file: a board of component frames */
const board = compose([
  [.88, glyph(g => { g.lineWidth = 9; const R = [[.06, .08, .4, .26], [.5, .08, .44, .14], [.5, .26, .2, .08], [.74, .26, .2, .08], [.06, .38, .26, .26], [.36, .38, .26, .26], [.66, .38, .28, .12], [.66, .54, .28, .1],
      [.06, .7, .58, .22], [.68, .7, .26, .22]]; R.forEach(([x, y, w, h]) => { roundRect(g, S * x, S * y, S * w, S * h, S * .02); g.stroke(); });
    g.setLineDash([10, 10]); g.lineWidth = 5; roundRect(g, S * .03, S * .04, S * .94, S * .92, S * .03); g.stroke(); }, { scale: 3.6, depth: .1, edge: .8 })],
  [.12, halo(2.8, 3)],
]);

/* 9 · variants: Variant × Size */
const matrix = compose([
  [.9, glyph(g => { g.lineWidth = 9; const W = [.17, .15, .12], H = [.11, .09, .07];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const x = S * (.06 + c * .18), y = S * (.16 + r * .24), w = S * W[r], h = S * H[r];
      roundRect(g, x + (S * .17 - w) / 2, y, w, h, h / 2); (c === 0 ? g.fill() : g.stroke()); } }, { scale: 3.6, depth: .12, edge: .65, mode: 0 })],
  [.1, halo(2.8)],
]);

/* 10 · the bridge: component ↔ </> ↔ tokens */
const bridge = compose([
  [.3, glyph(g => { roundRect(g, S * .1, S * .36, S * .8, S * .28, S * .14); g.fill(); g.globalCompositeOperation = 'destination-out'; g.font = SANS(600, S * .13); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Primary', S / 2, S * .505); }, { scale: 1.6, depth: .18, edge: .6, cx: -1.9 })],
  [.3, glyph(g => { g.font = MONO(500, S * .46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('</>', S / 2, S * .52); }, { scale: 1.6, depth: .16, edge: .75, cx: .05 })],
  [.2, () => { const k = (rnd() * 3) | 0; return [...add(onSphere(.13), [1.85, .55 - k * .55, 0]), 4]; }],
  [.2, () => { const left = rnd() < .5, t = rnd(); const a = left ? [-1.1, 0, 0] : [.8, 0, 0], b = left ? [-.7, 0, 0] : [1.65, (((rnd() * 3) | 0) - 1) * -.55, 0]; return [...jit(along(a, b, t), .012), 1]; }],
]);

/* 11 · accessibility: AA + contrast */
const aa = compose([
  [.6, glyph(g => { g.font = SANS(500, S * .5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AA', S / 2, S * .54); }, { scale: 2.6, depth: .22, edge: .75, cx: .55, mode: 3 })],
  [.3, glyph(g => { g.lineWidth = 14; g.beginPath(); g.arc(S / 2, S / 2, S * .38, 0, TAU); g.stroke(); g.beginPath(); g.arc(S / 2, S / 2, S * .38, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); }, { scale: 1.5, depth: .14, edge: .65, cx: -1.6, mode: 2 })],
  [.1, halo(2.6)],
]);

/* 12 · governance: a versioned branch */
const semver = compose([
  [.22, () => { const x = lerp(-2.2, 2.2, rnd()); return [x, gauss() * .015, gauss() * .015, 1]; }],
  [.28, () => { const k = (rnd() * 3) | 0; return [...add(onSphere(.2), [-1.5 + k * 1.5, 0, 0]), 4]; }],
  [.4, glyph(g => { g.font = MONO(500, S * .1); g.textAlign = 'center'; g.textBaseline = 'middle'; ['v0.1', 'v0.2', 'v0.3'].forEach((t, i) => g.fillText(t, S * (.11 + i * .39), S * .42)); }, { scale: 3.85, depth: .06, edge: .6, cy: .7, mode: 3 })],
  [.1, halo(2.6)],
]);

/* 13–15 · features: assistant · transactions · payments */
const assistant = compose([
  [.5, glyph(g => { g.lineWidth = 14; roundRect(g, S * .1, S * .24, S * .8, S * .4, S * .1); g.stroke(); g.beginPath(); g.moveTo(S * .26, S * .64); g.lineTo(S * .2, S * .8); g.lineTo(S * .4, S * .64); g.stroke();
    g.font = SANS(600, S * .1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Forecast Q4?', S / 2, S * .44); }, { scale: 2.6, depth: .16, edge: .7, mode: 3 })],
  [.4, () => { const k = (rnd() * 4) | 0, a = k / 4 * TAU + .4; return [...add(onSphere(.16), [Math.cos(a) * 2.0, Math.sin(a) * 1.1, Math.sin(a + 1) * .4]), 2]; }],
  [.1, halo(2.6)],
]);
const table = compose([
  [.9, glyph(g => { g.lineWidth = 8; roundRect(g, S * .06, S * .12, S * .88, S * .76, S * .03); g.stroke(); for (let r = 1; r < 7; r++) { g.beginPath(); g.moveTo(S * .06, S * (.12 + r * .109)); g.lineTo(S * .94, S * (.12 + r * .109)); g.stroke(); }
    for (let r = 0; r < 7; r++) { roundRect(g, S * .1, S * (.15 + r * .109), S * .2, S * .045, S * .02); g.fill(); roundRect(g, S * .66, S * (.15 + r * .109), S * .12, S * .045, S * .022); r % 3 === 1 ? g.stroke() : g.fill(); } }, { scale: 3.4, depth: .1, edge: .7 })],
  [.1, halo(2.6)],
]);
const payments = compose([
  [.6, glyph(g => { g.lineWidth = 12; for (let k = 0; k < 4; k++) { const x = S * (.14 + k * .24); g.beginPath(); g.arc(x, S * .44, S * .08, 0, TAU); k < 2 ? g.fill() : g.stroke(); if (k < 3) { g.beginPath(); g.moveTo(x + S * .1, S * .44); g.lineTo(x + S * .14, S * .44); g.stroke(); } }
    g.font = SANS(500, S * .12); g.textAlign = 'center'; g.fillText('$40,000', S / 2, S * .76); }, { scale: 3.6, depth: .14, edge: .65 })],
  [.3, () => { const t = rnd(); return [...jit([lerp(-1.2, 1.2, t), -1.25, 0], .02), 1]; }],
  [.1, halo(2.6)],
]);

/* 16 · decisions: one path chosen, alternatives fade */
const decisions = compose([
  [.4, () => { const t = rnd(); const p = t < .4 ? along([-2.4, -.2, 0], [-.8, 0, 0], t / .4) : along([-.8, 0, 0], [2.4, .25, 0], (t - .4) / .6); return [...jit(p, .015), 1]; }],
  [.3, () => { const k = (rnd() * 3) | 0, end = [[1.8, 1.3, -.4], [1.6, -1.2, .3], [2.2, -.5, -.8]][k]; return [...jit(along([-.8, 0, 0], end, rnd() * .8), .04), 3]; }],
  [.18, () => [...add(onSphere(.22), [2.4, .25, 0]), 4]],
  [.12, halo(2.8)],
]);

const forms = [
  home[FORM_INDEX.meridian], twoSurfaces,
  stack, stack, stack, stack,
  tiers, toggle, board, matrix, bridge, aa, semver,
  assistant, table, payments,
  decisions, home[FORM_INDEX.linger],
];
const keys = [null, null, 'stack', 'stack', 'stack', 'stack', null, null, null, null, null, null, null, null, null, null, null, null];
const stackCam = k => [.08 * k - .12, .12, 5.2, 1.25 - STACK_X(k), .1];
const cams = [
  [1.90, .20, 7.3, .75, .20],     // hero — the homepage's Meridian angle
  [2.40, .10, 7.4, 0, .45],       // live product
  stackCam(0), stackCam(1), stackCam(2), stackCam(3),
  [.75, .32, 7.2, 1.8, .35],      // tiers
  [1.30, .06, 7.6, 1.9, .5],      // toggle
  [1.80, .08, 7.4, 1.6, .3],      // board
  [2.35, .10, 7.4, 1.7, .4],      // matrix
  [2.90, .08, 7.2, 1.3, .45],     // bridge
  [3.45, .08, 7.2, 1.7, .4],      // aa
  [4.00, .10, 7.2, 1.3, .55],     // semver
  [4.55, .10, 7.0, .6, .25], [5.10, .30, 7.2, .6, .25], [5.65, .10, 7.2, .6, .25], // features
  [6.20, .10, 7.0, 1.5, .4],      // decisions
  [2.50 + TAU, .05, 6.5, 1.85, .25], // next → MystNight
];
const BLUE = ['#8FB0FF', '#E6ECFF'];
const pals = [
  BLUE, ['#8FB0FF', '#D4B86A'],
  ...Array(4).fill(['#A9C0FF', '#57E08F']),
  ['#8FB0FF', '#FFFFFF'], ['#E6ECFF', '#D4B86A'], ['#8FB0FF', '#E6ECFF'], ['#A9C0FF', '#FFFFFF'], ['#8FB0FF', '#D4B86A'], ['#57E08F', '#E6ECFF'], ['#D4B86A', '#8FB0FF'],
  ['#8FB0FF', '#B9A4FF'], ['#A9C0FF', '#57E08F'], ['#8FB0FF', '#FFFFFF'],
  ['#8FB0FF', '#D4B86A'], ['#B9A4FF', '#FF7C8A'],
];
const camFor = (i, c, small) => {
  if (!small) return c;
  if (i >= 2 && i <= 5) { c[2] = 5.4; c[3] = -STACK_X(i - 2); c[4] = .95; return c; }
  c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c;
};

pals[pals.length - 1] = ['#FFB5C8', '#FFE3C4']; // next case
runCase({ forms, keys, cams, pals, camFor });

/* Figma → code → tokens widget */
(() => {
  const wrap = document.getElementById('tx'); if (!wrap) return;
  const btn = document.getElementById('txBtn'), code = document.getElementById('txCode'), toks = document.getElementById('txTokens'), chips = wrap.querySelectorAll('.tx__chip');
  const V = [
    { k: 'primary', label: 'Primary', bg: '#2E5CE6', fg: '#fff', bd: '1px solid transparent', toks: [['color/button/primary-bg', '#2E5CE6'], ['color/button/primary-fg', '#FFFFFF'], ['radius/lg', '8px']] },
    { k: 'secondary', label: 'Secondary', bg: '#FFFFFF', fg: '#161A20', bd: '1px solid #DFE3EA', toks: [['color/button/secondary-bg', '#FFFFFF'], ['color/button/secondary-border', '#DFE3EA'], ['color/button/secondary-fg', '#161A20']] },
    { k: 'subtle', label: 'Subtle', bg: '#ECF2FF', fg: '#1D43B8', bd: '1px solid transparent', toks: [['color/button/subtle-bg', '#ECF2FF'], ['color/button/subtle-fg', '#1D43B8'], ['radius/lg', '8px']] },
    { k: 'danger', label: 'Danger', bg: '#DA3A3F', fg: '#fff', bd: '1px solid transparent', toks: [['color/button/danger-bg', '#DA3A3F'], ['color/button/danger-fg', '#FFFFFF'], ['radius/lg', '8px']] },
  ];
  let i = 0, timer = null;
  const render = v => {
    btn.textContent = v.label; btn.style.background = v.bg; btn.style.color = v.fg; btn.style.border = v.bd;
    code.innerHTML = '&lt;Button variant=<b>"' + v.k + '"</b>&gt;Label&lt;/Button&gt;';
    toks.innerHTML = v.toks.map(t => `<div class="tx__tok"><i style="background:${t[1][0] === '#' ? t[1] : 'transparent'}"></i><span>${t[0]}</span><em>${t[1]}</em></div>`).join('');
    chips.forEach(c => c.classList.toggle('on', c.dataset.k === v.k));
  };
  chips.forEach((c, k) => c.addEventListener('click', () => { i = k; render(V[i]); clearInterval(timer); timer = null; }));
  render(V[0]);
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !timer) timer = setInterval(() => { i = (i + 1) % V.length; render(V[i]); }, 2200); }), { threshold: .4 }).observe(wrap);
})();

/* embedded live app: click to interact, so the page scroll is never trapped */
document.querySelectorAll('.embed').forEach(el => {
  const on = () => el.classList.add('is-live'), off = () => el.classList.remove('is-live');
  el.querySelector('.embed__shield')?.addEventListener('click', on);
  el.addEventListener('mouseleave', off);
});
