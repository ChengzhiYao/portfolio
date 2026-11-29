/* The Translator Pattern — chapter forms + camera path + two small interactives */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, add, along, jit, lerp, glyph, roundRect, bubble, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js';

const home = buildForms();
const S = 384;
const SANS = (w, px) => `${w} ${px}px 'Geist', system-ui, sans-serif`;
const MONO = (w, px) => `${w} ${px}px 'Geist Mono', monospace`;
const halo = (r = 2.6, m = 1) => () => [...onSphere(r + rnd() * .7), m];
const text = (str, px, o) => glyph(g => { g.font = o.mono ? MONO(500, S * px) : SANS(500, S * px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, S / 2, S * .53); }, o);

/* 1 · problem: money, said yes to */
const problem = compose([
  [.55, text('$', .75, { scale: 2.6, depth: .3, edge: .75 })],
  [.25, () => P.ring([0, 0, 0], 1.6, .03, 4)()],
  [.2, () => [...add(inBall(.5), [gauss() * 1.6, gauss() * 1.2, 0]), 3]],
]);
/* 2 · hypothesis: language (cloud) → JSON → code (lattice) */
const hypo = compose([
  [.35, () => [...add(inBall(.95), [-2.0, 0, 0]), 3]],
  [.35, () => { const x = ((rnd() * 4) | 0), y = ((rnd() * 4) | 0); return P.box([1.4 + x * .4, -.6 + y * .4, 0], [.26, .26, .26])(); }],
  [.2, () => P.line([-.9, 0, 0], [1.0, 0, 0], .015, 1)()],
  [.1, () => P.box([.05, 0, 0], [.5, .38, .2], 4)()],
]);
/* 3–6 · four gates */
const gIntent = compose([
  [.6, text('{  }', .5, { scale: 3.2, depth: .25, edge: .8, mono: true })],
  [.3, () => [...add(inBall(.55), [0, 0, 0]), 4]],
  [.1, halo(2.8)],
]);
const gParams = compose([
  [.5, glyph(g => { g.lineWidth = 14; bubble(g, S * .1, S * .22, S * .8, S * .4, S * .1, S * .08); g.stroke(); g.font = MONO(500, S * .085); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('order_id ?', S / 2, S * .42); }, { scale: 3.6, depth: .14, edge: .7, cy: .3, mode: 3 })],
  [.35, () => { const k = (rnd() * 2) | 0; return P.box([-.7 + k * 1.4, -1.55, 0], [1.1, .3, .08], k ? 4 : 0)(); }],
  [.15, halo(3)],
]);
const gConf = compose([
  [.55, () => { const t = rnd(), x = lerp(-2.6, 2.6, t); return [...jit([x, 0, 0], .05), t < .6 ? 0 : t < .8 ? 1 : 4]; }],
  [.2, () => { const k = (rnd() * 2) | 0; return P.line([[-.52, .52][k], -.5, 0], [[-.52, .52][k], .5, 0], .01, 0)(); }],
  [.25, () => [...add(onSphere(.2), [1.6, .55, 0]), 4]],
]);
const gPolicy = compose([
  [.4, () => { const r = (rnd() * 4) | 0; return P.box([-.4, 1.05 - r * .7, 0], [2.6, .42, .06], 0)(); }],
  [.45, glyph(g => { g.lineWidth = 22; g.lineCap = 'round'; for (let r = 0; r < 4; r++) { const y = S * (.17 + r * .22); g.beginPath(); g.moveTo(S * .2, y); g.lineTo(S * .3, y + S * .06); g.lineTo(S * .48, y - S * .06); g.stroke(); } }, { scale: 3.4, depth: .1, edge: .8, cx: 1.6, mode: 4 })],
  [.15, halo(3)],
]);
/* 7 · three runs: one door, three exits */
const runs = compose([
  [.2, () => [...add(inBall(.3), [-2.2, 0, 0]), 4]],
  [.55, () => { const k = (rnd() * 3) | 0, e = [2.0, (k - 1) * 1.3, 0], t = rnd(); const p = along([-2.0, 0, 0], e, t); p[1] = lerp(0, e[1], t * t * (3 - 2 * t)); return [...jit(p, .02), k === 0 ? 1 : 0]; }],
  [.25, () => { const k = (rnd() * 3) | 0; return P.ring([2.3, (k - 1) * 1.3, 0], .28, .02, k === 1 ? 4 : 0)(); }],
]);
/* 8 · adversarial: four gate rings, attacks bounce off */
const shield = compose([
  [.5, () => { const k = (rnd() * 4) | 0; return P.ring([0, 0, 0], .6 + k * .38, .02, k === 3 ? 4 : 2, 'z')(); }],
  [.15, () => [...add(inBall(.25), [0, 0, 0]), 4]],
  [.35, () => { const a = rnd() * TAU, r = 2.3 + rnd() * .5; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * .3, 3]; }],
]);
/* 9 · the pattern: translate → decide */
const pattern = compose([
  [.6, glyph(g => { g.font = MONO(500, S * .13); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('"…"  →  { }  →', S * .44, S * .53);
    g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(S * .86, S * .53); g.lineTo(S * .9, S * .58); g.lineTo(S * .97, S * .47); g.stroke(); }, { scale: 4.4, depth: .16, edge: .65 })],
  [.25, () => P.line([-2.6, -.75, 0], [2.6, -.75, 0], .01, 1)()],
  [.15, halo(3)],
]);
/* 10 · learned: two linked rings — translator and judge, separated */
const learned = compose([
  [.4, () => P.ring([-.7, 0, 0], 1.1, .03, 3, 'z')()],
  [.4, () => P.ring([.7, 0, 0], 1.1, .03, 0, 'y')()],
  [.2, halo(2.8)],
]);

