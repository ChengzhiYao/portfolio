/* =========================================================
   world.js — the shared particle world.
   Used by the homepage and every case study, so the camera,
   the forms and the transitions feel like one continuous film.
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';
export { THREE };

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const isSmall = () => innerWidth < 860;

/* ---------- geometry helpers ---------- */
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

/* --- glyph sampler: draw a 2D icon on a canvas, extrude it into 3D points ---
   edges become the side walls, fill becomes the front/back faces.          */
function glyph(draw, { size = 384, scale = 2, depth = .25, edge = .7, cx = 0, cy = 0, cz = 0, mode = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  draw(g, size);
  const d = g.getImageData(0, 0, size, size).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < size && y < size && d[(y * size + x) * 4 + 3] > 110;
  const fill = [], edges = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!on(x, y)) continue;
    fill.push(x, y);
    if (!on(x + 1, y) || !on(x - 1, y) || !on(x, y + 1) || !on(x, y - 1)) edges.push(x, y);
  }
  return () => {
    const useEdge = edges.length && rnd() < edge, arr = useEdge ? edges : fill;
    if (!arr.length) return [cx, cy, cz, mode];
    const k = ((rnd() * arr.length / 2) | 0) * 2;
    const X = ((arr[k] + rnd()) / size - .5) * scale + cx, Y = -((arr[k + 1] + rnd()) / size - .5) * scale + cy;
    const Z = useEdge ? (rnd() * 2 - 1) * depth : (rnd() < .5 ? -depth : depth) + gauss() * .01;
    return [X, Y, Z + cz, mode];
  };
}
const roundRect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const bubble = (g, x, y, w, h, r, tail) => { // speech bubble with a tail at bottom-left
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.lineTo(x + r * 1.1, y + h); g.lineTo(x + tail * .15, y + h + tail); g.lineTo(x + r * .55, y + h - r * .2);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
/* simple 3D primitives → sampler functions returning [x,y,z,mode] */
const P = {
  ring: (c, R, tube, mode = 0, axis = 'z') => () => { const a = rnd() * TAU, r = R + gauss() * tube; const q = axis === 'z' ? [Math.cos(a) * r, Math.sin(a) * r, gauss() * tube] : axis === 'y' ? [Math.cos(a) * r, gauss() * tube, Math.sin(a) * r] : [gauss() * tube, Math.cos(a) * r, Math.sin(a) * r]; return [q[0] + c[0], q[1] + c[1], q[2] + c[2], mode]; },
  arc: (c, R, tube, a0, a1, mode = 0) => () => { const a = lerp(a0, a1, rnd()), r = R + gauss() * tube; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + gauss() * tube, mode]; },
  sphere: (c, r, mode = 0) => () => { const p = onSphere(r); return [p[0] + c[0], p[1] + c[1], p[2] + c[2], mode]; },
  ball: (c, r, mode = 0) => () => { const p = inBall(r); return [p[0] + c[0], p[1] + c[1], p[2] + c[2], mode]; },
  line: (a, b, s = .012, mode = 0) => () => { const p = jit(along(a, b, rnd()), s); return [p[0], p[1], p[2], mode]; },
  box: (c, sz, mode = 0) => () => { // points on the 12 edges of a box
    const h = sz.map(v => v / 2), ax = (rnd() * 3) | 0, p = [0, 0, 0];
    p[ax] = (rnd() * 2 - 1) * h[ax]; p[(ax + 1) % 3] = rnd() < .5 ? -h[(ax + 1) % 3] : h[(ax + 1) % 3]; p[(ax + 2) % 3] = rnd() < .5 ? -h[(ax + 2) % 3] : h[(ax + 2) % 3];
    const q = jit(p, .006); return [q[0] + c[0], q[1] + c[1], q[2] + c[2], mode];
  },
  dust: (r, mode = 1) => () => { const p = onSphere(r * (.85 + rnd() * .5)); return [p[0], p[1], p[2], mode]; },
};
const pick = arr => arr[(rnd() * arr.length) | 0];
/* compose weighted parts into one form: (j, n) → [x,y,z,mode] */
function compose(parts) {
  const tot = parts.reduce((s, p) => s + p[0], 0); let acc = 0;
  const cuts = parts.map(p => (acc += p[0] / tot));
  return (j, n) => { const f = (j + .5) / n; let k = 0; while (k < cuts.length - 1 && f > cuts[k]) k++; return parts[k][1](j, n); };
}
const FONT = w => `${w} 'Geist', 'Inter', system-ui, sans-serif`;

/* motion codes (read in the vertex shader):
   0 still · 1 wave · 2 spin around Y · 3 float · 4 pulse */

