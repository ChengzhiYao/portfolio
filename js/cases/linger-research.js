/* Linger · Growing a personality — charts for the twin experiment (vanilla SVG, no deps).
   Data: scripts/divergence.ts in the Linger repo (real engine, 5 identical twins, standardized battery every 3 days). */
(() => {
  const DATA = {"days":[3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,63,66,69,72,75,78,81,84,87,90],"s":{"A":{"anx":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34],"avo":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34],"reach":[0.636,0.636,0.636,0.636,0.636,0.636,0.636,0.636,0.636,0.636,0.765,0.852,0.884,0.897,0.903,0.907,0.91,0.912,0.914,0.915,0.915,0.916,0.915,0.915,0.915,0.915,0.915,0.915,0.915,0.915],"init":[49.8,49.5,49.1,48.4,47.6,47,46.4,46.1,45.8,45.5,47.8,50.8,53.6,56.2,58.2,59.5,60.4,61,61.4,61.7,62,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1],"blame":[0.462,0.462,0.462,0.462,0.462,0.462,0.462,0.462,0.462,0.462,0.46,0.455,0.449,0.44,0.432,0.423,0.412,0.4,0.388,0.376,0.366,0.358,0.352,0.346,0.342,0.339,0.336,0.333,0.33,0.327]},"A2":{"anx":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34],"avo":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34],"reach":[0.757,0.842,0.876,0.891,0.9,0.905,0.909,0.912,0.914,0.916,0.916,0.917,0.918,0.919,0.919,0.92,0.92,0.921,0.921,0.921,0.921,0.921,0.921,0.92,0.92,0.92,0.92,0.919,0.919,0.919],"init":[51.1,53.9,56.5,58.3,59.6,60.5,61.1,61.5,61.8,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1],"blame":[0.46,0.455,0.449,0.44,0.432,0.423,0.412,0.399,0.387,0.375,0.363,0.352,0.339,0.327,0.316,0.304,0.292,0.279,0.267,0.255,0.245,0.237,0.231,0.225,0.22,0.217,0.214,0.211,0.208,0.205]},"B":{"anx":[0.35,0.35,0.36,0.37,0.38,0.38,0.39,0.39,0.4,0.4,0.41,0.41,0.42,0.42,0.43,0.43,0.44,0.44,0.44,0.45,0.45,0.46,0.46,0.46,0.46,0.46,0.45,0.45,0.45,0.43],"avo":[0.35,0.36,0.37,0.38,0.39,0.4,0.4,0.41,0.41,0.42,0.42,0.43,0.43,0.43,0.44,0.44,0.45,0.45,0.45,0.46,0.46,0.46,0.46,0.46,0.45,0.45,0.45,0.45,0.44,0.43],"reach":[0.644,0.639,0.638,0.541,0.362,0.271,0.238,0.22,0.215,0.207,0.207,0.202,0.204,0.203,0.202,0.201,0.201,0.2,0.2,0.199,0.199,0.202,0.201,0.201,0.204,0.204,0.201,0.201,0.205,0.202],"init":[49.4,47.8,46.2,43.9,41.8,40.5,39.6,39,38.6,38.3,38,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9],"blame":[0.462,0.462,0.467,0.473,0.48,0.483,0.491,0.494,0.501,0.504,0.511,0.515,0.522,0.525,0.533,0.536,0.543,0.546,0.549,0.557,0.56,0.567,0.57,0.573,0.576,0.579,0.578,0.581,0.584,0.582]},"C":{"anx":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34],"avo":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34,0.34],"reach":[0.652,0.652,0.652,0.588,0.429,0.313,0.27,0.249,0.236,0.228,0.223,0.219,0.217,0.215,0.214,0.213,0.212,0.211,0.21,0.21,0.209,0.207,0.206,0.206,0.206,0.205,0.205,0.205,0.205,0.204],"init":[49.5,48.4,47.2,45.4,43,41.3,40.2,39.4,38.8,38.5,38.2,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9,37.9],"blame":[0.462,0.462,0.462,0.463,0.466,0.619,0.622,0.626,0.629,0.632,0.635,0.638,0.641,0.644,0.647,0.65,0.653,0.656,0.659,0.662,0.665,0.668,0.671,0.674,0.677,0.68,0.683,0.686,0.689,0.692]},"D":{"anx":[0.35,0.37,0.39,0.4,0.42,0.43,0.45,0.47,0.49,0.49,0.49,0.51,0.51,0.53,0.55,0.55,0.56,0.56,0.57,0.57,0.57,0.57,0.57,0.57,0.56,0.55,0.55,0.55,0.54,0.54],"avo":[0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35,0.35],"reach":[0.774,0.836,0.878,0.897,0.906,0.915,0.919,0.923,0.927,0.928,0.929,0.93,0.932,0.935,0.938,0.938,0.94,0.94,0.942,0.942,0.942,0.942,0.941,0.941,0.94,0.939,0.939,0.939,0.937,0.937],"init":[51.2,53.9,56.3,58.2,59.5,60.4,61,61.4,61.7,62,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1,62.1],"blame":[0.46,0.467,0.476,0.477,0.486,0.488,0.496,0.504,0.514,0.514,0.512,0.521,0.519,0.525,0.531,0.528,0.529,0.526,0.528,0.525,0.522,0.519,0.516,0.513,0.51,0.502,0.499,0.496,0.489,0.486]}}};
  const ZH = (document.documentElement.lang || '').startsWith('zh');
  const TW = [
    { k: 'A', name: ZH ? 'A · 被好好对待' : 'A · cared for', c: '#338ced' },
    { k: 'A2', name: ZH ? 'A′ · 和 A 一样(对照)' : 'A′ · same as A (control)', c: '#8a8a94', dash: '4 4' },
    { k: 'B', name: ZH ? 'B · 被冷落' : 'B · neglected', c: '#e76624' },
    { k: 'C', name: ZH ? 'C · 被挑剔' : 'C · criticized', c: '#00a888' },
    { k: 'D', name: ZH ? 'D · 忽冷忽热' : 'D · hot & cold', c: '#d28e05' },
  ];
  const M = {
    reach: { label: ZH ? '难过时会找人' : 'Reaches out when hurting', lo: 0, hi: 1, fmt: (v) => Math.round(v * 100) + '%' },
    anx: { label: ZH ? '依恋焦虑' : 'Attachment anxiety', lo: 0.3, hi: 0.6, fmt: (v) => v.toFixed(2) },
    avo: { label: ZH ? '依恋回避' : 'Attachment avoidance', lo: 0.3, hi: 0.5, fmt: (v) => v.toFixed(2) },
    init: { label: ZH ? '主动性(性格,0–100)' : 'Initiative (trait, 0–100)', lo: 30, hi: 70, fmt: (v) => v.toFixed(0) },
    blame: { label: ZH ? '先怪自己' : 'Blames herself first', lo: 0, hi: 0.8, fmt: (v) => v.toFixed(2) },
  };
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

  function line(host) {
    let W = 1180, H = 460, L = 52, R = 170, T = 18, B = 40; let metric = host.dataset.metric || 'reach'; let small = false;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'rx-svg', role: 'img' }); host.querySelector('.rx-plot').appendChild(svg);
    const tip = host.querySelector('.rx-tip');
    const days = DATA.days; const x = (d) => L + (d - days[0]) / (days[days.length - 1] - days[0]) * (W - L - R);
    // narrow screens: a compact canvas so the type stays readable; names move to the legend below
    const fit = () => { small = host.clientWidth < 640; [W, H, L, R] = small ? [420, 340, 40, 34] : [1180, 460, 52, 170]; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
    const lg = document.createElement('div'); lg.className = 'rx-legend rx-legend--lines'; lg.innerHTML = TW.map((t) => `<span><i style="background:${t.c}"></i>${t.k === 'A2' ? 'A′' : t.k} · ${t.name.split(' · ')[1]}</span>`).join(''); host.querySelector('.rx-plot').after(lg);
    function draw() {
      fit(); svg.innerHTML = ''; const m = M[metric]; const y = (v) => T + (1 - (v - m.lo) / (m.hi - m.lo)) * (H - T - B);
      svg.setAttribute('aria-label', m.label + (ZH ? ':五个同卵双胞胎 90 天的变化' : ' over 90 days for five identical twins'));
      // the washout band: days 60–90, same ordinary life for everyone
      el('rect', { x: x(60), y: T, width: x(90) - x(60), height: H - T - B, class: 'rx-band' }, svg);
      const bl = el('text', { x: x(75), y: H - B - 10, class: 'rx-bandlbl', 'text-anchor': 'middle' }, svg); bl.textContent = ZH ? '所有人过同样的普通日子' : 'same ordinary life for all';
      for (let i = 0; i <= 4; i++) { const v = m.lo + (m.hi - m.lo) * i / 4, yy = y(v); el('line', { x1: L, x2: W - R, y1: yy, y2: yy, class: i ? 'rx-grid' : 'rx-axis' }, svg); const t = el('text', { x: L - 8, y: yy + 4, class: 'rx-tick', 'text-anchor': 'end' }, svg); t.textContent = m.fmt(v); }
      for (const d of (small ? [3, 60, 90] : [3, 30, 60, 90])) { const t = el('text', { x: x(d), y: H - B + 20, class: 'rx-tick', 'text-anchor': 'middle' }, svg); t.textContent = (ZH ? '第' + d + '天' : (small ? 'd' : 'day ') + d); }
      const ends = [];
      for (const t of TW) { const vs = DATA.s[t.k][metric]; const pts = vs.map((v, i) => `${x(days[i]).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
        el('polyline', { points: pts, class: 'rx-line', stroke: t.c, ...(t.dash ? { 'stroke-dasharray': t.dash } : {}) }, svg); ends.push({ t, y: y(vs[vs.length - 1]) }); }
      // direct labels at the line ends, nudged apart so they don't collide
      ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
      for (const e of ends) { const t = el('text', { x: W - R + 8, y: e.y + 4, class: 'rx-end' }, svg); t.textContent = e.t.k === 'A2' ? 'A′' : e.t.k; t.setAttribute('fill', '#efefef');
        if (!small) el('rect', { x: W - R + 22, y: e.y - 1, width: 14, height: 2, fill: e.t.c }, svg); if (!small) { const nm = el('text', { x: W - R + 40, y: e.y + 4, class: 'rx-endname' }, svg); nm.textContent = e.t.name.split(' · ')[1]; } }
      const cross = el('line', { y1: T, y2: H - B, class: 'rx-cross', opacity: 0 }, svg);
      const hit = el('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' }, svg);
      hit.addEventListener('pointermove', (ev) => { const r = svg.getBoundingClientRect(); const px = (ev.clientX - r.left) / r.width * W; let i = 0, best = 1e9; days.forEach((d, j) => { const dd = Math.abs(x(d) - px); if (dd < best) { best = dd; i = j; } });
        cross.setAttribute('x1', x(days[i])); cross.setAttribute('x2', x(days[i])); cross.setAttribute('opacity', 1);
        tip.innerHTML = (ZH ? `<b>第 ${days[i]} 天</b>` : `<b>Day ${days[i]}</b>`) + TW.map((t) => `<div><i style="background:${t.c}"></i>${t.name}<span>${m.fmt(DATA.s[t.k][metric][i])}</span></div>`).join('');
        tip.style.opacity = 1; const hr = host.getBoundingClientRect(); tip.style.left = Math.min(hr.width - 250, Math.max(0, ev.clientX - hr.left + 16)) + 'px'; tip.style.top = (ev.clientY - hr.top - 20) + 'px'; });
      hit.addEventListener('pointerleave', () => { cross.setAttribute('opacity', 0); tip.style.opacity = 0; });
      // table view (accessibility)
      const tb = host.querySelector('.rx-table'); if (tb) { const pick = [0, 9, 19, 29]; tb.innerHTML = `<thead><tr><th>${m.label}</th>${pick.map((i) => (ZH ? `<th>第 ${days[i]} 天</th>` : `<th>Day ${days[i]}</th>`)).join('')}</tr></thead><tbody>` + TW.map((t) => `<tr><td>${t.name}</td>${pick.map((i) => `<td>${m.fmt(DATA.s[t.k][metric][i])}</td>`).join('')}</tr>`).join('') + '</tbody>'; }
    }
    host.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { metric = b.dataset.m; host.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    draw(); let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  }
  function bars(host) {
    const rows = JSON.parse(host.dataset.rows); const max = Number(host.dataset.max || 100);
    const fmt = (v) => (host.dataset.dec ? Number(v).toFixed(Number(host.dataset.dec)) : v);
    host.innerHTML = rows.map((r) => `<div class="rx-brow"><span class="rx-blbl">${r.l}</span><div class="rx-btrack">${r.v.map((v, i) => `<div class="rx-bar ${['', 'is-b', 'is-c'][i] ?? 'is-b'}" style="--w:${v / max * 100}%" title="${r.k[i]}: ${fmt(v)}${host.dataset.unit || ''}"><span>${fmt(v)}${host.dataset.unit || ''}</span></div>`).join('')}</div></div>`).join('');
  }
  const go = () => { document.querySelectorAll('.rx-chart[data-kind="line"]').forEach(line); document.querySelectorAll('.rx-bars').forEach(bars); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