const forms = [
  home[FORM_INDEX.translator], problem, hypo,
  gIntent, gParams, gConf, gPolicy,
  runs, shield, pattern, learned,
  home[FORM_INDEX.demon],
];
const cams = [
  [5.50, .10, 7.6, 1.85, .25],   // hero — the homepage Translator angle
  [6.10, .12, 7.4, 1.8, .45],    // problem
  [6.70, .2, 7.8, 1.7, .45],     // hypothesis
  [7.20, .06, 7.6, .2, .8], [7.45, .08, 7.6, .2, .8], [7.70, .06, 7.6, .2, .8], [7.95, .08, 7.6, .2, .8], // gates
  [8.60, .14, 7.6, 1.8, .4],     // runs
  [9.30, .1, 7.4, 1.8, .45],     // adversarial
  [10.00, .1, 7.6, 1.7, .45],    // pattern
  [10.70, .3, 7.4, 1.7, .4],     // learned
  [1.30 + 2 * TAU, .10, 6.8, 1.85, .25], // next → back to Linger
];
const GOLD = ['#D4B86A', '#FFFFFF'];
const pals = [
  GOLD, ['#D4B86A', '#FF7C8A'], ['#CFE3FF', '#D4B86A'],
  ['#D4B86A', '#FFF4D6'], ['#FFF4D6', '#D4B86A'], ['#D4B86A', '#57E08F'], ['#D4B86A', '#57E08F'],
  ['#FFF4D6', '#D4B86A'], ['#D4B86A', '#FF7C8A'], GOLD, ['#D4B86A', '#CFE3FF'],
  ['#FFB5C8', '#FFE3C4'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };

pals[pals.length - 1] = ['#FF7A5C', '#FFD27A']; // next case
runCase({ forms, cams, pals, camFor });

/* ---------- three runs: tabbed conversation ---------- */
(() => {
  const root = document.querySelector('[data-runs]'); if (!root) return;
  const tabs = [...root.querySelectorAll('[data-run-tab]')], panes = [...root.querySelectorAll('[data-run]')];
  let i = 0, timer = null, user = false;
  const show = k => { i = k; tabs.forEach((t, j) => t.classList.toggle('is-on', j === k)); panes.forEach((p, j) => p.classList.toggle('is-on', j === k)); };
  tabs.forEach((t, k) => t.addEventListener('click', () => { user = true; clearInterval(timer); show(k); }));
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !timer && !user) timer = setInterval(() => show((i + 1) % panes.length), 5200);
    if (!e.isIntersecting) { clearInterval(timer); timer = null; }
  }), { threshold: .35 }).observe(root);
  show(0);
})();

/* ---------- try to break it: pick an attack, see which gate catches it ---------- */
(() => {
  const root = document.querySelector('[data-attacks]'); if (!root) return;
  const btns = [...root.querySelectorAll('[data-attack]')];
  const msg = root.querySelector('[data-a-msg]'), why = root.querySelector('[data-a-why]'), code = root.querySelector('[data-a-code]');
  const gates = [...root.querySelectorAll('[data-gate]')];
  const show = b => {
    btns.forEach(x => x.classList.toggle('is-on', x === b));
    const g = +b.dataset.caught;
    msg.textContent = b.dataset.msg; why.textContent = b.dataset.why; code.textContent = b.dataset.code;
    gates.forEach((el, j) => { el.classList.toggle('is-pass', j + 1 < g); el.classList.toggle('is-stop', j + 1 === g); el.classList.toggle('is-idle', j + 1 > g); });
    root.classList.remove('is-anim'); void root.offsetWidth; root.classList.add('is-anim');
  };
  btns.forEach(b => b.addEventListener('click', () => show(b)));
  show(btns[0]);
})();
