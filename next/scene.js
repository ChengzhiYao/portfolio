// One particle field that becomes whatever the visitor is looking at:
// a living core, a ring of skills, or the actual screenshot of a project.
import * as THREE from '../js/vendor/three.module.min.js';

const VS = /* glsl */`
attribute vec3 aA; attribute vec3 aB; attribute vec3 aCA; attribute vec3 aCB; attribute vec4 aR; attribute float aK;
uniform float uMix, uTime, uSize, uPR, uScatter, uDrift, uVoice;
uniform vec3 uMouse; uniform float uMouseOn;
uniform float uEcho, uThink; uniform vec3 uEchoC, uEchoN, uEchoB;
varying vec3 vC; varying float vA; varying float vB;
float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
void main(){
  float k = clamp(uMix*1.25 - aR.w*.25, 0., 1.);          // staggered arrival
  float e = ease(k);
  vec3 p = mix(aA, aB, e);
  float burst = sin(k*3.14159);
  vec3 dir = normalize(aR.xyz - .5 + 1e-4);
  p += dir * burst * uScatter * (0.6 + aR.w);              // fly out, come back
  float t = uTime*.6 + aR.w*40.;
  p += vec3(sin(t+aR.x*6.), cos(t*.8+aR.y*6.), sin(t*.7+aR.z*6.)) * (uDrift + uVoice*.22) * (.4+aR.x);
  p += dir * uVoice * .35 * aR.y;
  vB = 1.;
  if (uEcho > .001) {
    if (aK > .5 && aK < 1.5) {                       // the light ring on top
      vec3 q = p - uEchoC; float ang = atan(dot(q, uEchoB), q.x);
      float sweep = pow(.5 + .5 * cos(ang - uTime * 5.5), 12.);
      p = uEchoC + q * (1. + uVoice * .12 * uEcho);
      vB = 1. + uEcho * (sweep * uThink * 4. + uVoice * 2.6 + .3 * sin(uTime * 1.4 + ang * 2.));
    } else if (aK > 2.5 && aK < 3.5) {                // sound waves leaving the ring
      vec3 q = p - uEchoC; float tt = fract(uTime * .34 + aR.w);
      p = uEchoC + q * (1. + tt * (1.3 + uVoice * 1.6)) + uEchoN * tt * (.4 + uVoice * .6);
      vB = (1. - tt) * (1. - tt) * (.22 + uVoice * 3.2 + uThink * .7) * uEcho;
    } else if (aK > 3.5) {                            // glow at the base
      vB = 1. + uEcho * (.4 * sin(uTime * 1.1) + uVoice * 1.2);
    } else {                                          // the mesh body breathes with your voice
      vec3 q = p - uEchoC; q -= uEchoN * dot(q, uEchoN);
      p += normalize(q + 1e-4) * uVoice * .09 * uEcho * (.5 + aR.x);
    }
  }
  vec2 d = p.xy - uMouse.xy; float dl = length(d);
  p.xy += normalize(d+1e-4) * smoothstep(1.1, 0., dl) * .42 * uMouseOn;
  p.z  += smoothstep(1.1, 0., dl) * .5 * uMouseOn;
  vec4 mv = modelViewMatrix * vec4(p,1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPR * (.55 + aR.y*.9) * (9. / -mv.z) * (.85 + .35 * min(vB, 2.5));
  vC = mix(aCA, aCB, e);
  vA = .55 + .45*aR.z;
}`;
const FS = /* glsl */`
varying vec3 vC; varying float vA; varying float vB; uniform float uFade;
void main(){
  vec2 c = gl_PointCoord - .5; float r = length(c);
  if(r > .5) discard;
  float a = smoothstep(.5, .0, r);
  gl_FragColor = vec4(vC * min(vB, 3.), a * vA * uFade * min(vB, 1.7));
}`;

