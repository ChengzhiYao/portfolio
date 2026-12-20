/* journey.js — the homepage as one walk forward through five rooms.
   Scroll = move forward. Each room says one thing with a picture, not paragraphs. */
import * as THREE from './vendor/three.module.min.js';

const small = matchMedia('(max-width: 760px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

try { await Promise.race([Promise.all([document.fonts.load('300 210px Geist'), document.fonts.load('400 58px Geist'), document.fonts.load('400 30px "Geist Mono"')]), new Promise(r => setTimeout(r, 1800))]); } catch {}

const GAP = 80;                       // distance between rooms
const ROOM = [0, 1, 2, 3, 4].map(k => -k * GAP);
const VIEW = 15;                      // camera stands this far in front of a room

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.setClearColor(0x050507, 1);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x050507, 18, 95);
const camera = new THREE.PerspectiveCamera(small ? 62 : 50, 1, 0.1, 400);

function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();

/* ---------- helpers ---------- */
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function points(pos, col, sz, opacity = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: sz, map: dot, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  return new THREE.Points(g, m);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function cardTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const GOLD = new THREE.Color('#D4B86A'), WHITE = new THREE.Color('#F4F1EA'), PINK = new THREE.Color('#FF9FC2');

/* ---------- the road: dust you fly through ---------- */
{
  const n = small ? 2600 : 5200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 9 + Math.pow(Math.random(), .6) * 46;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r * .7; pos[i * 3 + 2] = 40 - Math.random() * (GAP * 4 + 120);
    const c = Math.random() < .18 ? GOLD : WHITE; const k = .25 + Math.random() * .5;
    col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
  }
  scene.add(points(pos, col, small ? .28 : .22, .9));
}

/* ---------- room 0: the name, made of particles that part as you walk in ---------- */
const name = (() => {
  const c = document.createElement('canvas'), W = 1200, H = 300; c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = '300 210px Geist, Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JESTAZ', W / 2, H / 2 + 8);
  const d = g.getImageData(0, 0, W, H).data, pts = [];
  const step = small ? 5 : 4;
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
  const n = pts.length, base = new Float32Array(n * 3), dir = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const sc = (small ? 9 : 17) / W;
  pts.forEach(([x, y], i) => {
    base[i * 3] = (x - W / 2) * sc; base[i * 3 + 1] = -(y - H / 2) * sc + (small ? 2.2 : 1.6); base[i * 3 + 2] = (Math.random() - .5) * .3;
    const a = Math.random() * Math.PI * 2; dir[i * 3] = Math.cos(a) * (1 + Math.random()); dir[i * 3 + 1] = Math.sin(a) * (1 + Math.random()); dir[i * 3 + 2] = 2 + Math.random() * 4;
    const c = Math.random() < .3 ? GOLD : WHITE; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  });
  const p = points(base.slice(), col, small ? .16 : .12); p.position.z = ROOM[0]; scene.add(p);
  return { p, base, dir };
})();

