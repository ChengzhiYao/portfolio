import { DIMS, WORKS, LENSES, WHY, PROOF, COMPANIES } from './catalog.js';

const $ = (s, r = document) => r.querySelector(s);
const byId = Object.fromEntries(WORKS.map(w => [w.id, w]));
const dimById = Object.fromEntries(DIMS.map(d => [d.id, d]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem('jy:' + k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem('jy:' + k, JSON.stringify(v)); } catch {} },
};

/* ------------------------------------------------------------------
   State: which "side" of me the visitor sees, and why.
   ------------------------------------------------------------------ */
let state = { lens: 'explore', order: LENSES.explore.order, dims: LENSES.explore.dims, why: null, company: null, reasons: {} };
let touched = false;

function lensState(lens, why, extra = {}) {
  const L = LENSES[lens] || LENSES.explore;
  return { lens, order: L.order, dims: L.dims, why, company: state.company, reasons: WHY[lens] || {}, ...extra };
}

/* Signals that need no AI: personal link, then where they came from. */
function initialState() {
  const q = new URLSearchParams(location.search);
  const slug = (q.get('for') || q.get('utm_campaign') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (slug && COMPANIES[slug]) {
    const [name, lens] = COMPANIES[slug];
    return { ...lensState(lens, { tag: `For ${name}`, text: `You came from a link I made for ${name}, so ${LENSES[lens].label.toLowerCase()} comes first.` }), company: name };
  }
  const lensParam = q.get('lens');
  if (lensParam && LENSES[lensParam]) return lensState(lensParam, { tag: 'Arranged for you', text: `Showing ${LENSES[lensParam].label.toLowerCase()} first.` });
  const saved = store.get('state');
  if (saved && LENSES[saved.lens]) return saved;
  const ref = document.referrer;
  if (/github\.com/i.test(ref)) return lensState('deseng', { tag: 'From GitHub', text: 'You came from GitHub, so the work that ships as code comes first.' });
  if (/linkedin\.com|lnkd\.in/i.test(ref)) return lensState('ai', { tag: 'From LinkedIn', text: 'You came from LinkedIn. Here is the AI product work most roles ask about first.' });
  return lensState('explore', null);
}

/* ------------------------------------------------------------------
   Hero + intent chips
   ------------------------------------------------------------------ */
const CHIP_LENSES = ['ai', 'product', 'deseng', 'systems', 'consumer'];
function renderChips() {
  $('#chips').innerHTML = CHIP_LENSES.map((k, i) =>
    `<button type="button" class="chip" style="--i:${i}" data-lens="${k}" aria-pressed="${state.lens === k}">${LENSES[k].label}</button>`).join('');
}

function swapText(el, html, cls = 'is-swap') {
  if (el.innerHTML === html) return;
  if (reduce) { el.innerHTML = html; return; }
  el.classList.add(cls);
  setTimeout(() => { el.innerHTML = html; el.classList.remove(cls); }, 280);
}

function renderHero() {
  const L = LENSES[state.lens] || LENSES.explore;
  const greet = state.company ? `Hi ${state.company} team. This page is arranged for you.` :
    state.why ? 'Rearranged around what you’re looking for.' : 'This page arranges itself around what you’re looking for.';
  $('#ctxText').textContent = greet;
  $('#ctx').classList.toggle('is-on', !!state.why);
  swapText($('#head'), L.head.map(t => `<span class="head__l">${t}</span>`).join(''));
  swapText($('#sub'), L.sub);
  $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.lens === state.lens)));
  const why = $('#why');
  if (state.why) {
    why.hidden = false;
    $('#whyTag').textContent = state.why.tag;
    $('#whyText').textContent = state.why.text;
  } else why.hidden = true;
  const ct = state.company ? `If you’re building something hard at ${state.company}, I’d love to talk.` : {
    ai: 'Building an AI product where the model’s decisions actually matter?',
    product: 'Looking for someone who owns the product call, not just the screens?',
    deseng: 'Need a designer who ships the code too?',
    systems: 'Building a high-stakes product that needs a real system?',
    consumer: 'Building something people come back to?',
  }[state.lens] || 'Building something where the design decisions are actually hard?';
  $('#ctLine').textContent = ct;
}
function $$(s, r = document) { return [...r.querySelectorAll(s)]; }

