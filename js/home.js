/* =========================================================
   JESTAZ YAO — home.js
   One persistent particle world. Every section of the page
   is a "stop": a particle form + a camera orbit. Scrolling
   scrubs continuously between stops, so the camera never
   cuts — it travels. The case-study stage is pinned and
   swaps copy / media with directional transitions.
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const isSmall = () => innerWidth < 860;

/* ---------------------------------------------------------
   1 · Text splitting + reveals
   --------------------------------------------------------- */
function splitWords(el) {
  const frag = document.createDocumentFragment();
  let i = 0;
  const walk = (node, isEm) => {
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw';
          const s = document.createElement('span'); s.textContent = part;
          if (isEm) s.className = 'is-em';
          s.style.setProperty('--i', i++);
          w.appendChild(s); frag.appendChild(w);
        });
      } else if (n.nodeType === 1) walk(n, isEm || n.tagName === 'EM');
    });
  };
  walk(el, false);
  el.textContent = '';
  el.appendChild(frag);
}
$$('.split').forEach(splitWords);
$$('.proj').forEach(p => $$('.w', p).forEach((w, i) => w.style.setProperty('--wi', i)));

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal,.split').forEach(el => io.observe(el));

/* ---------------------------------------------------------
   2 · Smooth scroll
   --------------------------------------------------------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.3 });
}
const getScroll = () => (lenis ? lenis.scroll : window.scrollY);
function scrollToY(y, duration = 1.8) {
  if (lenis) lenis.scrollTo(y, { duration, easing: t => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}
const docTop = el => el.getBoundingClientRect().top + getScroll();

/* ---------------------------------------------------------
   3 · Layout → scroll "stops"
   --------------------------------------------------------- */
const work = $('#work');
const pin = $('.work__pin');
const projs = $$('.proj');
const frames = $$('.mframe');
const navBtns = $$('.work__nav button');
const N_WORK = projs.length;
let vh = innerHeight, pinTop = 0, stops = [], secs = [];

function measure() {
  vh = innerHeight;
  pinTop = docTop(pin);
  const max = Math.max(1, document.documentElement.scrollHeight - vh);
  const s = [0, docTop($('#capabilities')) - vh * .35];
  for (let k = 0; k < N_WORK; k++) s.push(pinTop + k * vh);
  s.push(docTop($('#selected')) - vh * .3);
  s.push(docTop($('#about')) - vh * .3);
  s.push(Math.min(docTop($('#contact')) - vh * .25, max));
  for (let i = 1; i < s.length; i++) s[i] = Math.max(s[i], s[i - 1] + 1);
  stops = s;
  secs = [
    ['#capabilities', docTop($('#capabilities')) - vh * .5],
    ['#work', docTop(work) - vh * .5],
    ['#selected', docTop($('#selected')) - vh * .5],
    ['#about', docTop($('#about')) - vh * .5],
    ['#contact', docTop($('#contact')) - vh * .5],
  ];
}

const STOP_NAMES = ['INDEX', 'CAPABILITIES', 'LINGER', 'MERIDIAN', 'MYSTNIGHT', 'BITEZ', 'DEMON RISING', 'DIRECTOR', 'VISUAL RAG', 'TRANSLATOR', 'ARCHIVE', 'ABOUT', 'CONTACT'];

function sceneAt(s) {
  let i = 0;
  while (i < stops.length - 2 && s >= stops[i + 1]) i++;
  const u = clamp((s - stops[i]) / (stops[i + 1] - stops[i]), 0, 1);
  const inWork = i >= 2 && i < 2 + N_WORK - 1;
  return { i, u, mt: inWork ? smooth(.22, .86, u) : smooth(.04, .96, u) };
}

/* ---------------------------------------------------------
   4 · Stops: camera orbit + palette
   [theta, phi, radius, screenX, screenY]
   --------------------------------------------------------- */
const CAM = [
  [0.00, .06, 6.6, 1.95, .15],   // hero
  [0.70, .34, 7.4, 2.15, .75],   // capabilities
  [1.30, .10, 6.1, .38, .10],   // linger
  [1.90, .50, 6.3, .38, .10],   // meridian
  [2.50, .05, 6.1, .38, .10],   // mystnight
  [3.10, .16, 5.9, .38, .10],   // bitez
  [3.70, .62, 6.5, .38, .10],   // demon rising
  [4.30, .24, 6.3, .38, .10],   // director
  [4.90, .05, 6.5, .38, .10],   // rag
  [5.50, .16, 6.5, .38, .10],   // translator
  [6.05, .46, 7.0, 0.00, .20],   // archive
  [6.60, .14, 6.6, 1.90, .55],   // about
  [7.15, .00, 6.9, 2.05, .10],   // contact
];
const PAL = [
  ['#EDE6D6', '#D4B86A'], ['#C9D6FF', '#D4B86A'], ['#FFB5C8', '#FFE3C4'], ['#8FB0FF', '#E6ECFF'],
  ['#B9A4FF', '#FF7C8A'], ['#FFC772', '#FFFFFF'], ['#FF7A5C', '#FFD27A'], ['#7FE3FF', '#D4B86A'],
  ['#9CF5C8', '#CFE3FF'], ['#D4B86A', '#FFFFFF'], ['#A7B0C6', '#D4B86A'], ['#EDE6D6', '#D4B86A'],
  ['#D4B86A', '#FFF4D6'],
];
const ACCENT = ['#FFB5C8', '#8FB0FF', '#B9A4FF', '#FFC772', '#FF7A5C', '#7FE3FF', '#9CF5C8', '#D4B86A'];

