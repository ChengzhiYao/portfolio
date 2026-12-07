import { DIMS, WORKS, LENSES, WHY, COMPANIES } from './catalog.js';
import { createScene } from './scene.js';
import { createAttention, TOPICS, tagText } from './attention.js';
import { createVoice, voiceSupported } from './voice.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = Object.fromEntries(WORKS.map(w => [w.id, w]));
const dimById = Object.fromEntries(DIMS.map(d => [d.id, d]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem('jy:' + k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem('jy:' + k, JSON.stringify(v)); } catch {} },
};
const STILL = id => ({ linger: 1, mystnight: 1, bitez: 1, director: 1, demon: 1, rag: 1, meridian: 1, mechapro: 1, a11y: 1, gather: 1 }[id] ? `media/${id}.jpg` : null);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const OPTS = ['ai', 'product', 'deseng', 'systems', 'consumer'];
const PHRASE = { ai: 'AI product design', product: 'product management', deseng: 'design engineering', systems: 'design systems & enterprise', consumer: 'consumer apps & games', explore: '' };
const SUGGEST = ['AI product design', 'voice agents', 'design engineering', 'a founding designer', 'agent UX for healthcare', 'design systems'];

/* split text into words that arrive one by one */
function split(el) {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p; frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
    });
  };
  walk(el);
}

/* ------------------------------------------------------------------
   State: which side of me this visitor sees, and why
   ------------------------------------------------------------------ */