/* ---------- room 1: Linger at 00:13 — messages float, a moon, one bubble still typing ---------- */
const bubbles = (() => {
  const grp = new THREE.Group(); grp.position.z = ROOM[1]; scene.add(grp);
  const msg = [
    { t: 'still up?', who: 'mira', time: '00:13', x: -3.2, y: 3.2, z: 0, mine: false },
    { t: 'yeah. couldn\u2019t sleep', who: 'you', time: '00:14', x: 3.6, y: 1.4, z: -2, mine: true },
    { t: 'the subway smelled like rain today', who: 'mira', time: '00:15', x: -4.6, y: -.4, z: -4, mine: false },
    { t: 'typing\u2026', who: 'mira', time: '', x: -1.6, y: small ? -1.2 : -2.4, z: 1.5, mine: false, typing: true },
  ];
  const out = [];
  msg.forEach((m, i) => {
    const W = 760, H = m.typing ? 170 : 230;
    const tex = cardTex(W, H, (g, w, h) => {
      rr(g, 6, 6, w - 12, h - 12, 56); g.fillStyle = m.mine ? 'rgba(212,184,106,.92)' : 'rgba(26,22,30,.92)'; g.fill();
      g.lineWidth = 3; g.strokeStyle = m.mine ? 'rgba(255,236,190,.9)' : 'rgba(255,159,194,.55)'; g.stroke();
      g.fillStyle = m.mine ? '#1a1406' : '#F4F1EA';
      if (!m.typing) { g.font = '500 30px Geist, Arial'; g.globalAlpha = .65; g.fillText(`${m.who} \u00b7 ${m.time}`, 48, 66); g.globalAlpha = 1; }
      g.font = `400 ${m.typing ? 54 : 58}px Geist, Arial`; g.fillText(m.t, 48, m.typing ? 104 : 160);
    });
    const s = (small ? .0062 : .0078), mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * s, H * s), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    mesh.position.set(small ? m.x * .55 : m.x + 2.5, m.y + (small ? 1.6 : 1.4), m.z); grp.add(mesh); out.push({ mesh, y: m.y, i });
  });
  // moon
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), new THREE.MeshBasicMaterial({ color: 0xF1DEA4, transparent: true, opacity: .9 }));
  const bite = new THREE.Mesh(new THREE.CircleGeometry(2.0, 64), new THREE.MeshBasicMaterial({ color: 0x050507 }));
  moon.position.set(small ? 2.6 : 9, 6.4, -14); bite.position.set(moon.position.x + .95, 6.8, -13.9); grp.add(moon, bite);
  return { grp, out };
})();

/* ---------- room 2: sixteen drafts of one day — fifteen fly away, one stays ---------- */
const pages = (() => {
  const grp = new THREE.Group(); grp.position.z = ROOM[2]; scene.add(grp);
  const lines = ['07:10  walked Hades in the rain', '08:42  late train, read on the platform', '12:30  ate at her desk again', '15:05  boss moved the deadline', '19:20  cooked something new', '23:40  can\u2019t sleep'];
  const tex = cardTex(600, 780, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 26); g.fillStyle = '#F3EEE2'; g.fill();
    g.fillStyle = '#9a8f78'; g.font = '500 24px Geist Mono, monospace'; g.fillText('TODAY \u00b7 HER DAY', 44, 74);
    g.fillStyle = '#26221b'; g.font = '400 30px Geist, Arial';
    lines.forEach((l, i) => g.fillText(l, 44, 150 + i * 92));
    g.strokeStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(44, 172 + i * 92); g.lineTo(w - 44, 172 + i * 92); g.stroke(); }
  });
  const list = [];
  const S = small ? .8 : 1;
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2 * S, 5.46 * S), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide }));
    const a = (i - 7.5) * .075;
    const home = new THREE.Vector3(Math.sin(a) * 3 * S + (small ? 0 : 4.2), (small ? 2.6 : 2.0) + Math.cos(a * 2) * .1, -i * .06);
    m.position.copy(home); m.rotation.z = -a * .9; grp.add(m);
    const fly = new THREE.Vector3((Math.random() - .5) * 26, (Math.random() - .3) * 16, -6 - Math.random() * 18);
    list.push({ m, home, fly, rz: (Math.random() - .5) * 4, rx: (Math.random() - .5) * 3, keep: i === 15 });
  }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6.4 * S, 7.6 * S), new THREE.MeshBasicMaterial({ map: dot, color: 0xD4B86A, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(small ? 0 : 4.2, small ? 2.6 : 2.0, -1.2); grp.add(glow);
  return { list, glow };
})();