/* ---------------------------------------------------------
   5 · Particle forms (one per stop). Designed for a camera
   at +z, then rotated to face that stop's orbit angle.
   --------------------------------------------------------- */
const TAU = Math.PI * 2, rnd = Math.random;
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
const onSphere = r => { const u = rnd() * 2 - 1, t = rnd() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(t) * r, u * r, s * Math.sin(t) * r]; };
const inBall = r => onSphere(r * Math.cbrt(rnd()));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
const along = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const jit = (p, s) => [p[0] + gauss() * s, p[1] + gauss() * s, p[2] + gauss() * s];

const ICO = (() => {
  const g = (1 + Math.sqrt(5)) / 2, v = [];
  [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]]
    .forEach(p => { const l = Math.hypot(...p); v.push(p.map(c => c / l * 1.75)); });
  const e = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
    if (d < 1.9) e.push([v[i], v[j]]);
  }
  return { v, e };
})();

const FORMS = [
  // 0 · hero — a decision core with an orbital belt
  (j, n) => {
    const f = j / n;
    if (f < .7) {
      const M = n * .7, y = 1 - 2 * (j + .5) / M, rr = Math.sqrt(1 - y * y), a = j * 2.399963;
      return jit([Math.cos(a) * rr * 1.7, y * 1.7, Math.sin(a) * rr * 1.7], .012);
    }
    if (f < .82) return inBall(1.05);
    const a = rnd() * TAU, r = 2.45 + gauss() * .06;
    return rotZ(rotX([Math.cos(a) * r, gauss() * .02, Math.sin(a) * r], .32), -.18);
  },
  // 1 · capabilities — four tokens / blocks
  (j) => {
    const k = j % 4, c = [[-.82, .82], [.82, .82], [-.82, -.82], [.82, -.82]][k], h = .5;
    let p;
    if (rnd() < .55) { const ax = (rnd() * 3) | 0, q = [rnd() < .5 ? -h : h, rnd() < .5 ? -h : h]; p = [0, 0, 0]; p[ax] = (rnd() * 2 - 1) * h; p[(ax + 1) % 3] = q[0]; p[(ax + 2) % 3] = q[1]; }
    else { const ax = (rnd() * 3) | 0; p = [(rnd() * 2 - 1) * h, (rnd() * 2 - 1) * h, (rnd() * 2 - 1) * h]; p[ax] = rnd() < .5 ? -h : h; }
    p = rotY(rotX(p, .55 + k * .2), .7 + k * .35);
    return add(p, [c[0], c[1], 0]);
  },
  // 2 · Linger — two lives, one knot
  (j, n) => {
    if (j / n > .88) return onSphere(2.2 + rnd() * .6);
    const t = rnd() * TAU, s = .58;
    const p = [(2 + Math.cos(3 * t)) * Math.cos(2 * t) * s, (2 + Math.cos(3 * t)) * Math.sin(2 * t) * s, Math.sin(3 * t) * s];
    return jit(p, .075);
  },
  // 3 · Meridian — three tiers of tokens
  (j) => {
    const tier = j % 3, y = (tier - 1) * .72, w = [2.9, 2.3, 1.6][tier], c = 22;
    if (rnd() < .22) { const e = rnd() * 4 | 0, t = rnd() * w - w / 2, hw = w / 2; const p = [[t, -hw], [t, hw], [-hw, t], [hw, t]][e]; return [p[0], y, p[1]]; }
    const gx = (Math.floor(rnd() * c) / (c - 1) - .5) * w, gz = (Math.floor(rnd() * c) / (c - 1) - .5) * w;
    return jit([gx, y, gz], .008);
  },
  // 4 · MystNight — double helix of clues
  (j, n) => {
    const f = j / n;
    if (f < .7) { const tt = rnd(), a = tt * TAU * 2.6 + (j % 2) * Math.PI; return jit([Math.cos(a) * .85, (tt - .5) * 3.7, Math.sin(a) * .85], .04); }
    if (f < .86) { const k = (rnd() * 24) | 0, tt = k / 23, a = tt * TAU * 2.6, s = rnd() * 2 - 1; return jit([Math.cos(a) * .85 * s, (tt - .5) * 3.7, Math.sin(a) * .85 * s], .012); }
    const a = rnd() * TAU, r = 1.4 + rnd() * 1.2; return [Math.cos(a) * r, (rnd() - .5) * 4, Math.sin(a) * r];
  },
  // 5 · Bitez — fifty options collapse into one pin
  (j, n) => {
    const f = j / n;
    if (f < .4) return add(onSphere(.5), [0, .78, 0]);
    if (f < .62) { const h = rnd(), a = rnd() * TAU, r = .44 * (1 - h); return [Math.cos(a) * r, .5 - h * 1.45, Math.sin(a) * r]; }
    if (f < .72) { const a = rnd() * TAU, r = .6 + gauss() * .03; return [Math.cos(a) * r, -1.0, Math.sin(a) * r]; }
    const k = j % 50, a = k / 50 * TAU; return add(inBall(.07), [Math.cos(a) * 2.15, -1.0 + Math.sin(k * 1.7) * .08, Math.sin(a) * 2.15]);
  },
  // 6 · Demon Rising — the council of five
  (j, n) => {
    const f = j / n, node = k => { const a = k / 5 * TAU - Math.PI / 2; return [Math.cos(a) * 1.5, -.1, Math.sin(a) * 1.5]; };
    if (f < .62) return add(onSphere(.34), node(j % 5));
    if (f < .8) return add(onSphere(.5), [0, .3, 0]);
    const k = j % 5, t = rnd();
    return rnd() < .5 ? jit(along(node(k), node((k + 1) % 5), t), .015) : jit(along(node(k), [0, .3, 0], t), .015);
  },
  // 7 · Director — a hub routing to four agents
  (j, n) => {
    const f = j / n, N4 = [[1.65, .95, .2], [-1.65, .95, -.2], [1.45, -1.05, -.3], [-1.45, -1.05, .3]];
    if (f < .3) return onSphere(.5);
    if (f < .66) return add(onSphere(.3), N4[j % 4]);
    const t = Math.pow(rnd(), .8), k = j % 4;
    return jit(along([0, 0, 0], N4[k], t), .012 + .02 * Math.sin(t * 40) ** 2);
  },
  // 8 · Visual RAG — six semantic clusters on a 2D map
  (j, n) => {
    const C = [[-1.35, .8], [.15, 1.05], [1.5, .55], [-.95, -.75], [.55, -.35], [1.3, -1.1]];
    if (j / n < .78) { const c = C[j % 6]; return [c[0] + gauss() * .22, c[1] + gauss() * .2, gauss() * .06]; }
    const L = 11, horiz = rnd() < .5, k = (rnd() * L) | 0, t = rnd();
    return horiz ? [lerp(-2.2, 2.2, t), lerp(-1.6, 1.6, k / (L - 1)), -.05] : [lerp(-2.2, 2.2, k / (L - 1)), lerp(-1.6, 1.6, t), -.05];
  },
  // 9 · Translator — input flows through four gates
  (j, n) => {
    const f = j / n, gx = [-1.35, -.45, .45, 1.35];
    if (f < .5) { const x = lerp(-2.5, 2.5, rnd()), r = Math.abs(gauss()) * .12 * (x < -1.35 ? 2.2 : 1); const a = rnd() * TAU; return [x, Math.cos(a) * r, Math.sin(a) * r]; }
    if (f < .86) { const g = j % 4, a = rnd() * TAU, r = .72 + gauss() * .015; return [gx[g] + gauss() * .01, Math.cos(a) * r, Math.sin(a) * r]; }
    const a = rnd() * TAU, r = .9 + rnd() * 1.1; return [-1.4 - rnd() * 1.2, Math.cos(a) * r, Math.sin(a) * r];
  },
  // 10 · Archive — terrain of past work
  (j, n) => {
    const W = 128, rows = n / W, c = j % W, r = Math.floor(j / W);
    const x = (c / (W - 1) - .5) * 7.4, z = (r / (rows - 1) - .5) * 7.4;
    const y = .42 * Math.sin(x * 1.1 + z * .4) * Math.cos(z * .9) + .16 * Math.sin(x * 2.6 - z * 1.8) - .35;
    return [x, y, z];
  },
  // 11 · About — a structure with a core
  (j, n) => {
    if (j / n < .66) { const e = ICO.e[j % ICO.e.length]; return jit(along(e[0], e[1], rnd()), .012); }
    return inBall(.62);
  },
  // 12 · Contact — a portal
  (j, n) => {
    if (j / n < .68) { const a = rnd() * TAU, r = 1.95 + gauss() * .045; return [Math.cos(a) * r, Math.sin(a) * r, gauss() * .045]; }
    const rr = Math.sqrt(rnd()) * 1.75, a = rr * 2.6 + ((j % 3) / 3) * TAU + gauss() * .12;
    return [Math.cos(a) * rr, Math.sin(a) * rr, gauss() * .05 - .1];
  },
];

