/* Lumifinch — chapter forms + camera path */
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

/* finding users: three sources, each streaming toward one star */
const SRC = [[-2.4, .9, -.4], [2.4, .7, -.6], [0, -1.7, .2]];
const users = compose([
  [.36, j => { const c = SRC[j % 3]; return [...inBall(.42).map((v, i) => v + c[i]), 2]; }],
  [.34, j => { const c = SRC[j % 3], t = rnd(); return [c[0] * (1 - t) + gauss() * .05, c[1] * (1 - t) + gauss() * .05, c[2] * (1 - t), 1]; }],
  [.18, glyph(starDraw, { scale: .9, depth: .2, edge: .7, mode: 3 })],
  [.12, halo(2.9, 2)],
]);

/* the account wall: one device, two people sharing it */
const device = compose([
  [.5, glyph(g => { g.lineWidth = 18; roundRect(g, S * .3, S * .1, S * .4, S * .8, S * .06); g.stroke(); g.fillRect(S * .45, S * .8, S * .1, S * .02); }, { scale: 2.6, depth: .16, edge: .8, mode: 3 })],
  [.2, () => [...inBall(.34).map((v, i) => v + [-.28, .35, .15][i]), 4]],
  [.16, () => [...inBall(.22).map((v, i) => v + [.3, -.05, .15][i]), 3]],
  [.14, halo(2.7, 2)],
]);

/* partners: a dashboard grid, a few cells lit, no faces */
const grid = compose([
  [.82, j => { const k = j % 12, cx = -2.1 + (k % 4) * 1.4, cy = .9 - ((k / 4) | 0) * .9; return P.box([cx, cy, 0], [1.1, .62, .06])().slice(0, 3).concat([k === 1 || k === 6 ? 4 : 2]); }],
  [.18, halo(2.9, 1)],
]);

/* where it stands: four small honest bars */
const bars = compose([
  [.8, () => { const k = (rnd() * 4) | 0, h = [.5, .35, .9, .6][k]; return P.box([-1.5 + k, -1 + h / 2, 0], [.55, h, .55])().slice(0, 3).concat([k === 0 ? 4 : 2]); }],
  [.2, halo(2.6, 2)],
]);


/* seven days: seven bars sized by how much shipped that day */
const DAYS = [14, 87, 165, 127, 37, 53, 3];
const week = compose([
  [.82, () => { const k = (rnd() * 7) | 0, h = .25 + DAYS[k] / 165 * 2.4; return P.box([-2.7 + k * .9, -1.2 + h / 2, 0], [.5, h, .5])().slice(0, 3).concat([k === 2 ? 4 : k === 6 ? 3 : 2]); }],
  [.18, halo(2.9, 1)],
]);

/* wide, then deep: a wide shallow layer above a deep, dense column */
const deep = compose([
  [.4, () => P.box([0, 1.3, 0], [5.2, .14, 1.6])().slice(0, 3).concat([2])],
  [.45, () => P.box([0, -.4, 0], [.9, 2.8, .9])().slice(0, 3).concat([4])],
  [.15, halo(2.8, 1)],
]);

/* free vs paid: a broad, quiet base and one lit star above it */
const tiers = compose([
  [.55, () => P.box([0, -1.2, 0], [4.6, .3, 2.2])().slice(0, 3).concat([2])],
  [.3, glyph(starDraw, { scale: 1.1, depth: .2, edge: .7, cy: .35, mode: 3 })],
  [.15, halo(2.7, 2)],
]);

const forms = [home[FORM_INDEX.lumifinch], origin, home[FORM_INDEX.lumifinch], drafts, week, users, users, device, grid, deep, tiers, grid, bars, origin, home[FORM_INDEX.linger]];
const keys = forms.map(() => null);
const cams = [
  [0.95, .12, 6.6, 1.85, .25],   // hero — the homepage Lumifinch angle
  [1.40, .06, 7.4, 1.6, .35],    // first version
  [0.60, .18, 6.2, 1.9, .3],     // brand
  [1.10, .10, 7.2, 1.2, .3],     // redesigns
  [1.30, .14, 7.6, 1.4, .35],    // seven days
  [1.45, .20, 7.8, 1.8, .35],    // how it fits
  [1.55, .12, 7.6, 1.7, .35],    // finding users
  [1.95, .08, 6.6, 1.8, .3],     // the account wall
  [2.35, .16, 7.4, 1.7, .35],    // partners
  [2.55, .12, 7.4, 1.5, .35],    // wide, then deep
  [2.65, .08, 7.0, 1.7, .3],     // free vs paid
  [2.70, .18, 7.4, 1.6, .35],    // running it
  [2.75, .10, 6.8, 1.7, .35],    // where it stands
  [3.15, .06, 7.4, 1.6, .35],    // learned
  [1.30 + TAU, .10, 6.6, 1.85, .25], // next → Linger
];
const pals = [
  ['#F5C04F', '#FFF1D6'], ['#FFF1D6', '#F5C04F'], ['#F09A1E', '#F8E2C2'], ['#C9D6FF', '#F5C04F'], ['#F5C04F', '#F8E2C2'],
  ['#C9D6FF', '#FFF1D6'], ['#F5C04F', '#C9D6FF'], ['#F8E2C2', '#F09A1E'], ['#C9D6FF', '#F5C04F'], ['#F09A1E', '#C9D6FF'], ['#F5C04F', '#FFF1D6'],
  ['#C9D6FF', '#F5C04F'], ['#F5C04F', '#FFFFFF'], ['#FFF1D6', '#F5C04F'],
  ['#FFB5C8', '#FFE3C4'],
];
const camFor = (i, c, small) => { if (!small) return c; c[2] *= 1.45; c[3] *= .05; c[4] = 1.0; return c; };
runCase({ forms, keys, cams, pals, camFor });