/* ------------------------------------------------------------------
   Skill map (SVG constellation)
   ------------------------------------------------------------------ */
const CX = 320, CY = 280, R1 = 128, R2 = 236;
const dimAngle = {};
DIMS.forEach((d, i) => { dimAngle[d.id] = -Math.PI / 2 + i * (Math.PI * 2 / DIMS.length); });

function projectAngles() {
  // each project sits near the skills it proves (circular mean), then
  // neighbours are pushed apart so labels never collide
  const pts = WORKS.map(w => {
    let x = 0, y = 0;
    for (const [d, v] of Object.entries(w.dims)) { const k = v * v; x += Math.cos(dimAngle[d]) * k; y += Math.sin(dimAngle[d]) * k; }
    return { id: w.id, a: Math.atan2(y, x) };
  });
  const min = (Math.PI * 2 / pts.length) * .82;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  for (let it = 0; it < 300; it++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = wrap(pts[j].a - pts[i].a);
      if (Math.abs(d) < min) { const push = (min - Math.abs(d)) / 2 * Math.sign(d || 1); pts[i].a -= push; pts[j].a += push; moved = true; }
    }
    if (!moved) break;
  }
  return Object.fromEntries(pts.map(p => [p.id, p.a]));
}

function renderMap() {
  const svg = $('#mapSvg');
  const pa = projectAngles();
  const pos = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  let links = '', dims = '', pjs = '';
  WORKS.forEach(w => {
    const [px, py] = pos(pa[w.id], R2);
    for (const [d, v] of Object.entries(w.dims)) {
      if (v < 2) continue;
      const [dx, dy] = pos(dimAngle[d], R1);
      links += `<line class="lk" data-d="${d}" data-p="${w.id}" x1="${dx.toFixed(1)}" y1="${dy.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}"/>`;
    }
    const anchor = Math.cos(pa[w.id]) > .25 ? 'start' : Math.cos(pa[w.id]) < -.25 ? 'end' : 'middle';
    const tx = px + Math.cos(pa[w.id]) * 14, ty = py + Math.sin(pa[w.id]) * 14 + 4;
    pjs += `<g class="pj" data-p="${w.id}" tabindex="0" role="button" aria-label="${w.title}"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}">${w.title.replace('The ', '').replace(' Memory Map', '').replace(' AI receptionist', '')}</text></g>`;
  });
  DIMS.forEach(d => {
    const [x, y] = pos(dimAngle[d.id], R1);
    dims += `<g class="dim" data-d="${d.id}" tabindex="0" role="button" aria-label="${d.label}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${d.short}</text></g>`;
  });
  svg.innerHTML = `<circle class="orbit" cx="${CX}" cy="${CY}" r="${R1}"/><circle class="orbit" cx="${CX}" cy="${CY}" r="${R2}"/>${links}
    <g class="me"><circle cx="${CX}" cy="${CY}" r="42"/><text x="${CX}" y="${CY + 5}" text-anchor="middle">Jestaz</text></g>${dims}${pjs}`;

  $('#mapList').innerHTML = DIMS.map(d => {
    const n = WORKS.filter(w => (w.dims[d.id] || 0) >= 2).length;
    return `<li><button type="button" data-d="${d.id}" aria-pressed="false"><i></i><b>${d.label}</b><small>${d.line} · ${n} projects</small><span class="meter"><span style="--w:0%"></span></span></button></li>`;
  }).join('');
}

function paintMap() {
  const top = new Set(state.order.slice(0, 3));
  const on = new Set(state.dims);
  $$('.dim').forEach(g => g.classList.toggle('is-on', on.has(g.dataset.d)));
  $$('.pj').forEach(g => { g.classList.toggle('is-top', top.has(g.dataset.p)); g.classList.toggle('is-dim', !state.order.includes(g.dataset.p)); });
  $$('.lk').forEach(l => { const hot = on.has(l.dataset.d) && state.order.slice(0, 4).includes(l.dataset.p); l.classList.toggle('is-hot', hot); l.classList.toggle('is-dim', !hot); });
  // how strongly the visible work proves each skill
  const shown = state.order.slice(0, 6).map(id => byId[id]);
  const max = 18;
  $$('#mapList button').forEach(b => {
    b.setAttribute('aria-pressed', String(on.has(b.dataset.d)));
    const s = shown.reduce((t, w) => t + (w.dims[b.dataset.d] || 0), 0);
    b.querySelector('.meter span').style.setProperty('--w', Math.min(100, Math.round(s / max * 100)) + '%');
  });
}