/* ---------------------------------------------------------
   6 · GLSL
   --------------------------------------------------------- */
const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const PARTICLE_VS = /* glsl */`
uniform sampler2D uTex; uniform float uRows, uTexH, uA, uB, uT, uTime, uPR, uSize, uWarp, uIntro, uMouseStr;
uniform vec3 uMouse, uCA1, uCA2, uCB1, uCB2;
attribute vec2 aRef; attribute vec4 aRnd;
varying vec3 vCol; varying float vAlpha;
${NOISE}
vec3 fetchP(float s){ return texture2D(uTex, vec2((aRef.x+.5)/128., (s*uRows + aRef.y + .5)/uTexH)).xyz; }
void main(){
  vec3 pA = fetchP(uA), pB = fetchP(uB);
  float t = clamp(uT*1.55 - aRnd.x*.55, 0., 1.);
  t = t*t*(3.-2.*t);
  vec3 p = mix(pA, pB, t);
  float burst = sin(3.14159*t);
  vec3 dir = normalize(aRnd.yzw - .5 + 1e-4);
  // swirl during the morph: particles lift off, spiral, land
  float sw = burst*(.8 + aRnd.x*1.6);
  float ca = cos(sw*.9), sa = sin(sw*.9);
  p.xz = mat2(ca,-sa,sa,ca)*p.xz;
  p += dir*burst*(.25 + aRnd.y*.9);
  // breathing
  float n = snoise(p*.85 + uTime*.11);
  p += normalize(p + 1e-4)*n*.07;
  p += vec3(snoise(p*1.4 + uTime*.18 + 11.), snoise(p*1.4 + uTime*.18 + 23.), snoise(p*1.4 + uTime*.18 + 37.))*.03;
  // intro: gather from a wide cloud
  float it = clamp(uIntro*1.4 - aRnd.z*.4, 0., 1.); it = 1. - pow(1. - it, 3.);
  p = mix(dir*(7. + aRnd.x*10.), p, it);
  vec4 wp = modelMatrix*vec4(p, 1.);
  // pointer field
  vec3 d = wp.xyz - uMouse; float dl = length(d);
  float prox = smoothstep(1.25, 0., dl)*uMouseStr;
  wp.xyz += normalize(d + 1e-4)*prox*.5;
  // leaving: stream toward the lens
  vec3 toCam = normalize(cameraPosition - wp.xyz);
  wp.xyz += toCam*uWarp*(1.5 + aRnd.y*9.)*uWarp;
  vec4 mv = viewMatrix*wp;
  gl_Position = projectionMatrix*mv;
  float sz = uSize*(.55 + aRnd.z*1.15)*(1. + prox*1.4 + uWarp*2.);
  gl_PointSize = sz*uPR*(6./max(.5, -mv.z));
  vec3 cA = mix(uCA1, uCA2, step(.8, aRnd.w));
  vec3 cB = mix(uCB1, uCB2, step(.8, aRnd.w));
  vCol = mix(cA, cB, t) + vec3(1., .92, .7)*prox*.7;
  vAlpha = (.3 + .7*aRnd.y)*(1. + burst*.5)*smoothstep(22., 3.5, -mv.z)*smoothstep(.3, 1.2, -mv.z)*(.25 + .75*it);
}`;
const PARTICLE_FS = /* glsl */`
uniform float uAlpha;
varying vec3 vCol; varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - .5; float d = length(c);
  float core = smoothstep(.5, .0, d); core = core*core*.85 + smoothstep(.16, .0, d)*.6;
  float a = core*vAlpha*uAlpha;
  if(a < .003) discard;
  gl_FragColor = vec4(vCol*a, a);
}`;

