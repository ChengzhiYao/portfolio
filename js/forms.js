/* =========================================================
   forms.js — the homepage particle forms, one per stop.
   Case studies reuse them so a project's form carries over
   from the homepage into its page (and into "next project").
   ========================================================= */
import { lerp, TAU, rnd, gauss, onSphere, inBall, add, rotX, rotY, rotZ, along, jit, glyph, roundRect, bubble, P, pick, compose } from './world.js';

export const FORM_INDEX = { hero: 0, caps: 1, linger: 2, meridian: 3, mystnight: 4, bitez: 5, demon: 6, director: 7, rag: 8, translator: 9, archive: 10, about: 11, contact: 12, lumifinch: 13 };
export function buildForms() {
  return [
    // 0 · HERO — the decision core with an orbital belt
    (j, n) => {
      const f = j / n;
      if (f < .7) { const M = n * .7, y = 1 - 2 * (j + .5) / M, rr = Math.sqrt(1 - y * y), a = j * 2.399963; return [...jit([Math.cos(a) * rr * 1.7, y * 1.7, Math.sin(a) * rr * 1.7], .012), 0]; }
      if (f < .82) return [...inBall(1.05), 4];
      const a = rnd() * TAU, r = 2.45 + gauss() * .06;
      return [...rotZ(rotX([Math.cos(a) * r, gauss() * .02, Math.sin(a) * r], .32), -.18), 0];
    },

    // 1 · CAPABILITIES — the four capability icons, extruded
    (() => {
      const icons = glyph((g, S) => {
        const q = S / 2, m = q * .2, L = q * .085; g.lineWidth = L;
        // design systems: 4 tiles
        const t = (q - 2 * m) * .42, gap = (q - 2 * m) * .16;
        [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, k]) => { roundRect(g, m + i * (t + gap), m + k * (t + gap), t, t, t * .22); g.stroke(); });
        // AI decisions: node graph
        const ox = q; g.beginPath(); g.moveTo(ox + m + q * .12, m + q * .16); g.lineTo(ox + q - m - q * .02, q / 2); g.moveTo(ox + m + q * .12, q - m - q * .16); g.lineTo(ox + q - m - q * .02, q / 2); g.stroke();
        [[ox + m + q * .1, m + q * .1], [ox + m + q * .1, q - m - q * .1], [ox + q - m, q / 2]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, q * .085, 0, TAU); g.stroke(); });
        // dashboards: axes + bars
        const oy = q; g.beginPath(); g.moveTo(m, oy + m); g.lineTo(m, oy + q - m); g.lineTo(q - m, oy + q - m); g.stroke();
        [[.32, .45], [.55, .7], [.78, .9]].forEach(([x, h]) => { g.beginPath(); g.moveTo(x * q, oy + q - m - L); g.lineTo(x * q, oy + q - m - h * (q - 2 * m)); g.stroke(); });
        // code: < >
        g.beginPath(); g.moveTo(ox + q * .38, oy + q * .28); g.lineTo(ox + q * .18, oy + q * .5); g.lineTo(ox + q * .38, oy + q * .72);
        g.moveTo(ox + q * .62, oy + q * .28); g.lineTo(ox + q * .82, oy + q * .5); g.lineTo(ox + q * .62, oy + q * .72); g.stroke();
      }, { size: 512, scale: 3.7, depth: .2, edge: .55 });
      return (j, n) => { const p = icons(); const r = rotX(rotY(p, .22), -.12); return [r[0], r[1], r[2], 3]; };
    })(),

    // 2 · LINGER — a voice note bubble, and a "typing…" bubble texting first
    compose([
      [.40, glyph((g, S) => { g.lineWidth = S * .03; bubble(g, S * .06, S * .3, S * .88, S * .34, S * .17, S * .1); g.stroke();
        g.beginPath(); g.moveTo(S * .18, S * .4); g.lineTo(S * .27, S * .47); g.lineTo(S * .18, S * .54); g.closePath(); g.fill(); }, { scale: 3.5, depth: .22, edge: .75, cy: -.25 })],
      [.30, glyph((g, S) => { const h = [.3, .55, .8, .45, .95, .6, .35, .75, 1, .5, .7, .4, .85, .55, .3, .45]; h.forEach((v, i) => { const x = S * (.34 + i * .036), hh = S * .2 * v; roundRect(g, x, S * .47 - hh / 2, S * .016, hh, S * .008); g.fill(); }); }, { scale: 3.5, depth: .06, edge: .3, cy: -.25, mode: 1 })],
      [.22, glyph((g, S) => { g.lineWidth = S * .04; roundRect(g, S * .1, S * .3, S * .8, S * .4, S * .2); g.stroke(); [.32, .5, .68].forEach(x => { g.beginPath(); g.arc(S * x, S * .5, S * .055, 0, TAU); g.fill(); }); }, { scale: 1.55, depth: .14, edge: .6, cx: 1.05, cy: 1.2, cz: -.55, mode: 3 })],
      [.08, P.dust(2.6)],
    ]),

    // 3 · MERIDIAN — a treasury dashboard in 3D: bar chart, trend line, donut, token swatches
    (() => {
      const H = [.55, .85, .7, 1.2, 1.0, 1.5, 1.85], bx = k => -1.45 + k * .42, base = -1.0;
      const tops = H.map((h, k) => [bx(k), base + h + .2, .05]);
      return compose([
        [.16, () => { const horiz = rnd() < .5, k = (rnd() * 9) | 0, t = rnd(); const p = horiz ? [lerp(-1.9, 1.9, t), base, lerp(-1.1, 1.1, k / 8)] : [lerp(-1.9, 1.9, k / 8), base, lerp(-1.1, 1.1, t)]; return [p[0], p[1], p[2], 0]; }],
        [.34, () => { const k = (rnd() * H.length) | 0; return P.box([bx(k), base + H[k] / 2, .05], [.24, H[k], .24])(); }],
        [.12, () => { const k = (rnd() * (tops.length - 1)) | 0; const p = rnd() < .2 ? jit(tops[k], .03) : jit(along(tops[k], tops[k + 1], rnd()), .01); return [p[0], p[1], p[2], 1]; }],
        [.13, P.arc([1.45, .85, -.75], .55, .05, Math.PI / 2, Math.PI / 2 + TAU * .68)],
        [.07, P.arc([1.45, .85, -.75], .55, .05, Math.PI / 2 + TAU * .7, Math.PI / 2 + TAU * .98)],
        [.18, () => { const k = (rnd() * 7) | 0; const p = P.box([-1.5 + k * .34, base + .001, .95], [.24, .02, .24])(); return p; }],
      ]);
    })(),

    // 4 · MYSTNIGHT — a magnifying glass over a fingerprint, question marks drifting
    (() => {
      const c = [-.3, .35, 0], hd = [Math.cos(-Math.PI / 4), Math.sin(-Math.PI / 4)];
      return compose([
        [.28, P.ring(c, .98, .05)],
        [.07, P.ring([c[0], c[1], -.12], .98, .02)],
        [.17, () => { const t = lerp(1.08, 2.25, rnd()), a = rnd() * TAU, r = .13; const p = [c[0] + hd[0] * t, c[1] + hd[1] * t, 0]; return [p[0] - hd[1] * Math.cos(a) * r, p[1] + hd[0] * Math.cos(a) * r, Math.sin(a) * r, 0]; }],
        [.33, glyph((g, S) => { g.lineWidth = S * .016; const cx = S / 2, cy = S / 2;
          for (let i = 0; i < 12; i++) { const rx = S * (.04 + i * .033), ry = rx * 1.25; const gap = (i * 1.7) % TAU;
            g.beginPath(); g.ellipse(cx, cy + i * S * .004, rx, ry, .25, gap, gap + TAU * (.72 + (i % 3) * .08)); g.stroke(); }
          g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(cx, cy, S * .42, 0, TAU); g.fill(); }, { scale: 1.8, depth: .02, edge: 0, cx: c[0], cy: c[1], mode: 0 })],
        [.09, glyph((g, S) => { g.font = `600 ${S * .8}px 'Geist', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', S / 2, S * .54); }, { scale: .95, depth: .1, edge: .7, cx: 1.35, cy: 1.25, cz: .3, mode: 3 })],
        [.06, glyph((g, S) => { g.font = `600 ${S * .8}px 'Geist', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', S / 2, S * .54); }, { scale: .7, depth: .08, edge: .7, cx: -1.65, cy: -1.15, cz: -.4, mode: 3 })],
      ]);
    })(),

    // 5 · BITEZ — one map pin (fork & knife cut out) chosen from fifty
    compose([
      [.52, glyph((g, S) => {
        const cx = S / 2, cy = S * .36, r = S * .27;
        g.beginPath(); g.arc(cx, cy, r, Math.PI * .8, Math.PI * .2); g.lineTo(cx, S * .93); g.closePath(); g.fill();
        g.globalCompositeOperation = 'destination-out'; g.lineWidth = S * .028;
        const fx = cx - r * .32; g.beginPath(); [-.12, 0, .12].forEach(o => { g.moveTo(fx + o * r, cy - r * .5); g.lineTo(fx + o * r, cy - r * .12); }); g.moveTo(fx - r * .12, cy - r * .12); g.lineTo(fx + r * .12, cy - r * .12); g.moveTo(fx, cy - r * .12); g.lineTo(fx, cy + r * .55); g.stroke();
        const kx = cx + r * .3; g.beginPath(); g.moveTo(kx, cy + r * .55); g.lineTo(kx, cy - r * .55); g.quadraticCurveTo(kx + r * .26, cy - r * .3, kx + r * .02, cy + r * .02); g.lineTo(kx, cy + r * .02); g.stroke(); g.fill();
      }, { scale: 2.7, depth: .26, edge: .7, cy: .25, mode: 3 })],
      [.18, () => { const R = pick([.45, .85, 1.25]); return P.ring([0, -1.05, 0], R, .015, 0, 'y')(); }],
      [.30, () => { const k = (rnd() * 50) | 0, a = k / 50 * TAU, rr = 1.75 + (k % 5) * .12; const p = inBall(.06); return [p[0] + Math.cos(a) * rr, p[1] - 1.05, p[2] + Math.sin(a) * rr, 2]; }],
    ]),

    // 6 · DEMON RISING — horns over a skull, the council of five circling below
    (() => {
      const horn = s => () => { const t = Math.pow(rnd(), .85); const c = [s * (.32 + 1.05 * Math.sin(t * 1.9) * (1 - .3 * t)), -.15 + 1.95 * t - .25 * t * t, -.25 * t]; const r = .25 * Math.pow(1 - t, .8) + .015; const p = onSphere(r); return [c[0] + p[0], c[1] + p[1], c[2] + p[2], 0]; };
      const node = k => { const a = k / 5 * TAU - Math.PI / 2; return [Math.cos(a) * 1.65, -1.3, Math.sin(a) * 1.65]; };
      return compose([
        [.22, horn(-1)], [.22, horn(1)],
        [.16, () => { const p = onSphere(1); return [p[0] * .62, p[1] * .52 - .5, p[2] * .5, 0]; }],
        [.05, () => { const s = rnd() < .5 ? -1 : 1, p = inBall(.07); return [p[0] + s * .22, p[1] - .42, p[2] + .46, 4]; }],
        [.2, () => { const k = (rnd() * 5) | 0; return [...add(onSphere(.2), node(k)), 2]; }],
        [.07, () => { const p = P.ring([0, -1.3, 0], 1.65, .012, 2, 'y')(); return p; }],
        [.08, () => { const a = rnd() * TAU, r = rnd() * 1.4; return [Math.cos(a) * r, -1.2 + rnd() * 3.2, Math.sin(a) * r * .5, 1]; }],
      ]);
    })(),

    // 7 · DIRECTOR — a router hub, four agent nodes, shipments moving, 180k orders below
    (() => {
      const N4 = [[1.55, .95, .2], [-1.55, .95, -.2], [1.4, -.75, -.3], [-1.4, -.75, .3]];
      return compose([
        [.18, () => [...onSphere(.46), 4]],
        [.3, () => P.box(N4[(rnd() * 4) | 0], [.46, .46, .46])()],
        [.14, () => { const k = (rnd() * 4) | 0; return P.line([0, 0, 0], N4[k], .01)(); }],
        [.14, () => { const k = (rnd() * 4) | 0, i = (rnd() * 3) | 0; return P.box(along([0, 0, 0], N4[k], .3 + i * .2), [.1, .1, .1])(); }],
        [.24, () => { const ringI = (rnd() * 6) | 0, R = .5 + ringI * .32, a = Math.floor(rnd() * (18 + ringI * 10)) / (18 + ringI * 10) * TAU; return [Math.cos(a) * R + gauss() * .008, -1.55, Math.sin(a) * R + gauss() * .008, 2]; }],
      ]);
    })(),

    // 8 · VISUAL RAG — six memory clusters, a query, and rays to the top-K hits
    (() => {
      const C = [[-1.35, .8], [.15, 1.05], [1.5, .55], [-.95, -.75], [.55, -.35], [1.3, -1.1]];
      const Q = [-.35, .1, .75], hits = [[.45, -.2, 0], [.7, -.5, 0], [.4, -.55, 0], [1.35, .7, 0], [1.6, .45, 0]];
      return compose([
        [.5, () => { const c = C[(rnd() * 6) | 0]; return [c[0] + gauss() * .2, c[1] + gauss() * .18, gauss() * .05, 0]; }],
        [.13, () => { const L = 11, h = rnd() < .5, k = (rnd() * L) | 0, t = rnd(); return h ? [lerp(-2.2, 2.2, t), lerp(-1.6, 1.6, k / (L - 1)), -.05, 0] : [lerp(-2.2, 2.2, k / (L - 1)), lerp(-1.6, 1.6, t), -.05, 0]; }],
        [.07, () => [...add(inBall(.1), Q), 4]],
        [.2, () => { const h = pick(hits); return [...jit(along(Q, h, rnd()), .006), 0]; }],
        [.06, P.ring([.55, -.38, 0], .6, .012)],
        [.04, () => [...add(inBall(.06), pick(hits)), 4]],
      ]);
    })(),

    // 9 · TRANSLATOR — natural language → four gates → structured code
    compose([
      [.22, glyph((g, S) => { g.lineWidth = S * .035; bubble(g, S * .08, S * .22, S * .84, S * .48, S * .14, S * .12); g.stroke();
        g.lineWidth = S * .03; [[.22, .7], [.22, .55], [.22, .4]].forEach(([x, w], i) => { g.beginPath(); g.moveTo(S * x, S * (.34 + i * .12)); g.lineTo(S * (x + w * .8), S * (.34 + i * .12)); g.stroke(); }); },
        { scale: 1.55, depth: .16, edge: .65, cx: -1.75, cy: .15 })],
      [.26, () => { const k = (rnd() * 4) | 0; return P.ring([-.72 + k * .48, 0, 0], .5, .012, 0, 'x')(); }],
      [.12, () => { const x = lerp(-1.0, 1.0, rnd()), a = rnd() * TAU, r = Math.abs(gauss()) * .05; return [x, Math.cos(a) * r, Math.sin(a) * r, 1]; }],
      [.3, glyph((g, S) => { g.font = `500 ${S * .62}px 'Geist Mono', 'JetBrains Mono', monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('{ }', S / 2, S * .52); }, { scale: 1.7, depth: .18, edge: .75, cx: 1.6, cy: .05, mode: 0 })],
      [.1, () => { const a = rnd() * TAU, r = .65 + rnd() * .9; return [-.95 - rnd() * .3, Math.cos(a) * r, Math.sin(a) * r, 1]; }],
    ]),

    // 10 · ARCHIVE — terrain of past work
    (j, n) => {
      const W = 128, rows = n / W, c = j % W, r = Math.floor(j / W);
      const x = (c / (W - 1) - .5) * 7.4, z = (r / (rows - 1) - .5) * 7.4;
      const y = .42 * Math.sin(x * 1.1 + z * .4) * Math.cos(z * .9) + .16 * Math.sin(x * 2.6 - z * 1.8) - .35;
      return [x, y, z, 0];
    },

    // 11 · ABOUT — initials, orbited
    compose([
      [.72, glyph((g, S) => { g.font = `500 ${S * .62}px 'Geist', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JY', S / 2, S * .53); }, { scale: 3.3, depth: .3, edge: .72, mode: 3 })],
      [.28, P.ring([0, 0, 0], 2.15, .02, 2, 'y')],
    ]),

    // 12 · CONTACT — a portal with an @ at its centre
    compose([
      [.46, P.ring([0, 0, 0], 1.95, .045)],
      [.42, glyph((g, S) => { g.font = `400 ${S * .78}px 'Geist', system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('@', S / 2, S * .56); }, { scale: 2.6, depth: .22, edge: .7, mode: 3 })],
      [.12, () => { const rr = Math.sqrt(rnd()) * 1.8, a = rnd() * TAU; return [Math.cos(a) * rr, Math.sin(a) * rr, gauss() * .1 - .2, 1]; }],
    ]),

    // 13 · LUMIFINCH — the finch carrying a star across a night sky
    (() => {
      const BODY = ['M92 440 C200 430 300 425 390 420 L300 442 C240 462 162 480 122 480 C100 472 88 456 92 440 Z', 'M140 515 C200 490 262 465 302 446 L334 472 C282 502 222 526 182 536 C156 538 140 529 140 515 Z', 'M628 232 C604 178 528 158 466 188 C420 210 380 258 350 300 C300 362 300 422 330 470 C350 505 392 526 442 528 C522 530 576 470 600 380 C612 330 624 290 628 232 Z', 'M196 338 C232 362 292 376 356 380 L242 426 C218 402 202 372 196 338 Z', 'M598 252 L672 238 L656 266 L620 294 Z'];
      const WING = 'M150 180 C196 254 330 324 562 342 C474 384 362 414 232 426 C320 404 346 390 356 380 C256 362 158 316 150 180 Z';
      const STAR = 'M712 204 C718 238 732 252 768 262 C732 272 718 286 712 320 C706 286 692 272 656 262 C692 252 706 238 712 204 Z';
      const draw = ds => (g, S) => { g.save(); g.scale(S / 680, S / 680); g.translate(-96, -40); ds.forEach(d => g.fill(new Path2D(d))); g.restore(); };
      return compose([
        [.50, glyph(draw(BODY), { scale: 3.6, depth: .26, edge: .6, mode: 0 })],
        [.24, glyph(draw([WING]), { scale: 3.6, depth: .1, edge: .7, cz: .18, mode: 1 })],
        [.12, glyph(draw([STAR]), { scale: 3.6, depth: .16, edge: .75, cz: .1, mode: 3 })],
        [.14, () => { const a = rnd() * TAU, r = 2.4 + rnd() * 1.6; return [Math.cos(a) * r, (rnd() - .5) * 3.2, Math.sin(a) * r * .6 - .6, rnd() < .3 ? 4 : 2]; }],
      ]);
    })(),
  ];
}