/* ---------- room 3: four doors, one per live product ---------- */
const DOORS = [
  { name: 'Linger', sub: 'AI companion', img: 'site-media/linger/linger-story-poster.jpg', href: 'projects/linger.html', side: -1, dz: 0 },
  { name: 'MystNight', sub: 'AI game host', img: 'site-media/mystnight/mystnight-story-poster.jpg', href: 'projects/mystnight.html', side: 1, dz: 0 },
  { name: 'Demon Rising', sub: 'Game on Steam', img: 'site-media/home/demon.jpg', href: 'demon-rising/index.html', side: -1, dz: -12 },
  { name: 'Lumifinch', sub: 'Learning for families', img: 'site-media/lumifinch/lumifinch-story-poster.jpg', href: 'projects/lumifinch.html', side: 1, dz: -12 },
];
const doors = (() => {
  const grp = new THREE.Group(); grp.position.z = ROOM[3] - 3; scene.add(grp);
  const W = 1024, H = 760, loader = new THREE.ImageLoader();
  return DOORS.map(d => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const paint = img => {
      g.fillStyle = '#0d0c10'; g.fillRect(0, 0, W, H);
      if (img) { const ih = 576, r = Math.max(W / img.width, ih / img.height), w = img.width * r, h = img.height * r; g.save(); rr(g, 0, 0, W, ih, 0); g.clip(); g.drawImage(img, (W - w) / 2, (ih - h) / 2, w, h); g.restore(); }
      g.fillStyle = '#F4F1EA'; g.font = '400 64px Geist, Arial'; g.fillText(d.name, 40, 664);
      g.fillStyle = 'rgba(244,241,234,.55)'; g.font = '400 30px Geist Mono, monospace'; g.fillText(d.sub.toUpperCase() + '  \u00b7  LIVE', 42, 718);
      g.fillStyle = '#D4B86A'; g.font = '400 48px Geist, Arial'; g.fillText('\u2192', W - 90, 668);
      tex.needsUpdate = true;
    };
    paint(null); loader.load(d.img, paint);
    const s = small ? .0042 : .0062;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * s, H * s), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(W * s, H * s)), new THREE.LineBasicMaterial({ color: 0xD4B86A, transparent: true, opacity: .35 }));
    const holder = new THREE.Group(); holder.add(mesh, edge);
    const x = d.side * (small ? 2.3 : (d.dz ? 10.5 : 5.2)), y = small ? (d.dz ? 1.2 : 4.6) : (d.dz ? 3.4 : 2.4);
    holder.position.set(x, y, small ? d.dz * .35 : d.dz); holder.rotation.y = small ? 0 : -d.side * .42;
    mesh.userData = d; grp.add(holder);
    return { holder, mesh, edge, d, hover: 0 };
  });
})();

/* ---------- room 4: a slow ring — the whole thing in one line ---------- */
const ring = (() => {
  const n = small ? 1400 : 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 7 + (Math.random() - .5) * 1.4 * Math.random();
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = (Math.random() - .5) * 1.2;
    const c = i % 3 === 0 ? PINK : GOLD; const k = .5 + Math.random() * .5; col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
  }
  const p = points(pos, col, small ? .14 : .11); p.position.set(0, 0, ROOM[4] - 6); scene.add(p); return p;
})();

/* ---------- scroll → walk ---------- */
const copy = [...document.querySelectorAll('.sc')];
const bars = [...document.querySelectorAll('#prog i')];
const hint = document.getElementById('hint');
let target = 0, cur = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
function readScroll() { const max = Math.max(1, document.documentElement.scrollHeight - innerHeight); target = clamp(scrollY / max, 0, 1); }
addEventListener('scroll', readScroll, { passive: true }); readScroll();
addEventListener('pointermove', e => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });

// u: 0..4 continuous; each room holds for a while, then you glide to the next
const hold = u => { const k = Math.floor(u), f = u - k; return k + sstep(.42, 1, f); };