function lensState(lens, why, extra = {}) {
  const L = LENSES[lens] || LENSES.explore;
  return { lens, order: L.order, dims: L.dims, why, company: null, reasons: WHY[lens] || {}, want: PHRASE[lens], free: false, ...extra };
}
function initialState() {
  const q = new URLSearchParams(location.search);
  const slug = (q.get('for') || q.get('utm_campaign') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (slug && COMPANIES[slug]) {
    const [name, lens] = COMPANIES[slug];
    return lensState(lens, { tag: `for ${name}`, text: `you came from a link made for ${name}` }, { company: name });
  }
  const lp = q.get('lens');
  if (lp && LENSES[lp]) return lensState(lp, { tag: LENSES[lp].label.toLowerCase(), text: 'from your link' });
  const saved = store.get('state');
  if (saved && LENSES[saved.lens]) return saved;
  const ref = document.referrer;
  if (/github\.com/i.test(ref)) return lensState('deseng', { tag: 'from GitHub', text: 'work that ships as code first' });
  if (/linkedin\.com|lnkd\.in/i.test(ref)) return lensState('ai', { tag: 'from LinkedIn', text: 'the AI product work most roles ask about' });
  return lensState('explore', null);
}
let state = initialState();

/* ------------------------------------------------------------------
   Build the stops
   ------------------------------------------------------------------ */
function projectStop(w) {
  const sec = document.createElement('section');
  sec.className = 'stop pj'; sec.id = 's-' + w.id; sec.dataset.kind = 'project'; sec.dataset.id = w.id;
  sec.innerHTML = `<div class="col">
      <p class="meta fade"><b class="n">01</b><span>${esc(w.kicker)} · ${w.year}</span></p>
      <h2 data-split>${esc(w.title)}</h2>
      <p class="line fade">${esc(w.line)}</p>
      <p class="metric fade">${esc(w.metric)}</p>
      <p class="why fade" hidden></p>
      <p class="go fade">
        <a href="${w.href}">Read the case study →</a>
        ${w.live ? `<a href="${w.live}" target="_blank" rel="noopener">Use it live ↗</a>` : ''}
        <button type="button" class="muted" data-more="${w.id}">more like this</button>
      </p>
    </div>`;
  return sec;
}
const stopsEl = $('#stops');
const rulesEl = $('#s-rules');
WORKS.forEach(w => stopsEl.insertBefore(projectStop(w), rulesEl));
$$('[data-split]').forEach(split);
$$('.pj .line, .pj .metric').forEach(el => { el.setAttribute('data-split', ''); split(el); });
$$('.pj .line .w, .pj .metric .w').forEach(w => { const t = tagText(w.textContent)[0]; if (t) w.dataset.t = t; });

/* the six sides, as words floating on the particle ring */
const sidesEl = $('#sides');
sidesEl.innerHTML = DIMS.map(d => `<button type="button" data-d="${d.id}" aria-label="Rearrange around ${d.label}">${d.label}<small>${WORKS.filter(w => (w.dims[d.id] || 0) >= 2).length} projects</small></button>`).join('');

/* intent words under the sentence */
$('#opts').innerHTML = OPTS.map(k => `<span role="button" tabindex="0" data-lens="${k}">${LENSES[k].label}</span>`).join('<i>·</i>');

/* ------------------------------------------------------------------
   Scene
   ------------------------------------------------------------------ */
const canvas = $('#gl');
let scene = null;
try { scene = createScene(canvas, { mobile, reduce }); } catch (e) { console.warn(e); canvas.remove(); document.documentElement.classList.add('no-gl'); }
const real = $('#real');
const ghostTitle = $('#ghost');
const whisperEl = $('#whisper');
let whisperTimer = 0;
function whisper(html, ms = 5200) {
  clearTimeout(whisperTimer);
  whisperEl.innerHTML = html; whisperEl.classList.add('is-on');
  whisperTimer = setTimeout(() => whisperEl.classList.remove('is-on'), ms);
}
const att = createAttention(WORKS, { onShift: ({ top }) => {
  if (!state.why && top.length) $('#arr').innerHTML = `following what you linger on — <b>${top.map(([k]) => esc(TOPICS[k].label)).join(' · ')}</b>`;
  bend('shift'); think();
} });

/* the path bends: everything you haven't seen yet is reordered by what you're drawn to */
function bend(why) {
  if (!active || active.dataset.kind !== 'project') return;
  if (att.strength < 1.2) return;
  const after = [];
  let n = active.nextElementSibling;
  while (n && n.dataset.kind === 'project') { after.push(n); n = n.nextElementSibling; }
  const unseen = after.filter(s => !att.seen.has(s.dataset.id));
  if (unseen.length < 2) return;
  const before = unseen[0].dataset.id;
  const ranked = [...unseen].sort((x, y) => att.score(y.dataset.id) - att.score(x.dataset.id) + (after.indexOf(x) - after.indexOf(y)) * .01);
  let ref = active;
  ranked.forEach(s => { ref.after(s); ref = s; });
  const next = ranked[0];
  const reason = att.reasonFor(next.dataset.id);
  next.dataset.because = reason || '';
  renumber();
  if (next.dataset.id !== before && reason) whisper(`you keep coming back to <b>${esc(reason)}</b> — the path ahead just changed · next: <b>${esc(byId[next.dataset.id].title)}</b> ↓`);
}
function renumber() {
  const ids = $$('#stops .pj').map(s => s.dataset.id);
  ids.forEach((id, i) => { const s = $('#s-' + id); s.querySelector('.n').textContent = String(i + 1).padStart(2, '0'); s.dataset.comp = 'abcd'[i % 4]; });
  $('#toc').innerHTML = [['s-intro', '00', 'start'], ['s-sides', '—', 'six sides'], ...ids.map((id, i) => ['s-' + id, String(i + 1).padStart(2, '0'), byId[id].title]), ['s-rules', '—', 'how I work'], ['s-contact', '→', 'contact']]
    .map(([id, n, t]) => `<a href="#${id}"><b>${esc(t)}</b><span>${n}</span></a>`).join('');
  if (active) $$('#toc a').forEach(a => a.classList.toggle('is-on', a.hash === '#' + active.id));
}

/* AI reads the trail (not the words on screen) and re-orders what's ahead */
let lastThink = 0, thinking = false;
async function think(force) {
  const now = performance.now();
  if (thinking || (!force && now - lastThink < 15000) || att.strength < 1.5) return;
  thinking = true; lastThink = now;
  try {
    const r = await fetch('/api/curate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ signals: att.signals() }) });
    if (r.ok) {
      const res = await r.json();
      const picks = (res.picks || []).filter(id => byId[id] && !att.seen.has(id));
      if (picks.length && active && active.dataset.kind === 'project') {
        let ref = active;
        picks.forEach(id => { const s = $('#s-' + id); if (s && s !== active) { ref.after(s); ref = s; } });
        renumber();
        $('#s-' + picks[0]).dataset.because = 'AI';
        whisper(`AI read how you’ve been browsing — <b>${esc(att.top(2).map(([k]) => TOPICS[k].label).join(' + '))}</b> — and re-ordered what’s ahead`);
      }
    }
  } catch {}
  thinking = false;
}

function weights() {
  const shown = state.order.slice(0, 5).map(id => byId[id]).filter(Boolean);
  const live = att.dims(), lmax = Math.max(1, ...Object.values(live));
  return DIMS.map(d => {
    const s = shown.reduce((t, w) => t + (w.dims[d.id] || 0), 0) / 15;
    return Math.min(1, (state.dims.includes(d.id) ? .55 : 0) + s * .6 + (live[d.id] || 0) / lmax * .35);
  });
}

let active = null, revealTimer = 0;
const COMP = { a: 'right', b: 'left', c: 'center', d: 'high' };
function showStop(sec) {
  if (!sec || active === sec) return;
  active = sec;
  $$('.stop').forEach(s => s.classList.toggle('is-in', s === sec));
  $$('#toc a').forEach(a => a.classList.toggle('is-on', a.hash === '#' + sec.id));
  hideReal();
  sidesEl.classList.toggle('is-off', sec.dataset.kind !== 'sides');
  const isPj = sec.dataset.kind === 'project';
  att.enter(isPj ? sec.dataset.id : null);
  ghostTitle.textContent = isPj ? byId[sec.dataset.id].title : '';
  ghostTitle.dataset.comp = isPj ? sec.dataset.comp : '';
  if (isPj && sec.dataset.because) {
    const b = sec.dataset.because;
    whisper(b === 'AI' ? 'picked for you from how you’ve been browsing' : `here because you spent time on <b>${esc(b)}</b>`, 4200);
    sec.dataset.because = '';
  }
  if (isPj) setTimeout(() => { if (active === sec) bend('dwell'); }, 7000);
  if (!scene) return;
  const k = sec.dataset.kind;
  if (k === 'intro') scene.show({ kind: 'core' });
  else if (k === 'sides') { paintSides(); scene.show({ kind: 'ring', weights: weights() }); }
  else if (k === 'project') {
    const w = byId[sec.dataset.id], src = STILL(w.id), comp = COMP[sec.dataset.comp];
    if (src) scene.show({ kind: 'image', src, title: w.title, comp }, fit => { if (active === sec && fit) revealReal(w, fit); });
    else scene.show({ kind: 'text', text: w.media.gates ? w.media.gates.join('\n') : w.media.text, gold: !!w.media.gates, comp });
  }
  else if (k === 'rules') scene.show({ kind: 'text', text: 'Code\ndecides.', gold: true });
  else if (k === 'contact') scene.show({ kind: 'text', text: state.company ? `Hi,\n${state.company}.` : 'Let’s\ntalk.', gold: true });
}

function revealReal(w, fit) {
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => {
    const r = scene.screenRect(fit);
    Object.assign(real.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    if (w.media.video) real.innerHTML = `<video src="${w.media.video}" poster="${STILL(w.id)}" muted loop playsinline autoplay></video>`;
    else real.innerHTML = `<img src="${STILL(w.id)}" alt="">`;
    const v = real.querySelector('video');
    if (v) { v.play().catch(() => {}); let told = false; v.addEventListener('timeupdate', () => { if (!told && v.currentTime > 6) { told = true; att.watched(w.id); } }); }
    requestAnimationFrame(() => real.classList.add('is-on'));
    scene.setFade(.28);
  }, 250);
}
function hideReal() { scene && scene.setFade(1); clearTimeout(revealTimer); real.classList.remove('is-on'); const v = real.querySelector('video'); if (v) setTimeout(() => v.pause(), 800); }

/* side words follow their particle clusters */
function paintSides() {
  const ws = weights();
  $$('#sides button').forEach((b, i) => {
    const w = ws[i];
    b.style.fontSize = `${Math.round((mobile ? 15 : 22) + w * (mobile ? 13 : 32))}px`;
    b.classList.toggle('is-hot', w > .7);
  });
}
function trackSides() {
  requestAnimationFrame(trackSides);
  if (!scene || sidesEl.classList.contains('is-off')) return;
  const pts = scene.nodeScreens();
  $$('#sides button').forEach((b, i) => {
    const p = pts[i]; if (!p) return;
    const maxX = innerWidth - b.offsetWidth - (mobile ? 22 : 150);
    const x = Math.max(12, Math.min(maxX, p[0] - b.offsetWidth / 2));
    b.style.transform = `translate(${x.toFixed(1)}px, ${(p[1] - b.offsetHeight / 2).toFixed(1)}px)`;
  });
}
trackSides();

/* ------------------------------------------------------------------
   Apply state = the site recomposes
   ------------------------------------------------------------------ */
function apply(next, { go = false } = {}) {
  state = next;
  store.set('state', state);
  const rest = WORKS.map(w => w.id).filter(id => !state.order.includes(id));
  const seq = [...state.order, ...rest];
  seq.forEach(id => {
    const sec = $('#s-' + id);
    stopsEl.insertBefore(sec, rulesEl);
    const why = (state.reasons || {})[id];
    const p = sec.querySelector('.why'); p.hidden = !why; p.textContent = why || '';
  });
  renumber();
  if (document.activeElement !== want) setWant(state.want || '');
  $$('#opts span').forEach(s => s.classList.toggle('is-on', s.dataset.lens === state.lens && !state.free && !!state.why));
  $('#arr').innerHTML = state.why ? `arranged <b>${esc(state.why.tag)}</b> — ${esc(state.why.text)} <button type="button" id="arrReset">see it neutral</button>`
    : 'nothing tailored yet — tell the site what you’re looking for';
  const ctEl = $('#ctLine'); ctEl.textContent = state.company ? `If you’re building something hard at ${state.company}, let’s talk.` : 'Let’s build the hard part.'; split(ctEl);
  paintSides();
  if (active && scene && active.dataset.kind === 'sides') scene.show({ kind: 'ring', weights: weights() });
  if (active && scene && active.dataset.kind === 'contact') { const a = active; active = null; showStop(a); }
  if (go) setTimeout(() => $('#s-' + seq[0]).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 160);
}

/* ------------------------------------------------------------------
   The sentence is the input
   ------------------------------------------------------------------ */
const want = $('#want'), ghost = $('#wantGhost');
function fitWant() { ghost.textContent = want.value || want.placeholder || ' '; want.style.setProperty('--ww', (ghost.offsetWidth + 6) + 'px'); }
// when nothing is known yet, the blank types its own suggestions
let sugI = 0, sugTimer = 0;
function typeSuggestions() {
  clearTimeout(sugTimer);
  if (reduce) { want.placeholder = SUGGEST[0]; fitWant(); return; }
  const word = SUGGEST[sugI++ % SUGGEST.length]; let k = 0, dir = 1;
  const step = () => {
    if (want.value || document.activeElement === want) { want.placeholder = ''; fitWant(); sugTimer = setTimeout(step, 600); return; }
    k += dir; want.placeholder = word.slice(0, k); fitWant();
    if (dir > 0 && k >= word.length) { dir = -1; sugTimer = setTimeout(step, 1700); return; }
    if (dir < 0 && k <= 0) { sugTimer = setTimeout(typeSuggestions, 350); return; }
    sugTimer = setTimeout(step, dir > 0 ? 70 : 28);
  };
  step();
}
function setWant(t) { want.value = t; fitWant(); }
want.addEventListener('input', fitWant);
want.addEventListener('focus', () => { want.dataset.before = want.value; });
want.addEventListener('pointerup', () => { if (want.value === want.dataset.before) want.select(); });
want.addEventListener('blur', () => { if (!want.value.trim()) setWant(want.dataset.before || ''); });
want.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); const q = want.value.trim(); want.blur(); if (q && q !== want.dataset.before) ask(q); }
  if (e.key === 'Escape') { setWant(want.dataset.before || ''); want.blur(); }
});
// typing anywhere on the first screen writes into the sentence
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === ' ' || document.activeElement === want) return;
  if (/INPUT|TEXTAREA|BUTTON|A/.test(document.activeElement?.tagName || '') && document.activeElement !== document.body) return;
  if (!active || active.id !== 's-intro') return;
  e.preventDefault();
  want.focus(); want.dataset.before = want.value; want.value = e.key; fitWant();
});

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
  const L = LENSES[lens];
  const scored = WORKS.map(w => {
    const hay = (w.tags.join(' ') + ' ' + w.line + ' ' + w.kicker).toLowerCase();
    return [w.id, words.reduce((s, x) => s + (hay.includes(x) ? 1 : 0), 0) + (L.order.includes(w.id) ? .5 : 0) - Math.max(0, L.order.indexOf(w.id)) * .01];
  }).sort((a, b) => b[1] - a[1]);
  return { lens, picks: scored.filter(s => s[1] > .4).slice(0, 6).map(s => s[0]) };
}
async function ask(q) {
  q = q.replace(/\s+/g, ' ').trim().slice(0, 280);
  if (!q) return;
  att.asked(q);
  $('#askLine').classList.add('is-busy');
  let res = null, by = 'ai';
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 13000);
    const r = await fetch('/api/curate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, signals: att.signals() }), signal: ctrl.signal });
    clearTimeout(t);
    if (r.ok) res = await r.json();
  } catch {}
  if (!res || !Array.isArray(res.picks) || !res.picks.length) { res = localCurate(q); by = 'match'; }
  $('#askLine').classList.remove('is-busy');
  const lens = LENSES[res.lens] ? res.lens : 'explore';
  const order = [...new Set([...res.picks.filter(id => byId[id]), ...LENSES[lens].order])];
  apply({ ...lensState(lens, { tag: `for “${q.length > 48 ? q.slice(0, 48) + '…' : q}”`, text: by === 'ai' ? 'AI chose and ordered my real projects; it wrote none of the words' : 'matched against my real projects' }), order, want: q, free: true }, { go: true });
}