const DUST_VS = /* glsl */`
uniform float uTime, uPR, uWarp; attribute vec4 aRnd; varying float vA;
void main(){
  vec3 p = position;
  p.y = mod(p.y + uTime*(.04 + aRnd.x*.08) + 9., 18.) - 9.;
  p.x += sin(uTime*.1 + aRnd.y*6.28)*.3;
  vec4 mv = modelViewMatrix*vec4(p, 1.);
  mv.z += uWarp*uWarp*6.*aRnd.z;
  gl_Position = projectionMatrix*mv;
  gl_PointSize = (1. + aRnd.z*1.8)*uPR*(8./max(1., -mv.z))*(1. + uWarp*3.);
  vA = (.15 + aRnd.w*.45)*smoothstep(30., 6., -mv.z);
}`;
const DUST_FS = /* glsl */`
uniform vec3 uCol; varying float vA;
void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d)*vA; gl_FragColor = vec4(uCol*a, a); }`;

const BG_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const BG_FS = /* glsl */`
uniform vec2 uRes, uGlow; uniform vec3 uCol; uniform float uTime, uWarp; varying vec2 vUv;
void main(){
  vec2 asp = vec2(uRes.x/uRes.y, 1.);
  float d = length((vUv - uGlow)*asp);
  vec3 c = vec3(.018, .018, .026);
  c += uCol*.14*exp(-d*d*2.4);
  c += uCol*.045*exp(-d*1.1);
  vec2 g = abs(fract(gl_FragCoord.xy/64.) - .5);
  float line = smoothstep(.485, .5, max(g.x, g.y));
  c += vec3(1.)*line*.016*(1. - smoothstep(.1, 1.3, d));
  c += uCol*uWarp*.12;
  gl_FragColor = vec4(c, 1.);
}`;