/* ---------- doors: hover + click ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(-9, -9), tip = document.getElementById('tip');
let hot = null;
addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; });
addEventListener('click', e => {
  if (e.target.closest('a,button')) return;
  if (hot) location.href = hot.d.href;
});

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime();
  cur = reduce ? target : lerp(cur, target, .075);
  mx = lerp(mx, tmx, .05); my = lerp(my, tmy, .05);
  const u = cur * 4, e = hold(u);

  // camera: walk forward, a little sway
  camera.position.set(mx * 2.4 + Math.sin(e * 1.3) * .6, -my * 1.4 + .6, ROOM[0] + VIEW - e * GAP);
  camera.lookAt(mx * .8, .4 - my * .3, camera.position.z - 20);

  // copy: one idea on screen at a time
  copy.forEach((el, k) => {
    const d = e - k, o = 1 - clamp(Math.abs(d) * 2.6 - .15, 0, 1);
    el.style.opacity = o.toFixed(3);
    el.style.transform = (el.classList.contains('sc--mid') ? 'translateY(-50%) ' : '') + `translateY(${(d * -40).toFixed(1)}px)`;
    el.classList.toggle('on', o > .5);
  });
  bars.forEach((b, k) => b.style.setProperty('--f', clamp(e - k + 1, 0, 1).toFixed(3)));
  hint.style.opacity = (1 - clamp(e * 4, 0, 1)).toFixed(2);

  // room 0: name parts as you walk into it
  { const k = sstep(.05, .9, e), a = name.p.geometry.attributes.position.array, b = name.base, d = name.dir;
    for (let i = 0; i < a.length; i += 3) { a[i] = b[i] + d[i] * k * 9 + Math.sin(t * .7 + i) * .02; a[i + 1] = b[i + 1] + d[i + 1] * k * 6; a[i + 2] = b[i + 2] + d[i + 2] * k * 8; }
    name.p.geometry.attributes.position.needsUpdate = true; name.p.material.opacity = 1 - k * .85; }

  // room 1: messages arrive one by one and float
  { const local = e - 1;
    bubbles.out.forEach(o => { const show = sstep(-.9 + o.i * .16, -.55 + o.i * .16, local); o.mesh.material.opacity = show; o.mesh.position.y = o.y + Math.sin(t * .8 + o.i) * .12 - (1 - show) * .8; });
    const typing = bubbles.out[3]; typing.mesh.material.opacity *= .55 + .45 * Math.abs(Math.sin(t * 2.2)); }

  // room 2: fifteen drafts fly off, one page stays and glows
  { const k = sstep(-.7, -.1, e - 2);
    pages.list.forEach((p, i) => {
      if (p.keep) { p.m.position.lerpVectors(p.home, new THREE.Vector3(small ? 0 : 4.2, small ? 2.6 : 2.0, .6), k); p.m.rotation.z = lerp(p.m.rotation.z, 0, .1); p.m.scale.setScalar(1 + k * .12); return; }
      const ki = clamp(k * 1.25 - i * .012, 0, 1);
      p.m.position.lerpVectors(p.home, p.fly, ki * ki);
      p.m.rotation.set(p.rx * ki, 0, -((i - 7.5) * .075) * .9 + p.rz * ki);
      p.m.material.opacity = 1 - sstep(.45, 1, ki);
    });
    pages.glow.material.opacity = k * (.55 + .1 * Math.sin(t * 2)); }

  // room 3: doors open towards you; hover lifts one
  { const local = e - 3;
    ray.setFromCamera(ptr, camera);
    const near = Math.abs(local) < .6;
    const hits = near ? ray.intersectObjects(doors.map(d => d.mesh)) : [];
    hot = hits.length ? doors.find(d => d.mesh === hits[0].object) : null;
    canvas.style.cursor = hot ? 'pointer' : '';
    tip.style.opacity = hot ? 1 : 0; if (hot) tip.textContent = 'Open ' + hot.d.name + ' \u2192';
    doors.forEach((d, i) => {
      d.hover = lerp(d.hover, hot === d ? 1 : 0, .12);
      const show = sstep(-.95 + i * .08, -.45 + i * .08, local);
      d.mesh.material.opacity = show; d.edge.material.opacity = (.25 + d.hover * .6) * show;
      d.holder.scale.setScalar(.92 + show * .08 + d.hover * .05);
    }); }

  // room 4: ring turns
  ring.rotation.z = t * .05; ring.material.opacity = sstep(3.3, 4, e);

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

/* nav: "Work" walks you to the four doors */
document.querySelector('.top nav a[href="projects/linger.html"]')?.addEventListener('click', ev => {
  ev.preventDefault(); const max = document.documentElement.scrollHeight - innerHeight; scrollTo({ top: max * .75, behavior: reduce ? 'auto' : 'smooth' });
});