/* ------------------------------------------------------------------
   Wiring
   ------------------------------------------------------------------ */
$('#opts').addEventListener('click', e => {
  const s = e.target.closest('[data-lens]'); if (!s) return;
  const k = s.dataset.lens;
  apply(lensState(k, { tag: LENSES[k].label.toLowerCase(), text: 'you picked it, so that work comes first' }), { go: true });
});
$('#opts').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.click(); });
document.addEventListener('click', e => {
  if (e.target.id === 'arrReset') { apply(lensState('explore', null)); return; }
  const m = e.target.closest('[data-more]'); if (m) moreLike(m.dataset.more);
});
sidesEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset.d;
  const order = WORKS.filter(w => (w.dims[d] || 0) >= 1).sort((a, b2) => (b2.dims[d] || 0) - (a.dims[d] || 0)).map(w => w.id);
  const lens = { product: 'product', ux: 'consumer', systems: 'systems', ai: 'ai', eng: 'deseng', research: 'product' }[d];
  apply({ ...lensState(lens, { tag: dimById[d].label.toLowerCase(), text: 'the work that proves it best, strongest first' }), order, dims: [d], want: dimById[d].label.replace('Ships in code', 'design engineering').replace('AI behavior design','AI product design'), free: true }, { go: true });
});
function moreLike(id) {
  att.moreLike(id);
  const base = byId[id];
  const score = w => w.tags.filter(t => base.tags.includes(t)).length * 2 + Object.keys(w.dims).filter(d => (base.dims[d] || 0) >= 2 && w.dims[d] >= 2).length;
  const order = [id, ...WORKS.filter(w => w.id !== id).map(w => [w.id, score(w)]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).map(x => x[0])];
  apply({ ...state, order, reasons: {}, free: true, want: `work like ${base.title}`, why: { tag: `like ${base.title}`, text: 'projects that share its strengths' } }, { go: true });
}