function hoverDim(d) {
  if (!d) { paintMap(); return; }
  $$('.lk').forEach(l => { const hot = l.dataset.d === d; l.classList.toggle('is-hot', hot); l.classList.toggle('is-dim', !hot); });
  $$('.pj').forEach(g => g.classList.toggle('is-dim', !(byId[g.dataset.p].dims[d] >= 2)));
}

function dimState(d) {
  const order = WORKS.filter(w => (w.dims[d] || 0) >= 1).sort((a, b) => (b.dims[d] || 0) - (a.dims[d] || 0) || state.order.indexOf(a.id) - state.order.indexOf(b.id)).map(w => w.id);
  const lensFor = { product: 'product', ux: 'consumer', systems: 'systems', ai: 'ai', eng: 'deseng', research: 'product' }[d];
  const L = LENSES[lensFor];
  return { ...state, lens: lensFor, order, dims: [d], reasons: WHY[lensFor] || {}, why: { tag: dimById[d].label, label: dimById[d].label.toLowerCase(), text: `Projects that best prove ${dimById[d].label.toLowerCase()}, strongest first. ${dimById[d].line}` }, head: L.head };
}

/* ------------------------------------------------------------------
   Work grid with FLIP recomposition
   ------------------------------------------------------------------ */
function mediaHTML(w) {
  const m = w.media;
  if (m.video) return `<video muted loop playsinline preload="none" poster="${m.poster}" src="${m.video}"></video>`;
  if (m.img) return `<img loading="lazy" decoding="async" src="${m.img}" alt="${w.title} screenshot"/>`;
  if (m.gates) return `<div class="gates">${m.gates.map(g => `<span>${g}</span>`).join('<i>→</i>')}</div>`;
  return `<p>${m.text}</p>`;
}

function renderCards() {
  $('#grid').innerHTML = WORKS.map(w => `
    <article class="card" id="w-${w.id}" data-id="${w.id}">
      <a class="card__media ${w.media.text || w.media.gates ? 'card__media--text' : ''}" href="${w.href}" tabindex="-1" aria-hidden="true">${mediaHTML(w)}</a>
      <div class="card__body">
        <span class="card__kick">${w.kicker} · ${w.year}</span>
        <h3 class="card__title">${w.title}</h3>
        <p class="card__line">${w.line}</p>
        <span class="card__metric">${w.metric}</span>
        <p class="card__why" hidden></p>
        <div class="card__dims">${Object.entries(w.dims).filter(([, v]) => v >= 2).map(([d]) => `<span>${dimById[d].short}</span>`).join('')}</div>
        <div class="card__acts">
          <a class="primary" href="${w.href}">Case study →</a>
          ${w.live ? `<a href="${w.live}" target="_blank" rel="noopener">Live ↗</a>` : ''}
          <button type="button" data-more="${w.id}">More like this</button>
        </div>
      </div>
    </article>`).join('');
}