export { TAU, rnd, gauss, onSphere, inBall, add, rotX, rotY, rotZ, along, jit, ICO, glyph, roundRect, bubble, P, pick, compose, FONT };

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
uniform sampler2D uTex; uniform float uRows, uTexH, uA, uB, uT, uTime, uPR, uSize, uWarp, uIntro, uMouseStr, uBurst;
uniform vec3 uMouse, uCA1, uCA2, uCB1, uCB2;
attribute vec2 aRef; attribute vec4 aRnd;
varying vec3 vCol; varying float vAlpha;
${NOISE}
vec4 fetchP(float s){ return texture2D(uTex, vec2((aRef.x+.5)/128., (s*uRows + aRef.y + .5)/uTexH)); }
// per-part motion so each form feels alive: 1 wave · 2 spin · 3 float · 4 pulse
vec3 motion(vec3 p, float m){
  if(m < .5) return p;
  if(m < 1.5){ p.y += sin(uTime*3.2 + p.x*4.5 + p.z*2.)*.07; return p; }
  if(m < 2.5){ float a = uTime*.22; float c = cos(a), s = sin(a); p.xz = mat2(c,-s,s,c)*p.xz; return p; }
  if(m < 3.5){ p.y += sin(uTime*1.5)*.07; return p; }
  return p*(1. + sin(uTime*2.6)*.05);
}
void main(){
  vec4 tA = fetchP(uA), tB = fetchP(uB);
  vec3 pA = motion(tA.xyz, tA.w), pB = motion(tB.xyz, tB.w);
  float t = clamp(uT*1.55 - aRnd.x*.55, 0., 1.);
  t = t*t*(3.-2.*t);
  vec3 p = mix(pA, pB, t);
  float burst = sin(3.14159*t)*uBurst;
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
   Camera rig
   --------------------------------------------------------- */
const UP = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _off = new THREE.Vector3();
export function placeCamera(cam, th, ph, R, sx, sy, roll) {
  _dir.set(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph));
  _f.copy(_dir).negate();
  _r.crossVectors(_f, UP).normalize();
  _u.crossVectors(_r, _f);
  _off.copy(_r).multiplyScalar(-sx).addScaledVector(_u, -sy);
  cam.position.copy(_dir).multiplyScalar(R).add(_off);
  cam.up.set(Math.sin(roll), Math.cos(roll), 0);
  cam.lookAt(_off);
}

/* ---------------------------------------------------------
   createWorld
   forms : array of (j, n) => [x, y, z, motion]   (one per stop)
   cams  : array of [theta, phi, R, screenX, screenY]
   pals  : array of [mainColor, accentColor]
   keys  : optional array of form ids — consecutive stops that share
           a key keep identical particles (no burst), so the camera
           can travel along one object.
   camFor: optional (i, cam, small) => cam   (responsive override)
   --------------------------------------------------------- */