// which stop is on screen
const io = new IntersectionObserver(es => {
  const vis = es.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (vis) showStop(vis.target);
}, { threshold: [.35, .6] });
$$('.stop').forEach(s => io.observe(s));
addEventListener('resize', () => { fitWant(); paintSides(); });


/* ------------------------------------------------------------------
   Reading light: words wake up near the cursor; resting on a topic
   word tells the site what you care about
   ------------------------------------------------------------------ */
let px = -999, py = -999, lightRaf = 0;
function light() {
  lightRaf = 0;
  if (!active || active.dataset.kind !== 'project') return;
  $$('.line .w, .metric .w', active).forEach(w => {
    const r = w.getBoundingClientRect();
    const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
    w.style.setProperty('--lit', Math.max(0, 1 - d / 230).toFixed(2));
  });
}
if (!mobile) {
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!lightRaf) lightRaf = requestAnimationFrame(light); }, { passive: true });
  let hoverT = 0, hoverEl = null;
  document.addEventListener('pointerover', e => {
    const w = e.target.closest('.w[data-t]');
    if (w === hoverEl) return;
    clearTimeout(hoverT); hoverEl = w;
    if (!w) return;
    hoverT = setTimeout(() => {
      $$(`.w[data-t="${w.dataset.t}"]`, active || document).forEach(x => x.classList.add('is-caught'));
      att.hoverTopic(w.dataset.t, w.textContent);
    }, 650);
  });
} else {
  document.documentElement.classList.add('touch');
  // on phones, tapping a highlighted idea is the signal
  document.addEventListener('click', e => {
    const w = e.target.closest('.w[data-t]'); if (!w) return;
    $$(`.w[data-t="${w.dataset.t}"]`, active || document).forEach(x => x.classList.add('is-caught'));
    att.hoverTopic(w.dataset.t, w.textContent);
  });
}