/* ---------------------------------------------------------
   7 · WebGL world
   --------------------------------------------------------- */
let gl = null;
function initGL() {
  const canvas = $('#gl');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { document.documentElement.classList.add('no-gl'); return null; }
  const PR = Math.min(devicePixelRatio || 1, isSmall() ? 2 : 1.75);
  renderer.setPixelRatio(PR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(0x050507, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 80);

  // background glow + HUD grid
  const bgU = { uRes: { value: new THREE.Vector2(innerWidth, innerHeight) }, uGlow: { value: new THREE.Vector2(.7, .5) }, uCol: { value: new THREE.Color('#D4B86A') }, uTime: { value: 0 }, uWarp: { value: 0 } };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: BG_VS, fragmentShader: BG_FS, uniforms: bgU, depthTest: false, depthWrite: false }));
  bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

  // particle forms → one float texture
  const W = 128, ROWS = isSmall() ? 72 : 128, N = W * ROWS, S = FORMS.length;
  const data = new Float32Array(W * ROWS * S * 4);
  FORMS.forEach((form, si) => {
    const th = CAM[si][0], off = si * N * 4;
    for (let j = 0; j < N; j++) {
      const p = rotY(form(j, N), th);
      data[off + j * 4] = p[0]; data[off + j * 4 + 1] = p[1]; data[off + j * 4 + 2] = p[2]; data[off + j * 4 + 3] = 1;
    }
  });
  const tex = new THREE.DataTexture(data, W, ROWS * S, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true;

  const geo = new THREE.BufferGeometry();
  const ref = new Float32Array(N * 2), rr = new Float32Array(N * 4);
  for (let j = 0; j < N; j++) {
    ref[j * 2] = j % W; ref[j * 2 + 1] = Math.floor(j / W);
    rr[j * 4] = rnd(); rr[j * 4 + 1] = rnd(); rr[j * 4 + 2] = rnd(); rr[j * 4 + 3] = rnd();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aRef', new THREE.BufferAttribute(ref, 2));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rr, 4));
  const pU = {
    uTex: { value: tex }, uRows: { value: ROWS }, uTexH: { value: ROWS * S }, uA: { value: 0 }, uB: { value: 1 }, uT: { value: 0 },
    uTime: { value: 0 }, uPR: { value: PR }, uSize: { value: isSmall() ? 4.6 : 4.4 }, uWarp: { value: 0 }, uIntro: { value: reduce ? 1 : 0 },
    uMouse: { value: new THREE.Vector3(99, 99, 99) }, uMouseStr: { value: 0 }, uAlpha: { value: isSmall() ? 1.05 : .95 },
    uCA1: { value: new THREE.Color() }, uCA2: { value: new THREE.Color() }, uCB1: { value: new THREE.Color() }, uCB2: { value: new THREE.Color() },
  };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: PARTICLE_VS, fragmentShader: PARTICLE_FS, uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  points.frustumCulled = false;
  const group = new THREE.Group(); group.add(points); scene.add(group);

  // orbit rings (HUD)
  const ringMat = new THREE.LineBasicMaterial({ color: 0xD4B86A, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false });
  const mkRing = (r, seg = 256) => { const pts = []; for (let i = 0; i < seg; i++) { const a = i / seg * TAU; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); } return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat); };
  const rings = new THREE.Group();
  const r1 = mkRing(2.85); r1.rotation.x = .28; const r2 = mkRing(3.25); r2.rotation.x = -.2; r2.rotation.z = .35;
  const ringMat2 = ringMat.clone(); ringMat2.opacity = .07; r2.material = ringMat2;
  rings.add(r1, r2); scene.add(rings);

  // ambient dust
  const DN = isSmall() ? 1200 : 2600, dp = new Float32Array(DN * 3), dr = new Float32Array(DN * 4);
  for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - .5) * 30; dp[i * 3 + 1] = (rnd() - .5) * 18; dp[i * 3 + 2] = (rnd() - .5) * 30; for (let k = 0; k < 4; k++) dr[i * 4 + k] = rnd(); }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dgeo.setAttribute('aRnd', new THREE.BufferAttribute(dr, 4));
  const dU = { uTime: { value: 0 }, uPR: { value: PR }, uWarp: { value: 0 }, uCol: { value: new THREE.Color('#E8E2D2') } };
  const dust = new THREE.Points(dgeo, new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, uniforms: dU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false; scene.add(dust);

  return { renderer, scene, camera, group, rings, r1, r2, pU, dU, bgU, PR,
    cols: PAL.map(p => p.map(c => new THREE.Color(c))), tmpC: new THREE.Color(), tmpC2: new THREE.Color() };
}