export function createWorld({ canvas, forms, cams, pals, keys, camFor, rings: withRings = true, size, alpha }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { document.documentElement.classList.add('no-gl'); return null; }
  const small = isSmall();
  const PR = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
  renderer.setPixelRatio(PR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setClearColor(0x050507, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 80);

  const bgU = { uRes: { value: new THREE.Vector2(innerWidth, innerHeight) }, uGlow: { value: new THREE.Vector2(.7, .5) }, uCol: { value: new THREE.Color(pals[0][0]) }, uTime: { value: 0 }, uWarp: { value: 0 } };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: BG_VS, fragmentShader: BG_FS, uniforms: bgU, depthTest: false, depthWrite: false }));
  bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

  // forms → one float texture (rows of 128 × ROWS per form)
  const W = 128, ROWS = small ? 72 : 128, N = W * ROWS, S = forms.length;
  const data = new Float32Array(W * ROWS * S * 4);
  const cache = {}, thetaOf = {};
  forms.forEach((form, si) => {
    const key = keys && keys[si], off = si * N * 4;
    if (key && cache[key] !== undefined) { data.copyWithin(off, cache[key], cache[key] + N * 4); return; }
    const th = key ? (thetaOf[key] ??= cams[si][0]) : cams[si][0];
    for (let j = 0; j < N; j++) {
      const raw = form(j, N), p = rotY(raw, th);
      data[off + j * 4] = p[0]; data[off + j * 4 + 1] = p[1]; data[off + j * 4 + 2] = p[2]; data[off + j * 4 + 3] = raw[3] || 0;
    }
    if (key) cache[key] = off;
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
    uTex: { value: tex }, uRows: { value: ROWS }, uTexH: { value: ROWS * S }, uA: { value: 0 }, uB: { value: 1 }, uT: { value: 0 }, uBurst: { value: 1 },
    uTime: { value: 0 }, uPR: { value: PR }, uSize: { value: size ?? (small ? 4.6 : 4.4) }, uWarp: { value: 0 }, uIntro: { value: reduce ? 1 : 0 },
    uMouse: { value: new THREE.Vector3(99, 99, 99) }, uMouseStr: { value: 0 }, uAlpha: { value: alpha ?? (small ? 1.05 : .95) },
    uCA1: { value: new THREE.Color() }, uCA2: { value: new THREE.Color() }, uCB1: { value: new THREE.Color() }, uCB2: { value: new THREE.Color() },
  };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: PARTICLE_VS, fragmentShader: PARTICLE_FS, uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  points.frustumCulled = false;
  const group = new THREE.Group(); group.add(points); scene.add(group);

  const ringMat = new THREE.LineBasicMaterial({ color: 0xD4B86A, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false });
  const mkRing = r => { const pts = []; for (let i = 0; i < 256; i++) { const a = i / 256 * TAU; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); } return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat); };
  const rings = new THREE.Group();
  const r1 = mkRing(2.85); r1.rotation.x = .28; const r2 = mkRing(3.25); r2.rotation.x = -.2; r2.rotation.z = .35;
  const ringMat2 = ringMat.clone(); ringMat2.opacity = .07; r2.material = ringMat2;
  rings.add(r1, r2); if (withRings) scene.add(rings);

  const DN = small ? 1200 : 2600, dp = new Float32Array(DN * 3), dr = new Float32Array(DN * 4);
  for (let i = 0; i < DN; i++) { dp[i * 3] = (rnd() - .5) * 30; dp[i * 3 + 1] = (rnd() - .5) * 18; dp[i * 3 + 2] = (rnd() - .5) * 30; for (let k = 0; k < 4; k++) dr[i * 4 + k] = rnd(); }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dgeo.setAttribute('aRnd', new THREE.BufferAttribute(dr, 4));
  const dU = { uTime: { value: 0 }, uPR: { value: PR }, uWarp: { value: 0 }, uCol: { value: new THREE.Color('#E8E2D2') } };
  const dust = new THREE.Points(dgeo, new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, uniforms: dU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false; scene.add(dust);

  const cols = pals.map(p => p.map(c => new THREE.Color(c)));
  const tmpC = new THREE.Color();
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(), mWorld = new THREE.Vector3(), _v = new THREE.Vector3(), _p2 = new THREE.Vector2();
  const cam = { th: cams[0][0], ph: cams[0][1], R: cams[0][2] + 9, sx: cams[0][3], sy: cams[0][4] };
  const getCam = i => { const c = cams[clamp(i, 0, cams.length - 1)].slice(); return camFor ? camFor(i, c, isSmall()) : c; };
  const last = forms.length - 1;

  /* st = { i, u, mt }  ·  o = { time, intro, warp, mouse:{nx,ny}, mouseOn, roll } */
  function update(st, o) {
    const i = clamp(st.i, 0, last - 1), j = i + 1;
    const a = getCam(i), b = getCam(j), cu = ease(st.u);
    const tgt = a.map((v, k) => lerp(v, b[k], cu));
    const iE = o.intro;
    tgt[0] -= (1 - iE) * 1.2; tgt[1] += (1 - iE) * .35; tgt[2] += (1 - iE) * 9;
    tgt[0] += o.mouse.nx * .07; tgt[1] += o.mouse.ny * .045;
    const k = reduce ? 1 : .085;
    cam.th = lerp(cam.th, tgt[0], k); cam.ph = lerp(cam.ph, tgt[1], k); cam.R = lerp(cam.R, tgt[2], k);
    cam.sx = lerp(cam.sx, tgt[3], k); cam.sy = lerp(cam.sy, tgt[4], k);
    const same = keys && keys[i] && keys[i] === keys[j];
    const roll = same ? 0 : Math.sin(st.u * Math.PI) * .05 * (i % 2 ? 1 : -1);
    placeCamera(camera, cam.th, cam.ph, cam.R, cam.sx, cam.sy, roll);

    pU.uA.value = i; pU.uB.value = j; pU.uT.value = st.mt; pU.uBurst.value = same ? 0 : 1;
    pU.uCA1.value.copy(cols[i][0]); pU.uCA2.value.copy(cols[i][1]);
    pU.uCB1.value.copy(cols[j][0]); pU.uCB2.value.copy(cols[j][1]);
    pU.uTime.value = o.time; dU.uTime.value = o.time; bgU.uTime.value = o.time;
    pU.uIntro.value = iE;
    pU.uWarp.value = o.warp; dU.uWarp.value = o.warp; bgU.uWarp.value = o.warp;
    group.rotation.y = Math.sin(o.time * .09) * .18;
    group.rotation.x = Math.sin(o.time * .07) * .05;
    r1.rotation.y = o.time * .05; r2.rotation.y = -o.time * .035;
    rings.scale.setScalar(lerp(.6, 1, iE) * (1 + Math.sin(st.mt * Math.PI) * (same ? 0 : .12)));

    pU.uMouseStr.value = lerp(pU.uMouseStr.value, o.mouseOn ? 1 : 0, .06);
    camera.getWorldDirection(_v);
    plane.setFromNormalAndCoplanarPoint(_v.negate(), group.position);
    _p2.set(o.mouse.nx, o.mouse.ny); ray.setFromCamera(_p2, camera);
    if (ray.ray.intersectPlane(plane, mWorld)) pU.uMouse.value.lerp(mWorld, .2);

    _v.set(0, 0, 0).project(camera);
    bgU.uGlow.value.set(_v.x * .5 + .5, _v.y * .5 + .5);
    tmpC.copy(cols[i][0]).lerp(cols[j][0], st.mt);
    bgU.uCol.value.lerp(tmpC, .08);

    renderer.render(scene, camera);
    return cam;
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    bgU.uRes.value.set(innerWidth, innerHeight);
  }
  return { update, resize, cam, camera };
}