function layoutCards(animate) {
  const grid = $('#grid');
  const cards = $$('.card', grid);
  const first = animate && !reduce ? new Map(cards.map(c => [c, c.getBoundingClientRect()])) : null;
  const rest = WORKS.map(w => w.id).filter(id => !state.order.includes(id));
  const seq = [...state.order, ...rest];
  seq.forEach((id, i) => {
    const c = $('#w-' + id);
    c.classList.toggle('is-lead', i === 0);
    c.classList.toggle('is-rest', i >= state.order.length);
    const why = (state.reasons || {})[id];
    const p = c.querySelector('.card__why');
    p.hidden = !why || i >= state.order.length;
    p.textContent = why || '';
    grid.appendChild(c);
  });
  $('#workTitleText').textContent = state.lens === 'explore' && !state.why ? 'Shipped products, not mockups.' :
    `${state.order.length} projects for ${state.why && state.why.label ? state.why.label : state.why && /^For /.test(state.why.tag) ? state.why.tag.replace(/^For /, '') : LENSES[state.lens].label}, strongest first.`;
  if (!first) return;
  cards.forEach(c => {
    const a = first.get(c), b = c.getBoundingClientRect();
    const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01) return;
    c.animate([{ transformOrigin: 'top left', transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transformOrigin: 'top left', transform: 'none' }],
      { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
  });
}

function renderProof() {
  const items = [...PROOF].sort((a, b) => (b.k.includes(state.lens) ? 1 : 0) - (a.k.includes(state.lens) ? 1 : 0));
  $('#proof').innerHTML = items.map(p => `<div class="${p.k.includes(state.lens) || state.lens === 'explore' ? '' : 'is-off'}"><b>${p.t}</b><span>${p.s}</span></div>`).join('');
}

/* ------------------------------------------------------------------
   Apply a new state = the page recomposes
   ------------------------------------------------------------------ */
function apply(next, { animate = true, scroll = false } = {}) {
  state = next;
  store.set('state', { lens: state.lens, order: state.order, dims: state.dims, why: state.why, company: state.company, reasons: state.reasons });
  renderHero(); paintMap(); layoutCards(animate); renderProof();
  if (scroll) $('#work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}

function reset() {
  touched = true;
  apply({ ...lensState('explore', null), company: null });
}

/* More like this: rerank by shared tags and skills */
function moreLike(id) {
  const base = byId[id];
  const score = w => w.tags.filter(t => base.tags.includes(t)).length * 2 + Object.keys(w.dims).filter(d => (base.dims[d] || 0) >= 2 && w.dims[d] >= 2).length;
  const order = [id, ...WORKS.filter(w => w.id !== id).map(w => [w.id, score(w)]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).map(x => x[0])];
  apply({ ...state, order, dims: Object.keys(base.dims).filter(d => base.dims[d] >= 3), reasons: {}, why: { tag: `More like ${base.title}`, label: `work like ${base.title}`, text: `Work that shares its strengths: ${Object.keys(base.dims).filter(d => base.dims[d] >= 2).map(d => dimById[d].short).join(', ')}.` } }, { scroll: true });
}

/* ------------------------------------------------------------------
   Free-text ask → AI picks from my real projects (never writes claims)
   ------------------------------------------------------------------ */
const KW = {
  ai: /\b(ai|llm|agent|model|genai|ml|voice|chat|assistant|copilot|rag|eval|safety|guardrail|prompt)/i,
  product: /\b(product manager|pm\b|product owner|po\b|roadmap|growth|strategy|launch|monetiz|business)/i,
  deseng: /\b(design engineer|front.?end|react|next\.?js|swift|prototype|code|engineer|developer)/i,
  systems: /\b(design system|token|component|enterprise|b2b|bank|fintech|finance|dashboard|saas|regulat|health|insurance|legal)/i,
  consumer: /\b(game|gaming|consumer|social|music|video|creator|entertain|mobile app)/i,
};
function localCurate(q) {
  const words = q.toLowerCase().match(/[a-z0-9.+#-]{3,}/g) || [];
  let lens = 'explore', best = 0;
  for (const [k, re] of Object.entries(KW)) { const m = (q.match(new RegExp(re.source, 'gi')) || []).length; if (m > best) { best = m; lens = k; } }
  const scored = WORKS.map(w => {
    const hay = (w.tags.join(' ') + ' ' + w.line + ' ' + w.kicker).toLowerCase();
    return [w.id, words.reduce((s, x) => s + (hay.includes(x) ? 1 : 0), 0) + (LENSES[lens].order.includes(w.id) ? .5 : 0) - LENSES[lens].order.indexOf(w.id) * .01];
  }).sort((a, b) => b[1] - a[1]);
  return { lens, picks: scored.filter(s => s[1] > .4).slice(0, 6).map(s => s[0]) };
}

async function ask(q) {
  q = q.trim().slice(0, 280);
  if (!q) return;
  touched = true;
  const form = $('#ask');
  form.classList.add('is-busy');
  let res = null, source = 'ai';
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 9000);
    const r = await fetch('/api/curate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q }), signal: ctrl.signal });
    clearTimeout(t);
    if (r.ok) res = await r.json();
  } catch {}
  if (!res || !Array.isArray(res.picks) || !res.picks.length) { res = localCurate(q); source = 'local'; }
  form.classList.remove('is-busy');
  const lens = LENSES[res.lens] ? res.lens : 'explore';
  const picks = res.picks.filter(id => byId[id]);
  const order = [...new Set([...picks, ...LENSES[lens].order])];
  apply({ ...lensState(lens, { tag: source === 'ai' ? 'Picked by AI' : 'Matched', label: `“${q.length > 40 ? q.slice(0, 40) + '…' : q}”`, text: `For “${q}”. ${source === 'ai' ? 'The AI only chose and ordered my real projects; it wrote nothing here.' : 'Matched against my real projects.'}` }), order }, { scroll: true });
}

/* ------------------------------------------------------------------
   Wiring
   ------------------------------------------------------------------ */
function wire() {
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    touched = true; hideNudge();
    const k = b.dataset.lens;
    if (state.lens === k && state.why && !state.company) return reset();
    apply(lensState(k, { tag: LENSES[k].label, text: `You picked ${LENSES[k].label.toLowerCase()}, so that work comes first.` }));
  });
  $('#ask').addEventListener('submit', e => { e.preventDefault(); hideNudge(); ask($('#askInput').value); });
  $('#whyReset').addEventListener('click', reset);
  $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-more]'); if (b) { touched = true; moreLike(b.dataset.more); } });

  const svg = $('#mapSvg');
  const pickDim = d => { touched = true; apply(dimState(d), { scroll: false }); };
  svg.addEventListener('click', e => {
    const d = e.target.closest('.dim'); if (d) return pickDim(d.dataset.d);
    const p = e.target.closest('.pj'); if (p) flash(p.dataset.p);
  });
  svg.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  svg.addEventListener('pointerover', e => { const d = e.target.closest('.dim'); if (d && matchMedia('(hover:hover)').matches) hoverDim(d.dataset.d); });
  svg.addEventListener('pointerout', e => { if (e.target.closest('.dim')) hoverDim(null); });
  $('#mapList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickDim(b.dataset.d); });
  $('#mapList').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && matchMedia('(hover:hover)').matches) hoverDim(b.dataset.d); });
  $('#mapList').addEventListener('pointerout', () => hoverDim(null));

  // videos: play on hover (desktop) or when mostly visible (touch)
  const hover = matchMedia('(hover:hover)').matches;
  $$('.card video').forEach(v => {
    if (hover) {
      const c = v.closest('.card');
      c.addEventListener('pointerenter', () => v.play().catch(() => {}));
      c.addEventListener('pointerleave', () => v.pause());
    }
  });
  if (!hover && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; e.intersectionRatio > .6 ? v.play().catch(() => {}) : v.pause(); }), { threshold: [0, .6] });
    $$('.card video').forEach(v => io.observe(v));
  }

  // mobile: floating button to jump back to the intent chips
  const fab = $('#fab');
  const io2 = new IntersectionObserver(es => fab.classList.toggle('is-on', !es[0].isIntersecting), { threshold: 0 });
  io2.observe($('#intent'));
  fab.addEventListener('click', () => { $('#intent').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => $('#askInput').focus({ preventScroll: true }), 500); });

  // gentle nudge if the visitor hasn't told us anything
  $('#nudge .nudge__x').addEventListener('click', hideNudge);
  setTimeout(() => { if (!touched && !state.why && !store.get('nudged')) { $('#nudge').hidden = false; store.set('nudged', true); setTimeout(hideNudge, 9000); } }, 12000);
}
function hideNudge() { $('#nudge').hidden = true; }

function flash(id) {
  const c = $('#w-' + id);
  c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  c.classList.add('is-flash'); setTimeout(() => c.classList.remove('is-flash'), 1600);
}

/* boot */
state = initialState();
renderChips(); renderMap(); renderCards(); wire();
renderHero(); paintMap(); layoutCards(false); renderProof();