/* ---------------------------------------------------------
   8 · Camera rig
   --------------------------------------------------------- */
const UP = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _off = new THREE.Vector3();
function placeCamera(cam, th, ph, R, sx, sy, roll) {
  _dir.set(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph));
  _f.copy(_dir).negate();
  _r.crossVectors(_f, UP).normalize();
  _u.crossVectors(_r, _f);
  _off.copy(_r).multiplyScalar(-sx).addScaledVector(_u, -sy);
  cam.position.copy(_dir).multiplyScalar(R).add(_off);
  cam.up.set(Math.sin(roll), Math.cos(roll), 0);
  cam.lookAt(_off);
}
function camFor(i, small) {
  const c = CAM[i].slice();
  if (small) { c[2] *= (i === 10 ? 1.25 : 1.42); c[3] *= .08; c[4] = i === 10 ? 0 : (i >= 2 && i <= 9 ? 1.05 : .95); }
  return c;
}

/* ---------------------------------------------------------
   9 · Work stage
   --------------------------------------------------------- */
const roll = $('[data-roll]');
const catEl = $('[data-work-cat]');
const urlEl = $('[data-work-url]');
const navFill = $('[data-nav-fill]');
const wipe = $('.work__wipe');
const media = $('.work__media');
let curProj = 0;

function setProject(k) {
  if (k === curProj) return;
  curProj = k;
  projs.forEach((p, i) => { p.classList.toggle('is-active', i === k); p.classList.toggle('is-before', i < k); p.classList.toggle('is-after', i > k); });
  frames.forEach((f, i) => { f.classList.toggle('is-active', i === k); f.classList.toggle('is-before', i < k); f.classList.toggle('is-after', i > k); });
  navBtns.forEach((b, i) => b.classList.toggle('is-active', i === k));
  roll.style.setProperty('--k', k);
  work.style.setProperty('--accent', ACCENT[k]);
  media.style.setProperty('--glow', ACCENT[k] + '55');
  catEl.textContent = projs[k].dataset.cat;
  urlEl.textContent = projs[k].dataset.url;
  wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
  syncVideos();
}
let stageVisible = false;
function syncVideos() {
  frames.forEach((f, i) => {
    const v = f.querySelector('video'); if (!v) return;
    if (i === curProj && stageVisible) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else v.pause();
  });
}
new IntersectionObserver(es => { stageVisible = es[0].isIntersecting; syncVideos(); }, { threshold: .2 }).observe($('.work__stage'));
work.style.setProperty('--accent', ACCENT[0]);
projs.forEach((p, i) => { if (i > 0) p.classList.add('is-after'); });
frames.forEach((f, i) => { if (i > 0) f.classList.add('is-after'); });
navBtns.forEach((b, i) => b.addEventListener('click', () => scrollToY(pinTop + i * vh + 2, 1.6)));

/* ---------------------------------------------------------
   10 · UI wiring
   --------------------------------------------------------- */
$$('[data-scroll]').forEach(a => a.addEventListener('click', e => {
  const sel = a.dataset.scroll, t = $(sel); if (!t) return;
  e.preventDefault();
  document.body.classList.remove('menu-open');
  $('.nav__burger').setAttribute('aria-expanded', 'false');
  const y = sel === '#top' ? 0 : sel === '#work' ? docTop(work) : docTop(t);
  scrollToY(y);
}));
$('.nav__burger').addEventListener('click', e => {
  const open = document.body.classList.toggle('menu-open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
  if (lenis) open ? lenis.stop() : lenis.start();
});

// page-leave transition: particles stream past the lens, curtain closes
let warpTarget = 0;
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-transition]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  document.body.classList.add('is-leaving');
  warpTarget = 1;
  setTimeout(() => { location.href = a.href; }, reduce ? 0 : 1150);
});
addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('is-leaving'); warpTarget = 0; } });

