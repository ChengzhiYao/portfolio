// A universe you fly through. Every project is a nebula of particles that
// resolves into its real screen as the camera arrives. The start is a
// particle smart-speaker that listens. Everything shivers with your voice.
import * as THREE from '../js/vendor/three.module.min.js';

const VS = /* glsl */`
attribute vec3 aA; attribute vec3 aB; attribute vec3 aCA; attribute vec3 aCB; attribute vec4 aR; attribute float aK;
uniform float uMix, uTime, uSize, uPR, uScatter, uDrift, uVoice;
uniform vec3 uMouse; uniform float uMouseOn;
uniform float uEcho, uThink; uniform vec3 uEchoC, uEchoN, uEchoB;
varying vec3 vC; varying float vA; varying float vB;
float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
void main(){
  float k = clamp(uMix*1.25 - aR.w*.25, 0., 1.);
  float e = ease(k);
  vec3 p = mix(aA, aB, e);
  float burst = sin(k*3.14159);
  vec3 dir = normalize(aR.xyz - .5 + 1e-4);
  p += dir * burst * uScatter * (0.6 + aR.w);
  float t = uTime*.6 + aR.w*40.;
  p += vec3(sin(t+aR.x*6.), cos(t*.8+aR.y*6.), sin(t*.7+aR.z*6.)) * (uDrift + uVoice*.22) * (.4+aR.x);
  p += dir * uVoice * .35 * aR.y;
  vB = 1.;
  if (uEcho > .001) {
    if (aK > .5 && aK < 1.5) {
      vec3 q = p - uEchoC; float ang = atan(dot(q, uEchoB), q.x);
      float sweep = pow(.5 + .5 * cos(ang - uTime * 5.5), 12.);
      p = uEchoC + q * (1. + uVoice * .12 * uEcho);
      vB = 1. + uEcho * (sweep * uThink * 4. + uVoice * 2.6 + .3 * sin(uTime * 1.4 + ang * 2.));
    } else if (aK > 2.5 && aK < 3.5) {
      vec3 q = p - uEchoC; float tt = fract(uTime * .34 + aR.w);
      p = uEchoC + q * (1. + tt * (1.3 + uVoice * 1.6)) + uEchoN * tt * (.4 + uVoice * .6);
      vB = (1. - tt) * (1. - tt) * (.22 + uVoice * 3.2 + uThink * .7) * uEcho;
    } else if (aK > 3.5) {
      vB = 1. + uEcho * (.4 * sin(uTime * 1.1) + uVoice * 1.2);
    } else {
      vec3 q = p - uEchoC; q -= uEchoN * dot(q, uEchoN);
      p += normalize(q + 1e-4) * uVoice * .09 * uEcho * (.5 + aR.x);
    }
  }
  vec4 wp = modelMatrix * vec4(p, 1.);
  vec2 d = wp.xy - uMouse.xy; float dl = length(d);
  float near = smoothstep(4., 0., abs(wp.z - uMouse.z));
  wp.xy += normalize(d+1e-4) * smoothstep(1.1, 0., dl) * .42 * uMouseOn * near;
  wp.z  += smoothstep(1.1, 0., dl) * .5 * uMouseOn * near;
  vec4 mv = viewMatrix * wp;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPR * (.55 + aR.y*.9) * (9. / -mv.z) * (.85 + .35 * min(vB, 2.5)) * (1. + uVoice * .5);
  vC = mix(aCA, aCB, e) * (1. + uVoice * .6);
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
attribute float aR; uniform float uTime, uPR, uVoice; varying float vA;
void main(){
  vec3 p = position; p.y += sin(uTime*.1 + aR*30.)*.15;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_Position = projectionMatrix*mv;
  gl_PointSize = (1. + aR*1.6) * uPR * (14./-mv.z) * (1. + uVoice*.8);
  vA = (.18 + aR*.4) * smoothstep(90., 20., -mv.z);
}`;
const DUST_FS = /* glsl */`varying float vA; void main(){ vec2 c=gl_PointCoord-.5; if(length(c)>.5) discard; gl_FragColor=vec4(.85,.82,.75,vA*smoothstep(.5,.0,length(c))); }`;