/* ------------------------------------------------------------------
   Voice: talk to the site
   ------------------------------------------------------------------ */
const voiceBtns = $$('[data-voice]');
if (!voiceSupported()) voiceBtns.forEach(b => b.hidden = true);
let voiceDebounce = 0;
const voice = createVoice({
  onInterim: t => { setWant(t); $('#askLine').classList.add('is-hearing'); },
  onFinal: t => {
    $('#askLine').classList.remove('is-hearing');
    setWant(t);
    clearTimeout(voiceDebounce);
    voiceDebounce = setTimeout(() => { whisper(`heard: “${esc(t)}”`, 2600); ask(t); }, 250);
  },
  onLevel: v => scene && scene.voice(v),
  onThinking: b => $('#askLine').classList.toggle('is-busy', b),
  onState: s => {
    document.documentElement.classList.toggle('is-listening', s === 'on');
    voiceBtns.forEach(b => b.setAttribute('aria-pressed', String(s === 'on')));
    $$('.voice-label').forEach(l => l.textContent = s === 'on' ? 'listening — just talk' : s === 'denied' ? 'microphone blocked' : 'speak to it');
    if (s === 'on') whisper('listening — say what you’re looking for, in English or 中文. e.g. “show me voice work”', 5000);
  },
});
voiceBtns.forEach(b => b.addEventListener('click', () => voice.toggle()));

/* boot */
apply(state);
typeSuggestions();
fitWant();
if (document.fonts) document.fonts.ready.then(fitWant);
showStop($('#s-intro'));