// glass spotlight + tilt
$$('.glass').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    if (fine && !reduce) el.style.transform = `perspective(1000px) rotateX(${(.5 - y / r.height) * 5}deg) rotateY(${(x / r.width - .5) * 6}deg) translateZ(0)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// clock
const clock = $('[data-clock]');
const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour12: false }); };
tick(); setInterval(tick, 1000);

// cursor
const cursor = $('.cursor'), cDot = $('.cursor__dot'), cRing = $('.cursor__ring'), cLabel = $('.cursor__label');
const mouse = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2, nx: 0, ny: 0, last: -1e9 };
addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = -(e.clientY / innerHeight * 2 - 1);
  mouse.last = performance.now();
}, { passive: true });
document.addEventListener('pointerover', e => {
  const lab = e.target.closest('[data-cursor]');
  const link = e.target.closest('a,button');
  cursor.classList.toggle('is-label', !!lab);
  cursor.classList.toggle('is-link', !!link && !lab);
  cLabel.textContent = lab ? lab.dataset.cursor : '';
});

/* ---------------------------------------------------------
   11 · Intro
   --------------------------------------------------------- */
const intro = $('.intro'), pctEl = $('[data-pct]'), bar = $('.intro__bar span');
let introStart = 0, introOn = !reduce;

/* ---------------------------------------------------------
   12 · Main loop
   --------------------------------------------------------- */
const hudN = $('[data-scene-n]'), hudName = $('[data-scene-name]'), hudProg = $('[data-progress]'), hudCam = $('[data-cam]');
const navLinks = $$('.nav__links a[data-scroll]');
const ray = new THREE.Raycaster(), plane = new THREE.Plane(), mWorld = new THREE.Vector3(), _v = new THREE.Vector3(), _p2 = new THREE.Vector2();
const cam = { th: 0, ph: 0, R: 14, sx: 0, sy: 0 };
let time = 0, last = performance.now(), warp = 0, intro01 = reduce ? 1 : 0, lastStopName = '', lastNav = '';

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  if (lenis) lenis.raf(now);
  const s = getScroll();
  const small = isSmall();

  // intro curve
  if (introStart && intro01 < 1) intro01 = Math.min(1, (now - introStart) / 2800);
  const iE = 1 - Math.pow(1 - intro01, 3);

  // scene state
  const st = sceneAt(s);
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  hudProg.style.transform = `scaleX(${clamp(s / max, 0, 1)})`;

  // work stage
  if (s >= pinTop - vh * .5) {
    const k = clamp(Math.floor((s - pinTop) / vh + .45), 0, N_WORK - 1);
    setProject(k);
    navFill.style.setProperty('--f', clamp((s - pinTop) / (vh * (N_WORK - 1)), 0, 1));
  } else { setProject(0); navFill.style.setProperty('--f', 0); }

  // HUD only over the hero and the pinned stage, so it never sits on top of copy
  const hudOn = s < vh * .5 || (s >= pinTop - 4 && s <= pinTop + pin.offsetHeight - vh);
  if (hudOn !== document.body.classList.contains('hud-on')) document.body.classList.toggle('hud-on', hudOn);
  // HUD label
  const near = st.u > .55 ? st.i + 1 : st.i;
  const name = STOP_NAMES[near];
  if (name !== lastStopName) { lastStopName = name; hudN.textContent = 'SC.' + String(near + 1).padStart(2, '0'); hudName.textContent = name; }
  let navSel = '';
  for (const [sel, y] of secs) if (s >= y) navSel = sel;
  if (navSel !== lastNav) { lastNav = navSel; navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.scroll === navSel)); }

  // media breathes during a morph so the form behind it reads
  const inWorkSeg = st.i >= 2 && st.i < 2 + N_WORK - 1;
  const br = inWorkSeg ? Math.sin(st.mt * Math.PI) : 0;
  media.style.setProperty('--br', br.toFixed(3));
  // media tilt
  if (fine && !reduce) { media.style.setProperty('--ry', (mouse.nx * -3.5).toFixed(2) + 'deg'); media.style.setProperty('--rx', (mouse.ny * 2.5).toFixed(2) + 'deg'); }

  // cursor
  if (fine) {
    mouse.rx = lerp(mouse.rx, mouse.x, .18); mouse.ry = lerp(mouse.ry, mouse.y, .18);
    cDot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
    cRing.style.transform = `translate3d(${mouse.rx}px,${mouse.ry}px,0)`;
  }

  // 3D
  if (gl) {
    const { renderer, scene, camera, group, rings, r1, r2, pU, dU, bgU, cols, tmpC } = gl;
    const a = camFor(st.i, small), b = camFor(st.i + 1, small), cu = ease(st.u);
    const tgt = a.map((v, idx) => lerp(v, b[idx], cu));
    // intro dolly: from far & swung around, into the first stop
    tgt[0] -= (1 - iE) * 1.2; tgt[1] += (1 - iE) * .35; tgt[2] += (1 - iE) * 9;
    // pointer parallax
    tgt[0] += mouse.nx * .07; tgt[1] += mouse.ny * .045;
    const k = reduce ? 1 : .085;
    cam.th = lerp(cam.th, tgt[0], k); cam.ph = lerp(cam.ph, tgt[1], k); cam.R = lerp(cam.R, tgt[2], k);
    cam.sx = lerp(cam.sx, tgt[3], k); cam.sy = lerp(cam.sy, tgt[4], k);
    const rollA = Math.sin(st.u * Math.PI) * .05 * (st.i % 2 ? 1 : -1);
    placeCamera(camera, cam.th, cam.ph, cam.R, cam.sx, cam.sy, rollA);

    pU.uA.value = st.i; pU.uB.value = st.i + 1; pU.uT.value = st.mt;
    pU.uCA1.value.copy(cols[st.i][0]); pU.uCA2.value.copy(cols[st.i][1]);
    pU.uCB1.value.copy(cols[st.i + 1][0]); pU.uCB2.value.copy(cols[st.i + 1][1]);
    pU.uTime.value = time; dU.uTime.value = time; bgU.uTime.value = time;
    pU.uIntro.value = iE;
    warp = lerp(warp, warpTarget, warpTarget ? .045 : .2);
    pU.uWarp.value = warp; dU.uWarp.value = warp; bgU.uWarp.value = warp;
    group.rotation.y = Math.sin(time * .09) * .18;
    group.rotation.x = Math.sin(time * .07) * .05;
    r1.rotation.y = time * .05; r2.rotation.y = -time * .035;
    rings.scale.setScalar(lerp(.6, 1, iE) * (1 + Math.sin(st.mt * Math.PI) * .12));

    // pointer in world
    const active = fine && now - mouse.last < 2500 ? 1 : 0;
    pU.uMouseStr.value = lerp(pU.uMouseStr.value, active, .06);
    camera.getWorldDirection(_v);
    plane.setFromNormalAndCoplanarPoint(_v.negate(), group.position);
    _p2.set(mouse.nx, mouse.ny); ray.setFromCamera(_p2, camera);
    if (ray.ray.intersectPlane(plane, mWorld)) pU.uMouse.value.lerp(mWorld, .2);

    // background glow follows the object on screen, tinted by the current form
    _v.set(0, 0, 0).project(camera);
    bgU.uGlow.value.set(_v.x * .5 + .5, _v.y * .5 + .5);
    tmpC.copy(cols[st.i][0]).lerp(cols[st.i + 1][0], st.mt);
    bgU.uCol.value.lerp(tmpC, .08);

    hudCam.textContent = `CAM θ ${String(Math.round(((cam.th * 57.3) % 360 + 360) % 360)).padStart(3, '0')}° · φ ${String(Math.round(cam.ph * 57.3)).padStart(2, '0')}° · R ${cam.R.toFixed(2)}`;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}

function onResize() {
  measure();
  if (gl) {
    gl.renderer.setSize(innerWidth, innerHeight, false);
    gl.camera.aspect = innerWidth / innerHeight; gl.camera.updateProjectionMatrix();
    gl.bgU.uRes.value.set(innerWidth, innerHeight);
  }
}

/* ---------------------------------------------------------
   13 · Boot
   --------------------------------------------------------- */
function boot() {
  gl = initGL();
  measure();
  addEventListener('resize', onResize);
  new ResizeObserver(() => measure()).observe(document.body);
  addEventListener('load', measure);
  requestAnimationFrame(frame);

  if (!introOn) { intro.classList.add('is-done'); document.body.classList.add('is-ready'); introStart = performance.now(); intro01 = 1; return; }
  document.body.classList.add('is-loading');
  if (lenis) lenis.stop();
  window.scrollTo(0, 0);
  const t0 = performance.now(), dur = 1500;
  const step = now => {
    const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 2);
    pctEl.textContent = String(Math.round(e * 100)).padStart(3, '0');
    bar.style.setProperty('--p', e);
    if (p < 1) requestAnimationFrame(step);
    else {
      intro.classList.add('is-done');
      introStart = performance.now();
      setTimeout(() => {
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
        if (lenis) lenis.start();
      }, 350);
    }
  };
  requestAnimationFrame(step);
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
(document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve()).then(boot);