const GOLD = new THREE.Color('#D9BE72'), WHITE = new THREE.Color('#EDEDEF'), DIM = new THREE.Color('#5A5A66');

export function createScene(canvas, { mobile, reduce }) {
  const small = () => mobile || innerWidth < 760;
  const N = mobile ? 9000 : 20000;
  const NC = mobile ? 2600 : 7000;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  const PR = Math.min(devicePixelRatio || 1, mobile ? 1.75 : 1.6);
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 400);
  camera.position.set(0, 0, 10);

  const S = {
    uTime: { value: 0 }, uPR: { value: PR }, uVoice: { value: 0 }, uMouse: { value: new THREE.Vector3(999, 999, 0) }, uMouseOn: { value: 0 },
    uThink: { value: 0 }, uEchoC: { value: new THREE.Vector3() }, uEchoN: { value: new THREE.Vector3(0, 1, 0) }, uEchoB: { value: new THREE.Vector3(0, 0, 1) },
  };
  function material(own) {
    return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...S, uMix: { value: 1 }, uSize: { value: mobile ? 2.3 : 2.0 }, uScatter: { value: 0 }, uDrift: { value: .02 }, uFade: { value: 1 }, uEcho: { value: 0 }, ...own } });
  }
  function buffers(n) {
    const g = new THREE.BufferGeometry();
    const A = new Float32Array(n * 3), B = new Float32Array(n * 3), CA = new Float32Array(n * 3), CB = new Float32Array(n * 3), R = new Float32Array(n * 4), K = new Float32Array(n);
    for (let i = 0; i < n * 4; i++) R[i] = Math.random();
    g.setAttribute('position', new THREE.BufferAttribute(B, 3));
    g.setAttribute('aA', new THREE.BufferAttribute(A, 3)); g.setAttribute('aB', new THREE.BufferAttribute(B, 3));
    g.setAttribute('aCA', new THREE.BufferAttribute(CA, 3)); g.setAttribute('aCB', new THREE.BufferAttribute(CB, 3));
    g.setAttribute('aR', new THREE.BufferAttribute(R, 4)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1));
    return { g, A, B, CA, CB, R, K, n };
  }

  const D = 10;
  let W = 1, H = 1, vw = 1, vh = 1;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    vh = 2 * D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); vw = vh * camera.aspect;
  }
  resize();

  const M = buffers(N);
  const MU = material({ uEcho: { value: 0 } });
  const main = new THREE.Points(M.g, MU); main.frustumCulled = false; scene.add(main);

  const DN = mobile ? 1600 : 4200;
  const dpos = new Float32Array(DN * 3), dr = new Float32Array(DN);
  for (let i = 0; i < DN; i++) { dpos[i * 3] = (Math.random() - .5) * 90; dpos[i * 3 + 1] = (Math.random() - .5) * 50; dpos[i * 3 + 2] = 30 - Math.random() * 300; dr[i] = Math.random(); }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); dgeo.setAttribute('aR', new THREE.BufferAttribute(dr, 1));
  const dust = new THREE.Points(dgeo, new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, uniforms: { uTime: S.uTime, uPR: S.uPR, uVoice: S.uVoice }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false; scene.add(dust);

  let stations = [], avoid = [];
  const stationPos = i => new THREE.Vector3(i === 0 ? 0 : Math.sin(i * 1.15) * 6.5, i === 0 ? 0 : Math.cos(i * .8) * 2.4, -i * 18);
  function screenOffset(st) {
    if (small()) return st.kind === 'echo' ? [0, -vh * .02] : [0, vh * (st.kind === 'ring' ? .14 : .2)];
    if (st.kind === 'echo') return [0, 0];
    if (st.kind === 'ring') return [vw * .14, vh * .02];
    return ({ right: [vw * .2, 0], left: [-vw * .2, 0], center: [0, vh * .16], high: [vw * .16, vh * .12] })[st.comp] || [vw * .2, 0];
  }
  function fitSize(aspect, st) {
    if (small()) { const w = Math.min(vw * .86, vh * .44 * aspect); return [w, w / aspect]; }
    const lim = st.comp === 'center' ? [vw * .44, vh * .42] : st.comp === 'high' ? [vw * .34, vh * .48] : [vw * .38, vh * .6];
    let w = lim[0], h = w / aspect; if (h > lim[1]) { h = lim[1]; w = h * aspect; }
    return [w, h];
  }
  function camPoint(i) {
    const st = stations[i] || { kind: 'image', comp: 'right' };
    const p = stationPos(i), [sx, sy] = screenOffset(st);
    return { pos: new THREE.Vector3(p.x - sx, p.y - sy, p.z + D), look: new THREE.Vector3(p.x - sx, p.y - sy, p.z) };
  }

  const cache = new Map();
  function sample(img, key, floor = .06) {
    if (cache.has(key)) return cache.get(key);
    const cw = 240, ch = Math.max(20, Math.round(cw * img.height / img.width));
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data;
    const cum = new Float32Array(cw * ch); let acc = 0;
    for (let p = 0; p < cw * ch; p++) { const l = (d[p * 4] * .3 + d[p * 4 + 1] * .59 + d[p * 4 + 2] * .11) / 255; acc += floor + l * l; cum[p] = acc; }
    const r = { d, cum, acc, cw, ch, aspect: cw / ch };
    cache.set(key, r); return r;
  }
  function textCanvas(lines, { gold = false } = {}) {
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 560;
    const g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = gold ? '#D9BE72' : '#EDEDEF'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ls = lines.split('\n');
    const fs = Math.min(150, Math.floor(520 / ls.length * .78), Math.floor(1700 / Math.max(...ls.map(l => l.length))));
    g.font = `italic 400 ${fs}px "Instrument Serif", serif`;
    ls.forEach((l, k) => g.fillText(l, cv.width / 2, cv.height / 2 + (k - (ls.length - 1) / 2) * fs * 1.08));
    return cv;
  }
  const loadImage = src => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = src; });

  const clusters = new Map();
  function fillCluster(c, smp, st) {
    const { d, cum, acc, cw, ch } = smp, b = c.buf, R = b.R;
    const [w, h] = fitSize(smp.aspect, st); c.fit = { w, h };
    for (let i = 0; i < b.n; i++) {
      const target = R[i * 4] * acc;
      let lo = 0, hi = cum.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < target) lo = m + 1; else hi = m; }
      const px = lo % cw, py = (lo / cw) | 0;
      const r = d[lo * 4] / 255, gg = d[lo * 4 + 1] / 255, bl = d[lo * 4 + 2] / 255, l = r * .3 + gg * .59 + bl * .11;
      b.B[i * 3] = ((px + R[i * 4 + 1] - .5) / cw - .5) * w; b.B[i * 3 + 1] = -((py + R[i * 4 + 2] - .5) / ch - .5) * h; b.B[i * 3 + 2] = (l - .5) * .4;
      const boost = .6 + l * .75;
      b.CB[i * 3] = Math.min(1, r * boost + .05); b.CB[i * 3 + 1] = Math.min(1, gg * boost + .045); b.CB[i * 3 + 2] = Math.min(1, bl * boost + .03);
      const a = R[i * 4 + 3] * Math.PI * 2, rr = Math.pow(R[i * 4], .55) * Math.max(w, h) * .62, tw = rr * .9;
      b.A[i * 3] = Math.cos(a + tw) * rr; b.A[i * 3 + 1] = Math.sin(a + tw) * rr * .55; b.A[i * 3 + 2] = (R[i * 4 + 2] - .5) * 2.2;
      b.CA[i * 3] = .5 * (.5 + r); b.CA[i * 3 + 1] = .42 * (.5 + gg); b.CA[i * 3 + 2] = .25 * (.5 + bl);
    }
    for (const n of ['aA', 'aB', 'aCA', 'aCB']) b.g.attributes[n].needsUpdate = true;
  }
  async function ensureCluster(st, i) {
    let c = clusters.get(st.key);
    if (!c) {
      const buf = buffers(NC);
      const pts = new THREE.Points(buf.g, material({ uMix: { value: 0 }, uFade: { value: 0 } }));
      pts.frustumCulled = false; scene.add(pts);
      c = { pts, buf, target: stationPos(i), fit: { w: 3, h: 2 }, st, ready: false };
      pts.position.copy(c.target);
      clusters.set(st.key, c);
      let smp;
      try {
        if (st.kind === 'image') smp = sample(await loadImage(st.src), st.src);
        else { if (document.fonts?.ready) await document.fonts.ready; smp = sample(textCanvas(st.text, st), 'txt:' + st.text, .002); }
      } catch { smp = sample(textCanvas(st.title || '·'), 'txt:' + st.title, .002); }
      c.smp = smp; fillCluster(c, smp, c.st); c.ready = true;
      return c;
    }
    const comp = c.st.comp; c.st = st; c.target = stationPos(i);
    if (c.ready && c.smp && comp !== st.comp) fillCluster(c, c.smp, st);
    return c;
  }

  let lastEchoFit = null, ringNodes = [];
  function echo() {
    const sm = small();
    const Hc = vh * (sm ? .3 : .4), Rr = Hc * (sm ? .44 : .41);
    const a = .42, ca = Math.cos(a), sa = Math.sin(a);
    const rot = (x, y, z) => [x, y * ca - z * sa, y * sa + z * ca];
    const out = new Float32Array(N * 3), col = new Float32Array(N * 3), kinds = new Float32Array(N), c = new THREE.Color();
    const y0 = -Hc * .55, y1 = Hc * .45, rows = sm ? 34 : 54, dy = (y1 - y0) / rows, R = M.R;
    const nBody = Math.floor(N * .56), nCap = Math.floor(N * .1), nRing = Math.floor(N * .12), nBase = Math.floor(N * .05);
    for (let i = 0; i < N; i++) {
      let x, y, z, k = 0;
      const u = R[i * 4], v = R[i * 4 + 1], w = R[i * 4 + 2];
      if (i < nBody) {
        const row = Math.floor(v * rows), th = Math.round(u * 96) / 96 * Math.PI * 2 + (row % 2) * Math.PI / 96;
        y = y0 + row * dy; x = Math.cos(th) * Rr; z = Math.sin(th) * Rr;
        const lit = .22 + .55 * Math.max(0, Math.cos(th - 1.9)) + (row / rows) * .15;
        c.copy(WHITE).lerp(GOLD, .25 + (row / rows) * .25).multiplyScalar(lit);
      } else if (i < nBody + nCap) {
        const r = Math.sqrt(u) * Rr * .86, th = v * Math.PI * 2;
        y = y1 + .01; x = Math.cos(th) * r; z = Math.sin(th) * r; c.copy(WHITE).multiplyScalar(.14 + w * .1);
      } else if (i < nBody + nCap + nRing) {
        const th = u * Math.PI * 2, r = Rr * (.9 + (v - .5) * .05);
        y = y1 + .02 + (w - .5) * .02; x = Math.cos(th) * r; z = Math.sin(th) * r; k = 1; c.copy(GOLD).lerp(WHITE, .2 * w).multiplyScalar(.8);
      } else if (i < nBody + nCap + nRing + nBase) {
        const th = u * Math.PI * 2, r = Rr * (1.02 + v * .12);
        y = y0 - .02; x = Math.cos(th) * r; z = Math.sin(th) * r; k = 4; c.copy(GOLD).multiplyScalar(.28 + w * .2);
      } else {
        const th = u * Math.PI * 2, r = Rr * .9;
        y = y1 + .03; x = Math.cos(th) * r; z = Math.sin(th) * r; k = 3; c.copy(GOLD).lerp(WHITE, .35);
      }
      const p = rot(x, y, z);
      out[i * 3] = p[0]; out[i * 3 + 1] = p[1]; out[i * 3 + 2] = p[2]; kinds[i] = k;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const rc = rot(0, y1 + .02, 0);
    S.uEchoC.value.set(rc[0], rc[1], rc[2]); S.uEchoN.value.set(0, ca, sa); S.uEchoB.value.set(0, -sa, ca);
    lastEchoFit = { cx: 0, cy: 0, z: 0, w: Rr * 2.4, h: Hc * 1.25 };
    return { pos: out, col, kinds, fit: lastEchoFit };
  }

  function ring(weights) {
    const sm = small(), P = stationPos(1);
    const out = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color(), R = M.R;
    const n = weights.length, rx = sm ? vw * .32 : vw * .24, ry = sm ? vw * .27 : vh * .22, tilt = .35;
    ringNodes = weights.map((w, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / n; return { x: P.x + Math.cos(a) * rx, y: P.y + Math.sin(a) * ry, z: P.z + Math.sin(a) * rx * tilt, w }; });
    const total = weights.reduce((t, w) => t + .35 + w, 0);
    let i = 0;
    ringNodes.forEach(nd => {
      const count = Math.floor(N * .78 * (.35 + nd.w) / total), rad = (sm ? .1 : .16) + nd.w * (sm ? .26 : .42);
      for (let j = 0; j < count && i < N; j++, i++) {
        const u = R[i * 4], v = R[i * 4 + 1], r = rad * Math.cbrt(R[i * 4 + 2]), th = u * Math.PI * 2, ph = Math.acos(2 * v - 1);
        out[i * 3] = nd.x + r * Math.sin(ph) * Math.cos(th); out[i * 3 + 1] = nd.y + r * Math.cos(ph); out[i * 3 + 2] = nd.z + r * Math.sin(ph) * Math.sin(th);
        c.copy(nd.w > .7 ? GOLD : WHITE).multiplyScalar(.35 + nd.w * .65); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
    });
    for (; i < N; i++) {
      const k = Math.floor(R[i * 4] * n), nd = ringNodes[k], nx = ringNodes[(k + 1) % n], t = R[i * 4 + 1], toC = R[i * 4 + 2] < .5;
      const x0 = toC ? P.x : nx.x, y0 = toC ? P.y : nx.y, z0 = toC ? P.z : nx.z;
      out[i * 3] = x0 + (nd.x - x0) * t; out[i * 3 + 1] = y0 + (nd.y - y0) * t; out[i * 3 + 2] = z0 + (nd.z - z0) * t;
      c.copy(toC && nd.w > .7 ? GOLD : DIM).multiplyScalar(toC ? .45 + nd.w * .4 : .35); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    return { pos: out, col };
  }

  let mixT = 1, morphStart = 0, onArrive = null, mainKind = null;
  function morphTo(t, cb) {
    const e = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, { A, B, CA, CB, R, K } = M;
    for (let i = 0; i < N; i++) {
      const w = e(Math.min(1, Math.max(0, mixT * 1.25 - R[i * 4 + 3] * .25)));
      for (let j = 0; j < 3; j++) { const q = i * 3 + j; A[q] += (B[q] - A[q]) * w; CA[q] += (CB[q] - CA[q]) * w; }
    }
    B.set(t.pos); CB.set(t.col);
    if (t.kinds) K.set(t.kinds); else K.fill(0);
    for (const n of ['aA', 'aB', 'aCA', 'aCB', 'aK']) M.g.attributes[n].needsUpdate = true;
    mixT = reduce ? 1 : 0; morphStart = performance.now(); onArrive = cb || null;
    if (reduce && cb) cb();
  }
  let current = null;
  function show(spec, cb) {
    current = spec; mainKind = spec.kind;
    const t = spec.kind === 'ring' ? ring(spec.weights) : echo();
    MU.uniforms.uScatter.value = .6;
    morphTo(t, () => cb && cb(t.fit || null));
  }

  let flight = 0, flightT = 0, activeIdx = 0;
  const curve = (pts, f) => {
    const i = Math.max(0, Math.min(pts.length - 2, Math.floor(f))), t = Math.min(1, f - i);
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const t2 = t * t, t3 = t2 * t;
    return new THREE.Vector3().addScaledVector(p0, -.5 * t3 + t2 - .5 * t).addScaledVector(p1, 1.5 * t3 - 2.5 * t2 + 1).addScaledVector(p2, -1.5 * t3 + 2 * t2 + .5 * t).addScaledVector(p3, .5 * t3 - .5 * t2);
  };
  let camPts = [], lookPts = [];
  function rebuildPath() { const cp = stations.map((_, i) => camPoint(i)); camPts = cp.map(c => c.pos); lookPts = cp.map(c => c.look); }

  const labelLayer = document.createElement('div'); labelLayer.className = 'space-labels'; labelLayer.setAttribute('aria-hidden', 'true'); document.body.appendChild(labelLayer);
  const labels = new Map();
  function labelFor(st) {
    let el = labels.get(st.key);
    if (!el) { el = document.createElement('span'); el.className = 'space-label'; labelLayer.appendChild(el); labels.set(st.key, el); }
    el.textContent = st.title || '';
    return el;
  }

  function setStations(list) {
    stations = list;
    rebuildPath();
    list.forEach((st, i) => { if (st.kind === 'image' || st.kind === 'text') { ensureCluster(st, i); if (st.title) labelFor(st); } });
    for (const [key, c] of clusters) if (!list.some(s => s.key === key)) { scene.remove(c.pts); clusters.delete(key); const l = labels.get(key); if (l) { l.remove(); labels.delete(key); } }
  }

  const v = new THREE.Vector3();
  function toScreen(x, y, z = 0) { v.set(x, y, z).project(camera); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H, v.z]; }
  function screenRect(fit) {
    const [x0, y0] = toScreen(fit.cx - fit.w / 2, fit.cy + fit.h / 2, fit.z || 0), [x1, y1] = toScreen(fit.cx + fit.w / 2, fit.cy - fit.h / 2, fit.z || 0);
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  }
  function nodeScreens() { return ringNodes.map(n => toScreen(n.x, n.y, n.z)); }

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  let tx = 0, ty = 0, tiltX = 0, tiltY = 0, mouseOn = 0, lastPointer = null;
  addEventListener('pointermove', e => { lastPointer = e; tx = (e.clientX / W * 2 - 1) * .35; ty = -(e.clientY / H * 2 - 1) * .22; mouseOn = e.pointerType === 'mouse' ? 1 : .7; }, { passive: true });
  addEventListener('pointerleave', () => { mouseOn = 0; });
  addEventListener('touchend', () => { mouseOn = 0; }, { passive: true });
  addEventListener('resize', () => { resize(); rebuildPath(); stations.forEach(st => { const c = clusters.get(st.key); if (c && c.smp) fillCluster(c, c.smp, st); }); if (current) show(current); });

  let fade = 1, fadeT = 1, spinT = 0;
  const clock = new THREE.Clock();
  const look = new THREE.Vector3();
  let running = true;
  function frame() {
    requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), .05);
    S.uTime.value += dt;
    if (mixT < 1) { mixT = Math.min(1, (performance.now() - morphStart) / 1900); if (mixT >= 1 && onArrive) { const cb = onArrive; onArrive = null; cb(); } }
    MU.uniforms.uMix.value = mixT;
    MU.uniforms.uDrift.value += ((mainKind === 'echo' ? .006 : .03) - MU.uniforms.uDrift.value) * .05;
    MU.uniforms.uEcho.value += ((mainKind === 'echo' && mixT >= .85 ? 1 : 0) - MU.uniforms.uEcho.value) * .06;
    S.uThink.value += (spinT - S.uThink.value) * .08;
    fade += (Math.max(fadeT, Math.min(1, S.uVoice.value * 2.2)) - fade) * .08;
    MU.uniforms.uFade.value = activeIdx <= 1 ? fade : .7;

    flight += (flightT - flight) * (reduce ? 1 : .085);
    if (camPts.length > 1) {
      const p = curve(camPts, flight), l = curve(lookPts, flight);
      tiltX += (tx - tiltX) * .05; tiltY += (ty - tiltY) * .05;
      camera.position.set(p.x + tiltX * 1.4, p.y + tiltY, p.z);
      look.set(l.x + tiltX * .4, l.y + tiltY * .3, l.z);
      camera.lookAt(look);
      camera.rotation.z += Math.sin((flight % 1) * Math.PI) * .03;
    }
    if (lastPointer && stations[activeIdx]) {
      plane.constant = -stationPos(activeIdx).z;
      ndc.set(lastPointer.clientX / W * 2 - 1, -(lastPointer.clientY / H) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) S.uMouse.value.copy(hit);
    }
    S.uMouseOn.value += (mouseOn - S.uMouseOn.value) * .08;

    stations.forEach((st, i) => {
      const c = clusters.get(st.key); if (!c) return;
      c.pts.position.lerp(c.target, .04);
      const dist = camera.position.distanceTo(c.pts.position);
      const u = c.pts.material.uniforms;
      const want = !c.ready ? 0 : Math.min(1, Math.max(.16, 1 - (dist - 11) / 24));
      u.uMix.value += (want - u.uMix.value) * .05;
      const vis = c.ready ? Math.min(1, Math.max(0, 1.3 - dist / 95)) : 0;
      u.uFade.value += ((i === activeIdx ? Math.max(fadeT, Math.min(1, S.uVoice.value * 2.2)) : .85) * vis - u.uFade.value) * .08;
      u.uDrift.value = .012 + (1 - u.uMix.value) * .08;
      c.pts.rotation.y = (1 - u.uMix.value) * S.uTime.value * .15;
      const el = labels.get(st.key);
      if (el) {
        const [sx, sy, sz] = toScreen(c.pts.position.x - c.fit.w / 2, c.pts.position.y + c.fit.h / 2 + .35, c.pts.position.z);
        const depth = camera.position.z - c.pts.position.z;
        const ahead = i - activeIdx, inFlight = Math.abs(flightT - flight) > .08;
        const sc = Math.max(.35, Math.min(1.4, 16 / depth)), lw = (el._w || (el._w = el.offsetWidth || 200)) * sc;
        const hitsText = avoid.some(r => sx < r.right && sx + lw > r.left && sy > r.top - 10 && sy - 60 * sc < r.bottom);
        const vis2 = !hitsText && sz < 1 && depth > 13 && activeIdx > 0 && (ahead === 1 || (ahead === 2 && inFlight)) && dist < 100;
        el.style.opacity = vis2 ? Math.min(.9, 1.35 - dist / 75).toFixed(2) : 0;
        el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) scale(${Math.max(.35, Math.min(1.4, 16 / depth)).toFixed(3)})`;
        el.style.filter = `blur(${Math.max(0, (dist - 32) / 22).toFixed(1)}px)`;
      }
    });
    dust.rotation.y = S.uTime.value * .004;
    renderer.render(scene, camera);
  }
  frame();
  document.addEventListener('visibilitychange', () => { running = !document.hidden; clock.getDelta(); });

  for (let i = 0; i < N; i++) { M.A[i * 3] = (M.R[i * 4] - .5) * vw * 1.6; M.A[i * 3 + 1] = (M.R[i * 4 + 1] - .5) * vh * 1.6; M.A[i * 3 + 2] = (M.R[i * 4 + 2] - .5) * 8; M.CA[i * 3] = M.CA[i * 3 + 1] = M.CA[i * 3 + 2] = .2; }
  M.B.set(M.A); M.CB.set(M.CA);

  return {
    show, setStations, screenRect, nodeScreens,
    setFlight(f) { flightT = Math.max(0, Math.min(Math.max(0, stations.length - 1), f)); },
    setActive(i) { activeIdx = i; },
    setAvoid(list) { avoid = list || []; },
    echoFit() { return lastEchoFit; },
    setFade(f) { fadeT = f; },
    voice(x) { S.uVoice.value += (x - S.uVoice.value) * .35; },
    think(b) { spinT = b ? 1 : 0; },
    get kind() { return mainKind; },
  };
}