const DUST_VS = /* glsl */`
attribute float aR; uniform float uTime, uPR; varying float vA;
void main(){
  vec3 p = position; p.y += sin(uTime*.1 + aR*30.)*.15;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_Position = projectionMatrix*mv;
  gl_PointSize = (1. + aR*1.6) * uPR * (12./-mv.z);
  vA = .15 + aR*.35;
}`;
const DUST_FS = /* glsl */`varying float vA; void main(){ vec2 c=gl_PointCoord-.5; if(length(c)>.5) discard; gl_FragColor=vec4(.85,.82,.75,vA*smoothstep(.5,.0,length(c))); }`;

const GOLD = new THREE.Color('#D9BE72'), WHITE = new THREE.Color('#EDEDEF'), DIM = new THREE.Color('#5A5A66');

export function createScene(canvas, { mobile, reduce }) {
  const N = mobile ? 9000 : 22000;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  const PR = Math.min(devicePixelRatio || 1, mobile ? 1.75 : 1.6);
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
  camera.position.set(0, 0, 10);
  const root = new THREE.Group(); scene.add(root);

  // particle buffers
  const K = new Float32Array(N), A = new Float32Array(N * 3), B = new Float32Array(N * 3), CA = new Float32Array(N * 3), CB = new Float32Array(N * 3), R = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i++) R[i] = Math.random();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(B, 3));
  geo.setAttribute('aA', new THREE.BufferAttribute(A, 3));
  geo.setAttribute('aB', new THREE.BufferAttribute(B, 3));
  geo.setAttribute('aCA', new THREE.BufferAttribute(CA, 3));
  geo.setAttribute('aCB', new THREE.BufferAttribute(CB, 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(R, 4));
  geo.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  const U = {
    uMix: { value: 1 }, uTime: { value: 0 }, uSize: { value: mobile ? 2.3 : 2.0 }, uPR: { value: PR },
    uScatter: { value: 0 }, uDrift: { value: .02 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uMouseOn: { value: 0 }, uFade: { value: 1 }, uVoice: { value: 0 }, uEcho: { value: 0 }, uThink: { value: 0 },
    uEchoC: { value: new THREE.Vector3() }, uEchoN: { value: new THREE.Vector3(0, 1, 0) }, uEchoB: { value: new THREE.Vector3(0, 0, 1) },
  };
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false;
  root.add(pts);

  // background dust for depth
  const DN = mobile ? 700 : 1600;
  const dpos = new Float32Array(DN * 3), dr = new Float32Array(DN);
  for (let i = 0; i < DN; i++) { dpos[i * 3] = (Math.random() - .5) * 40; dpos[i * 3 + 1] = (Math.random() - .5) * 26; dpos[i * 3 + 2] = -4 - Math.random() * 22; dr[i] = Math.random(); }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dgeo.setAttribute('aR', new THREE.BufferAttribute(dr, 1));
  const DU = { uTime: U.uTime, uPR: U.uPR };
  const dust = new THREE.Points(dgeo, new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, uniforms: DU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false;
  scene.add(dust);

  // view geometry
  let W = 1, H = 1, vw = 1, vh = 1;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    vw = vh * camera.aspect;
  }
  resize();

  /* where formations live: right half on desktop, upper half on phones */
  let comp = 'right';
  function stage(aspect = 1.6) {
    if (mobile || W < 760) {
      const w = Math.min(vw * .86, vh * .46 * aspect);
      return { cx: 0, cy: vh * .2, w, h: w / aspect };
    }
    if (comp === 'center') {
      let w = vw * .46, h = w / aspect; if (h > vh * .44) { h = vh * .44; w = h * aspect; }
      return { cx: 0, cy: vh * .5 - vh * .1 - h / 2, w, h };
    }
    if (comp === 'left') {
      let w = vw * .34, h = w / aspect; if (h > vh * .6) { h = vh * .6; w = h * aspect; }
      return { cx: -vw * .2, cy: 0, w, h };
    }
    if (comp === 'high') {
      let w = vw * .36, h = w / aspect; if (h > vh * .5) { h = vh * .5; w = h * aspect; }
      return { cx: vw * .16, cy: vh * .14, w, h };
    }
    const maxW = vw * .4, maxH = vh * .64;
    let w = maxW, h = w / aspect; if (h > maxH) { h = maxH; w = h * aspect; }
    return { cx: vw * .2, cy: 0, w, h };
  }

  /* ---------- targets ---------- */
  const cache = new Map();
  function setColor(arr, i, c, j = 0) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }

  function core() {
    const s = comp === 'orb' ? { cx: 0, cy: (mobile || W < 760) ? -vh * .02 : 0, w: Math.min(vw, vh) * .62, h: Math.min(vw, vh) * .62 } : stage(1), out = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
    const r0 = Math.min(s.w, s.h) * .42;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
      const n = .82 + .18 * Math.sin(th * 3 + y * 6) * Math.cos(y * 5 + th);
      const shell = R[i * 4 + 3] < .14 ? 1.35 + R[i * 4] * .9 : 1;           // a loose halo
      const r = r0 * n * shell;
      out[i * 3] = s.cx + Math.cos(th) * rad * r; out[i * 3 + 1] = s.cy + y * r; out[i * 3 + 2] = Math.sin(th) * rad * r;
      c.copy(WHITE).lerp(GOLD, Math.pow(Math.max(0, y * .5 + .5), 2) * .9 + (shell > 1 ? .4 : 0)).multiplyScalar(shell > 1 ? .55 : .9);
      setColor(col, i, c);
    }
    return { pos: out, col };
  }

  // a smart speaker made of light: mesh body, glowing ring, waves
  let echoTarget = 0, lastEchoFit = null;
  function echo() {
    const small = mobile || W < 760;
    const Hc = vh * (small ? .27 : .34), Rr = Hc * (small ? .44 : .41);
    const cx = 0, cy = small ? vh * .02 : -vh * .01;
    const a = .42, ca = Math.cos(a), sa = Math.sin(a);
    const rot = (x, y, z) => [cx + x, cy + y * ca - z * sa, y * sa + z * ca];
    const out = new Float32Array(N * 3), col = new Float32Array(N * 3), kinds = new Float32Array(N), c = new THREE.Color();
    const y0 = -Hc * .55, y1 = Hc * .45, rows = small ? 34 : 52, dy = (y1 - y0) / rows;
    const nBody = Math.floor(N * .56), nCap = Math.floor(N * .1), nRing = Math.floor(N * .12), nBase = Math.floor(N * .05);
    for (let i = 0; i < N; i++) {
      let x, y, z, k = 0;
      const u = R[i * 4], v = R[i * 4 + 1], w = R[i * 4 + 2];
      if (i < nBody) {
        const row = Math.floor(v * rows), th = Math.round(u * 96) / 96 * Math.PI * 2 + (row % 2) * Math.PI / 96;
        const taper = 1 - Math.pow(Math.max(0, (row / rows) - .92) / .08, 2) * .06;
        y = y0 + row * dy; x = Math.cos(th) * Rr * taper; z = Math.sin(th) * Rr * taper;
        const lit = .22 + .55 * Math.max(0, Math.cos(th - 1.9)) + (row / rows) * .15;   // soft key light
        c.copy(WHITE).lerp(GOLD, .25 + (row / rows) * .25).multiplyScalar(lit);
      } else if (i < nBody + nCap) {
        const r = Math.sqrt(u) * Rr * .86, th = v * Math.PI * 2;
        y = y1 + .01; x = Math.cos(th) * r; z = Math.sin(th) * r;
        c.copy(WHITE).multiplyScalar(.14 + w * .1);
      } else if (i < nBody + nCap + nRing) {
        const th = u * Math.PI * 2, r = Rr * (.9 + (v - .5) * .05);
        y = y1 + .02 + (w - .5) * .02; x = Math.cos(th) * r; z = Math.sin(th) * r; k = 1;
        c.copy(GOLD).lerp(WHITE, .2 * w).multiplyScalar(.75);
      } else if (i < nBody + nCap + nRing + nBase) {
        const th = u * Math.PI * 2, r = Rr * (1.02 + v * .12);
        y = y0 - .02; x = Math.cos(th) * r; z = Math.sin(th) * r; k = 4;
        c.copy(GOLD).multiplyScalar(.28 + w * .2);
      } else {
        const th = u * Math.PI * 2, r = Rr * .9;
        y = y1 + .03; x = Math.cos(th) * r; z = Math.sin(th) * r; k = 3;
        c.copy(GOLD).lerp(WHITE, .35);
      }
      const p = rot(x, y, z);
      out[i * 3] = p[0]; out[i * 3 + 1] = p[1]; out[i * 3 + 2] = p[2]; kinds[i] = k;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const rc = rot(0, y1 + .02, 0);
    U.uEchoC.value.set(rc[0], rc[1], rc[2]);
    U.uEchoN.value.set(0, ca, sa);
    U.uEchoB.value.set(0, -sa, ca);
    lastEchoFit = { cx, cy, w: Rr * 2.4, h: Hc * 1.25 };
    return { pos: out, col, kinds, fit: lastEchoFit };
  }

  // six skills on a tilted ring; weights decide how much of the field each one gets
  let ringNodes = [];
  function ring(weights) {
    const small = mobile || W < 760;
    const s = small ? { cx: 0, cy: vh * .16, w: vw * .62, h: vw * .62 / 1.1 } : { cx: vw * .14, cy: vh * .02, w: vw * .46, h: vh * .62 };
    const out = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
    const n = weights.length, rx = s.w * .5, ry = s.h * (small ? .5 : .36), tilt = .35;
    ringNodes = weights.map((w, k) => {
      const a = -Math.PI / 2 + k * Math.PI * 2 / n;
      return { a, x: s.cx + Math.cos(a) * rx, y: s.cy + Math.sin(a) * ry, z: Math.sin(a) * rx * tilt, w };
    });
    const total = weights.reduce((t, w) => t + .35 + w, 0);
    const linkShare = .22;
    let i = 0;
    ringNodes.forEach((nd, k) => {
      const count = Math.floor(N * (1 - linkShare) * (.35 + nd.w) / total);
      const rad = (small ? .1 : .16) + nd.w * (small ? .26 : .42);
      for (let j = 0; j < count && i < N; j++, i++) {
        const u = R[i * 4], v = R[i * 4 + 1], r = rad * Math.cbrt(R[i * 4 + 2]);
        const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1);
        out[i * 3] = nd.x + r * Math.sin(ph) * Math.cos(th); out[i * 3 + 1] = nd.y + r * Math.cos(ph); out[i * 3 + 2] = nd.z + r * Math.sin(ph) * Math.sin(th);
        c.copy(nd.w > .7 ? GOLD : WHITE).multiplyScalar(.35 + nd.w * .65); setColor(col, i, c);
      }
    });
    // threads: center ↔ nodes and around the ring
    for (; i < N; i++) {
      const k = Math.floor(R[i * 4] * n), nd = ringNodes[k], nx = ringNodes[(k + 1) % n], t = R[i * 4 + 1];
      const toCenter = R[i * 4 + 2] < .5;
      const x0 = toCenter ? s.cx : nx.x, y0 = toCenter ? s.cy : nx.y, z0 = toCenter ? 0 : nx.z;
      out[i * 3] = x0 + (nd.x - x0) * t; out[i * 3 + 1] = y0 + (nd.y - y0) * t; out[i * 3 + 2] = z0 + (nd.z - z0) * t;
      c.copy(toCenter && nd.w > .7 ? GOLD : DIM).multiplyScalar(toCenter ? .45 + nd.w * .4 : .35); setColor(col, i, c);
    }
    return { pos: out, col };
  }

  function sample(img, key, floor = .06) {
    if (cache.has(key)) return cache.get(key);
    const cw = 220, ch = Math.max(20, Math.round(cw * img.height / img.width));
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data;
    const cum = new Float32Array(cw * ch); let acc = 0;
    for (let p = 0; p < cw * ch; p++) {
      const l = (d[p * 4] * .3 + d[p * 4 + 1] * .59 + d[p * 4 + 2] * .11) / 255;
      acc += floor + l * l; cum[p] = acc;
    }
    const r = { d, cum, acc, cw, ch, aspect: cw / ch };
    cache.set(key, r); return r;
  }

  function fromSample(smp, fit) {
    const s = fit || stage(smp.aspect), out = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const { d, cum, acc, cw, ch } = smp;
    for (let i = 0; i < N; i++) {
      const target = R[i * 4] * acc;
      let lo = 0, hi = cum.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < target) lo = m + 1; else hi = m; }
      const px = lo % cw, py = (lo / cw) | 0;
      const jx = (R[i * 4 + 1] - .5), jy = (R[i * 4 + 2] - .5);
      const r = d[lo * 4] / 255, gg = d[lo * 4 + 1] / 255, b = d[lo * 4 + 2] / 255, l = r * .3 + gg * .59 + b * .11;
      out[i * 3] = s.cx + ((px + jx) / cw - .5) * s.w;
      out[i * 3 + 1] = s.cy - ((py + jy) / ch - .5) * s.h;
      out[i * 3 + 2] = (l - .5) * .35 + (R[i * 4 + 3] - .5) * .04;
      const boost = .55 + l * .7;
      col[i * 3] = Math.min(1, r * boost + .04); col[i * 3 + 1] = Math.min(1, gg * boost + .035); col[i * 3 + 2] = Math.min(1, b * boost + .02);
    }
    return { pos: out, col, fit: s };
  }

  function textCanvas(lines, { serif = true, gold = false } = {}) {
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 560;
    const g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = gold ? '#D9BE72' : '#EDEDEF';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ls = lines.split('\n');
    const fs = Math.min(150, Math.floor(520 / ls.length * .78), Math.floor(1700 / Math.max(...ls.map(l => l.length))));
    g.font = `${serif ? 'italic 400' : '500'} ${fs}px ${serif ? '"Instrument Serif", serif' : 'Geist, sans-serif'}`;
    ls.forEach((l, k) => g.fillText(l, cv.width / 2, cv.height / 2 + (k - (ls.length - 1) / 2) * fs * 1.08));
    return cv;
  }

  function loadImage(src) {
    return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
  }

  /* ---------- morphing ---------- */
  let mixT = 1, morphStart = 0, morphDur = 1.9, onArrive = null, current = null;
  function morphTo(t, cb) {
    // freeze where every particle is right now, then head to the new target
    const e = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    for (let i = 0; i < N; i++) {
      const k = Math.min(1, Math.max(0, mixT * 1.25 - R[i * 4 + 3] * .25)), w = e(k);
      for (let j = 0; j < 3; j++) {
        const q = i * 3 + j;
        A[q] = A[q] + (B[q] - A[q]) * w; CA[q] = CA[q] + (CB[q] - CA[q]) * w;
      }
    }
    B.set(t.pos); CB.set(t.col);
    if (t.kinds) K.set(t.kinds); else K.fill(0);
    for (const n of ['aA', 'aB', 'aCA', 'aCB', 'aK']) geo.attributes[n].needsUpdate = true;
    mixT = reduce ? 1 : 0; morphStart = performance.now(); onArrive = cb || null;
    if (reduce && cb) cb();
  }

  /* ---------- public API ---------- */
  let kind = null;
  async function show(spec, cb) {
    current = spec;
    comp = spec.comp || 'right';
    kind = spec.kind;
    let t;
    if (spec.kind === 'core') t = core();
    else if (spec.kind === 'echo') t = echo();
    else if (spec.kind === 'ring') t = ring(spec.weights);
    else if (spec.kind === 'image') {
      try { const im = await loadImage(spec.src); if (current !== spec) return; t = fromSample(sample(im, spec.src)); }
      catch { t = fromSample(sample(textCanvas(spec.title || '·'), 'txt:' + spec.title)); }
    } else if (spec.kind === 'text') {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      if (current !== spec) return;
      t = fromSample(sample(textCanvas(spec.text, spec), 'txt:' + spec.text, .002), stage(900 / 560));
    }
    U.uScatter.value = spec.kind === 'image' ? .9 : .6;
    morphTo(t, () => cb && cb(t.fit || null));
  }

  // world rect → screen rect (for laying the real screenshot exactly on the particles)
  const v = new THREE.Vector3();
  function toScreen(x, y, z = 0) {
    v.set(x, y, z).applyMatrix4(root.matrixWorld).project(camera);
    return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H];
  }
  function screenRect(fit) {
    const [x0, y0] = toScreen(fit.cx - fit.w / 2, fit.cy + fit.h / 2);
    const [x1, y1] = toScreen(fit.cx + fit.w / 2, fit.cy - fit.h / 2);
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  }
  function nodeScreens() { return ringNodes.map(n => toScreen(n.x, n.y, n.z)); }

  // pointer: particles move away from the cursor; drag/tilt turns the field
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  let tiltX = 0, tiltY = 0, tx = 0, ty = 0, mouseOn = 0;
  addEventListener('pointermove', e => {
    ndc.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) { root.worldToLocal(hit); U.uMouse.value.copy(hit); }
    tx = ndc.x * .18; ty = ndc.y * .12; mouseOn = e.pointerType === 'mouse' ? 1 : .7;
  }, { passive: true });
  addEventListener('pointerleave', () => { mouseOn = 0; });
  addEventListener('touchend', () => { mouseOn = 0; }, { passive: true });
  addEventListener('resize', () => { resize(); if (current) show(current); });

  let fade = 1, fadeT = 1, spinBoost = 0, spinT = 0, spinAcc = 0;
  function setFade(f) { fadeT = f; }

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let raf = 0, running = true;
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), .05);
    U.uTime.value += dt;
    if (mixT < 1) {
      mixT = Math.min(1, (performance.now() - morphStart) / 1000 / morphDur);
      U.uMix.value = mixT;
      if (mixT >= 1 && onArrive) { const cb = onArrive; onArrive = null; cb(); }
    } else U.uMix.value = 1;
    U.uDrift.value += ((kind === 'core' ? .05 : kind === 'ring' ? .03 : kind === 'echo' ? .006 : .012) - U.uDrift.value) * .05;
    U.uMouseOn.value += (mouseOn - U.uMouseOn.value) * .08;
    tiltX += (tx - tiltX) * .05; tiltY += (ty - tiltY) * .05;
    spinBoost += (spinT - spinBoost) * .06; spinAcc += dt * spinBoost * 3.2;
    const spin = kind === 'core' ? U.uTime.value * .12 : 0;
    root.rotation.y = tiltX + (kind === 'echo' ? Math.sin(U.uTime.value * .25) * .12 : spinAcc) + (kind === 'core' ? Math.sin(spin) * .35 : kind === 'ring' ? Math.sin(U.uTime.value * .15) * .12 : 0);
    root.rotation.x = -tiltY * (kind === 'image' ? .4 : 1);
    echoTarget = kind === 'echo' && mixT >= .85 ? 1 : 0;
    U.uEcho.value += (echoTarget - U.uEcho.value) * .06;
    U.uThink.value += (spinT - U.uThink.value) * .08;
    fade += (Math.max(fadeT, Math.min(1, U.uVoice.value * 2.2)) - fade) * .08; U.uFade.value = fade;
    dust.rotation.y = U.uTime.value * .01;
    renderer.render(scene, camera);
  }
  frame();
  document.addEventListener('visibilitychange', () => { running = !document.hidden; clock.getDelta(); });

  // first frame: particles start as a wide cloud and gather
  for (let i = 0; i < N; i++) { A[i * 3] = (R[i * 4] - .5) * vw * 1.6; A[i * 3 + 1] = (R[i * 4 + 1] - .5) * vh * 1.6; A[i * 3 + 2] = (R[i * 4 + 2] - .5) * 8; CA[i * 3] = CA[i * 3 + 1] = CA[i * 3 + 2] = .2; }
  B.set(A); CB.set(CA); mixT = 1;

  return { show, screenRect, echoFit() { return current && current.kind === 'echo' ? lastEchoFit : null; }, nodeScreens, setFade, voice(v) { U.uVoice.value += (v - U.uVoice.value) * .35; }, think(b) { spinT = b ? 1 : 0; if (!b) setTimeout(() => { spinAcc = spinAcc % (Math.PI * 2); }, 1500); }, get kind() { return kind; }, root, camera };
}
