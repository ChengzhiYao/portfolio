/* Lumifinch — chapter forms + camera path (early version; the full case study is locked) */
import { runCase } from '../case.js';
import { TAU, rnd, gauss, onSphere, inBall, glyph, roundRect, P, compose } from '../world.js';
import { buildForms, FORM_INDEX } from '../forms.js?v=2';

const home = buildForms();
const S = 384;
const halo = (r = 2.5, m = 1) => () => [...onSphere(r + rnd() * .7), m];
const STAR = 'M712 204 C718 238 732 252 768 262 C732 272 718 286 712 320 C706 286 692 272 656 262 C692 252 706 238 712 204 Z';
const starDraw = (g, s) => { g.save(); g.scale(s / 112, s / 116); g.translate(-656, -204); g.fill(new Path2D(STAR)); g.restore(); };

/* origin: one small star, a lot of dark sky */
const origin = compose([
  [.45, glyph(starDraw, { scale: 1.5, depth: .2, edge: .7, cx: .9, cy: .5, mode: 3 })],
  [.55, () => { const a = rnd() * TAU, r = 1.2 + Math.sqrt(rnd()) * 3.2; return [Math.cos(a) * r, (rnd() - .5) * 3.6, Math.sin(a) * r * .5 - 1, rnd() < .12 ? 4 : 2]; }],
]);

/* evolution: four drafts in a row, the last one lit */
const X = k => -2.7 + k * 1.8;
const drafts = compose([
  [.8, j => { const k = j % 4; return P.box([X(k), 0, 0], [1.25, .85, .06])().slice(0, 3).concat([k === 3 ? 3 : 2]); }],
  [.2, () => [...inBall(.34).map((v, i) => v + [X(3), 0, .25][i]), 4]],
]);

/* locked: a padlock */
const lock = compose([
  [.62, glyph(g => { g.lineWidth = 26; roundRect(g, S * .22, S * .46, S * .56, S * .42, S * .07); g.fill(); g.beginPath(); g.arc(S / 2, S * .44, S * .16, Math.PI, 0); g.lineTo(S * .66, S * .5); g.moveTo(S * .34, S * .5); g.lineTo(S * .34, S * .44); g.stroke(); }, { scale: 2.4, depth: .22, edge: .7, mode: 3 })],
  [.38, halo(2.6, 2)],
]);

const forms = [home[FORM_INDEX.lumifinch], origin, home[FORM_INDEX.lumifinch], drafts, lock, home[FORM_INDEX.linger]];
const keys = [null, null, null, null, null, null];
const cams = [
  [0.95, .12, 6.6, 1.85, .25],   // hero — the homepage Lumifinch angle
  [1.40, .06, 7.4, 1.6, .35],    // origin
  [0.60, .18, 6.2, 1.9, .3],     // brand
  [1.10, .10, 7.2, 1.2, .3],     // evolution
  [1.80, .14, 6.8, 1.7, .35],    // locked
  [1.30 + TAU, .10, 6.6, 1.85, .25], // next → Linger
];
const pals = [
  ['#F5C04F', '#FFF1D6'], ['#FFF1D6', '#F5C04F'], ['#F09A1E', '#F8E2C2'], ['#C9D6FF', '#F5C04F'], ['#F5C04F', '#FFFFFF'],
  ['#FFB5C8', '#FFE3C4'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };
runCase({ forms, keys, cams, pals, camFor });
