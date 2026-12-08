import { DIMS, WORKS, LENSES, WHY, COMPANIES } from './catalog.js';
import { createScene } from './scene.js';
import { createAttention, TOPICS, tagText } from './attention.js';
import { createVoice, voiceSupported } from './voice.js';
import { hasDemo, mountDemo } from './demos.js';
import { chart } from './charts.js';
let FACTS = {};
fetch('facts.json').then(r => r.json()).then(j => { FACTS = j; }).catch(() => {});
const factById = id => { for (const k in FACTS) for (const f of FACTS[k]) if (f.id === id) return f; return null; };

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
          const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.style.setProperty('--jx', ((Math.random() - .5) * 14).toFixed(1) + 'px'); s.style.setProperty('--jy', ((Math.random() - .5) * 10).toFixed(1) + 'px'); s.textContent = p; frag.appendChild(s);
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
  syncStations();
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
  hideReal(); hideDemo(); if (!pinned) hideAnswer(); showingReal = false;
  sidesEl.classList.toggle('is-off', sec.dataset.kind !== 'sides');
  $('#miniorb').classList.toggle('is-on', sec.dataset.kind !== 'intro' && voiceSupported());
  const isPj = sec.dataset.kind === 'project';
  att.enter(isPj ? sec.dataset.id : null);
  ghostTitle.textContent = '';
  ghostTitle.dataset.comp = isPj ? sec.dataset.comp : '';
  if (isPj && sec.dataset.because) {
    const b = sec.dataset.because;
    whisper(b === 'AI' ? 'picked for you from how you’ve been browsing' : `here because you spent time on <b>${esc(b)}</b>`, 4200);
    sec.dataset.because = '';
  }
  if (isPj) setTimeout(() => { if (active === sec) bend('dwell'); }, 7000);
  if (!scene) return;
  const k = sec.dataset.kind;
  scene.setActive($$('.stop').indexOf(sec));
  if (k === 'intro') scene.show({ kind: 'echo' }, fit => placeOrb(fit));
  else if (k === 'sides') { paintSides(); scene.show({ kind: 'ring', weights: weights() }); }
  else if (k === 'project') {
    const w = byId[sec.dataset.id];
    lastFit = { arrived: true };
    if (hasDemo(w.id)) setTimeout(() => { if (active === sec && !touring && !pinned) showDemo(w); }, 1400);
  }
}

/* every stop is a place in the universe */
function syncStations() {
  if (!scene) return;
  const list = $$('.stop').map(sec => {
    const k = sec.dataset.kind;
    if (k === 'intro') return { key: 'intro', kind: 'echo' };
    if (k === 'sides') return { key: 'sides', kind: 'ring' };
    if (k === 'rules') return { key: 'rules', kind: 'text', text: 'Code\ndecides.', gold: true, comp: 'right' };
    if (k === 'contact') return { key: 'contact:' + (state.company || ''), kind: 'text', text: state.company ? `Hi,\n${state.company}.` : 'Let’s\ntalk.', gold: true, comp: 'right' };
    const w = byId[sec.dataset.id], src = STILL(w.id);
    return src ? { key: w.id, kind: 'image', src, title: w.title, comp: COMP[sec.dataset.comp] }
               : { key: w.id, kind: 'text', text: w.media.gates ? w.media.gates.join('\n') : w.media.text, gold: !!w.media.gates, title: w.title, comp: COMP[sec.dataset.comp] };
  });
  scene.setStations(list);
  onScroll();
}
/* scrolling is flying */
let scrollRaf = 0;
function onScroll() {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    const stops = $$('.stop'), y = scrollY, vh = innerHeight;
    let f = 0;
    for (let i = 0; i < stops.length; i++) {
      const t0 = stops[i].offsetTop, t1 = stops[i + 1] ? stops[i + 1].offsetTop : t0 + vh;
      if (y >= t0 - 1) f = i + Math.min(1, (y - t0) / Math.max(1, t1 - t0));
    }
    scene && scene.setFlight(f);
    if (scene) scene.setAvoid([...$$('.stop.is-in .col, .stop.is-in .intro__head'), answerEl, demoEl].filter(e => e && !e.hidden).map(e => e.getBoundingClientRect()));
    // words live in depth too: they rise out of the dark and tilt away as you pass
    stops.forEach(sec => {
      const col = sec.querySelector('.col, .intro__head'); if (!col) return;
      const rel = (sec.offsetTop - y) / vh;
      if (Math.abs(rel) > 1.3) return;
      col.style.transform = `perspective(1100px) translateZ(${(-Math.abs(rel) * 420).toFixed(0)}px) rotateX(${(rel * -16).toFixed(2)}deg) rotateY(${(ptX * 4).toFixed(2)}deg)`;
      col.style.opacity = Math.max(0, 1 - Math.abs(rel) * 1.15).toFixed(2);
    });
  });
}
let ptX = 0;
addEventListener('pointermove', e => { ptX = e.clientX / innerWidth * 2 - 1; onScroll(); }, { passive: true });
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

function revealReal(w, fit) {
  return;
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
let lastFit = null, showingReal = false;
// the invisible hit area sits exactly on the particle speaker
function placeOrb(fit) {
  if (!fit || !scene) return;
  const r = scene.screenRect(fit), o = $('#orb');
  Object.assign(o.style, { width: r.width + 'px', height: r.height + 'px' });
  const wrap = $('.orbwrap'); Object.assign(wrap.style, { left: (r.left + r.width / 2) + 'px', top: (r.top) + 'px', transform: 'translateX(-50%)' });
}
addEventListener('resize', () => setTimeout(() => placeOrb(scene && scene.echoFit && scene.echoFit()), 400));
const demoEl = $('#demo'), answerEl = $('#answer');
function placeOver(el, fit) {
  const W = innerWidth, H = innerHeight, small = W < 761;
  const col = active && active.querySelector('.col');
  const c = col ? col.getBoundingClientRect() : { left: 0, right: 0, top: H, bottom: H, width: 0 };
  let left, top, w, hh;
  if (small) { left = 20; w = W - 40; top = 64; hh = Math.max(260, c.top - 64 - 12); }
  else if (c.width > W * .55 || Math.abs(c.left + c.width / 2 - W / 2) < W * .08) { w = Math.min(760, W * .62); left = (W - w) / 2; top = 70; hh = Math.max(260, c.top - 70 - 20); }   // words at the bottom
  else if (c.left + c.width / 2 < W / 2) { left = c.right + 48; w = Math.min(640, W - left - 260); top = 80; hh = H - 160; }        // words on the left
  else { left = Math.max(c.left - 48 - 640, 40); w = Math.min(640, c.left - 48 - left); top = 80; hh = H - 160; }                    // words on the right
  w = Math.max(w, 300);
  Object.assign(el.style, { left: left + 'px', top: top + 'px', width: w + 'px', minHeight: '0', height: hh + 'px' });
}
function showDemo(w) {
  placeOver(demoEl);
  mountDemo(w.id, demoEl);
  demoEl.hidden = false; requestAnimationFrame(() => demoEl.classList.add('is-on'));
  scene.setFade(byId[w.id].media.gates || byId[w.id].media.text ? .12 : .42);
}
function hideDemo() { demoEl.classList.remove('is-on'); demoEl.hidden = true; demoEl.innerHTML = ''; }
function hideAnswer() { answerEl.classList.remove('is-on'); answerEl.hidden = true; }
function stageCharts(ids) {
  return ids.map(factById).filter(Boolean).slice(0, mobile ? 1 : 2).map(chart).join('');
}
function showAnswer(res, q) {
  const w = res.project && byId[res.project];
  const host = active && active.dataset.kind === 'project' ? active : null;
  const ids = (res.show && res.show.length ? res.show : (w && FACTS[w.id] ? [FACTS[w.id][0].id] : []));
  if (!host && !ids.length) { say(res.answer); return; }
  hideDemo(); hideReal();
  placeOver(answerEl);
  answerEl.innerHTML = `<p class="an__q">“${esc(q)}”</p><p class="an__a"></p>${stageCharts(ids)}
    <p class="an__src">${w ? `answered from the ${esc(w.title)} case study · <a href="${w.href}">read it →</a>` : 'answered from the case studies'} · <button type="button" class="an__x">close</button></p>`;
  answerEl.hidden = false; requestAnimationFrame(() => answerEl.classList.add('is-on'));
  scene.setFade(.36);
  const target = answerEl.querySelector('.an__a'), words = res.answer.split(/(\s+)/);
  let i = 0; const step = () => { target.textContent += words[i++] || ''; if (i < words.length) setTimeout(step, reduce ? 0 : 22); }; step();
  answerEl.querySelector('.an__x').addEventListener('click', () => { pinned = false; hideAnswer(); if (active) { const id = active.dataset.id; if (hasDemo(id)) showDemo(byId[id]); } });
}

/* ------------------------------------------------------------------
   Voice-led tour: it flies to each pick, shows the evidence and says it.
   Scroll, type or talk and the visitor takes the wheel back.
   ------------------------------------------------------------------ */
let touring = false, pinned = false, tourTok = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function stopTour() { tourTok++; touring = false; pinned = false; root.classList.remove('is-touring'); }
['wheel', 'touchmove'].forEach(e => addEventListener(e, () => { if (touring) stopTour(); }, { passive: true }));
addEventListener('keydown', e => { if (touring && /Arrow|Page|Space|Home|End/.test(e.code)) stopTour(); });
async function flyTo(id) {
  const sec = $('#s-' + id); if (!sec) return;
  if (active === sec) return;
  sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  for (let t = 0; t < 30 && active !== sec; t++) await sleep(100);
  await sleep(reduce ? 0 : 700);
}
async function tour(picks, zh, intro) {
  const tok = ++tourTok; touring = true; pinned = true; root.classList.add('is-touring');
  const list = picks.filter(id => byId[id] && FACTS[id]).slice(0, 3);
  for (let i = 0; i < list.length; i++) {
    const id = list[i], w = byId[id], facts = FACTS[id];
    await flyTo(id); if (tok !== tourTok) return;
    hideDemo(); placeOver(answerEl);
    const line = (zh ? `${w.title}：${facts[0].zh}` : `${w.title}. ${facts[0].say}`);
    answerEl.innerHTML = `<p class="an__q">${i + 1} / ${list.length} · ${zh ? '说“停”或者滚动就能自己看' : 'say “stop” or scroll to take over'}</p>
      ${facts.slice(0, mobile ? 1 : 2).map(chart).join('')}<p class="an__a an__a--small"></p>
      <p class="an__src"><a href="${w.href}">${zh ? '看完整案例' : 'read the case study'} →</a> · <button type="button" class="an__x">${zh ? '停' : 'stop'}</button></p>`;
    answerEl.hidden = false; requestAnimationFrame(() => answerEl.classList.add('is-on'));
    scene && scene.setFade(.34);
    answerEl.querySelector('.an__x').addEventListener('click', () => { stopTour(); hideAnswer(); });
    answerEl.querySelector('.an__a').textContent = zh ? facts[0].zh : facts[0].say;
    if (i === 0 && intro) { if (voice.on || spokenTour) await speak(intro); if (tok !== tourTok) return; }
    if ((voice.on || spokenTour) && !outDone) await speak(line); else await sleep(Math.min(9000, 2500 + line.length * 45));
    if (tok !== tourTok) return;
    await sleep(500);
  }
  if (tok === tourTok) { touring = false; root.classList.remove('is-touring'); whisper(zh ? '想深入哪个就直接问，比如“它的痛点是什么”' : 'ask about any of these — “what was the hard part?”', 5000); }
}
let spokenTour = false;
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
const STOP = new Set(['show','me','your','you','the','and','work','works','best','strongest','good','great','top','some','what','have','with','for','about','please','can','his','him','projects','project','portfolio','see','look','want','give','any','anything','stuff']);
function localCurate(q) {
  if (!tagText(q).length && /\b(best|strongest|top|favou?rite|proudest|greatest)\b|最好|最强|代表|拿得出手|厉害/i.test(q)) return { lens: 'explore', picks: LENSES.explore.order.slice(0, 6) };
  const words = (q.toLowerCase().match(/[a-z0-9.+#-]{3,}/g) || []).filter(w => !STOP.has(w));
  let lens = 'explore', best = 0;
  for (const [k, re] of Object.entries(KW)) { const m = (q.match(new RegExp(re.source, 'gi')) || []).length; if (m > best) { best = m; lens = k; } }
  const L = LENSES[lens];
  const scored = WORKS.map(w => {
    const hay = (w.tags.join(' ') + ' ' + w.line + ' ' + w.kicker).toLowerCase();
    return [w.id, words.reduce((s, x) => s + (hay.includes(x) ? 1 : 0), 0) + (L.order.includes(w.id) ? .5 : 0) - Math.max(0, L.order.indexOf(w.id)) * .01];
  }).sort((a, b) => b[1] - a[1]);
  return { lens, picks: scored.filter(s => s[1] > .4).slice(0, 6).map(s => s[0]) };
}
let asking = false;
// say a project's name → go there now (fuzzy: "linker" → Linger, "mist night" → MystNight)
const lev = (s, t) => { const d = Array.from({ length: s.length + 1 }, (_, i) => [i]); for (let j = 1; j <= t.length; j++) d[0][j] = j;
  for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1)); return d[s.length][t.length]; };
const ALIAS = { linger: ['linger', 'lingers', 'lingo', 'linker', 'lingar', 'lingor', '林格', '琳格'], mystnight: ['mystnight', 'mistnight', 'mythnight', '谜夜', 'myst'], bitez: ['bitez', 'bites', 'bitz'], director: ['director'], translator: ['translator'], demon: ['demon', 'demonrising'], rag: ['rag', 'memorymap'], meridian: ['meridian'], mechapro: ['mechapro', 'mecha'], sage: ['sage'], a11y: ['a11y', 'accessibility'], gather: ['gather'] };
const COMMON = new Set(['rather', 'father', 'gathers', 'lemon', 'demos', 'demo', 'bites', 'longer', 'single', 'linked', 'mother', 'other', 'either', 'meaning', 'merit', 'stage', 'page', 'sale']);
function findWork(q) {
  const low = q.toLowerCase();
  for (const [id, al] of Object.entries(ALIAS)) if (al.some(a => /[\u3400-\u9fff]/.test(a) && low.includes(a))) return id;
  const words = low.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const grams = [...words, ...words.slice(1).map((w, i) => words[i] + w)];
  let best = null, bestD = 9;
  for (const [id, al] of Object.entries(ALIAS)) for (const a of al) for (const g of grams) {
    if (g.length < 3 || COMMON.has(g)) continue;
    const d = lev(g, a), tol = a.length >= 8 ? 2 : a.length >= 5 ? 1 : 0;
    if (d <= tol && d < bestD) { best = id; bestD = d; }
  }
  return best;
}
let lastSaid = '';
async function ask(q, { spoken = false } = {}) {
  if (/^\s*(stop|pause|enough|停|停下|别说了|暂停|够了)[\s.!。！]*$/i.test(q || '')) { stopTour(); hideAnswer(); vs(voice.on ? 'listening' : 'off'); return; }
  stopTour();
  const directId = findWork(q || '');
  const isQ = /\?|？|^(what|why|how|tell me about|explain)|什么|为什么|怎么|讲讲|解释|痛点|结论/i.test(q || '');
  if (directId && !isQ && (q.length < 40 || !/\b(best|strongest|all|other|more)\b|还有|其他/i.test(q))) {
    att.asked(q);
    const w = byId[directId], zh = /[\u3400-\u9fff]/.test(q);
    spokenTour = spoken || voice.on;
    lastSaid = zh ? `这是 ${w.title}` : `Here's ${w.title}`;
    tour([directId], zh);
    return;
  }
  q = q.replace(/\s+/g, ' ').trim().slice(0, 280);
  if (!q) return;
  asking = true;
  att.asked(q);
  $('#askLine').classList.add('is-busy');
  vs('thinking'); scene && scene.think(true);
  let res = null, by = 'ai';
  const current = active && active.dataset.kind === 'project' ? active.dataset.id : null;
  const question = /\?|？|^(what|why|how|who|when|where|which|tell me|explain|walk me|describe|is |are |does |did |can )|什么|为什么|怎么|如何|讲讲|解释|介绍|痛点|结论|难点|哪里/i.test(q);
  const call = (async () => {
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 15000);
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, current, last: lastSaid, why: current ? ((state.reasons || {})[current] || WHY.ai[current] || '') : '', signals: att.signals() }), signal: ctrl.signal });
      clearTimeout(t);
      return r.ok ? await r.json() : null;
    } catch { return null; }
  })();
  res = question ? await call : await Promise.race([call, new Promise(r => setTimeout(() => r(null), 2800))]);
  $('#askLine').classList.remove('is-busy');
  scene && scene.think(false);
  if (res && res.mode === 'answer' && res.answer) {
    lastSaid = res.spoken || res.answer.slice(0, 200);
    if (res.project && byId[res.project] && (!active || active.dataset.id !== res.project)) { pinned = true; await flyTo(res.project); }
    pinned = true;
    showAnswer(res, q);
    if (spoken || voice.on) await speak(res.spoken || res.answer.slice(0, 200)); else vs(voice.on ? 'listening' : 'off');
    asking = false;
    return;
  }
  if (!res || !Array.isArray(res.picks) || !res.picks.length) { res = localCurate(q); by = 'match'; }
  const lens = LENSES[res.lens] ? res.lens : 'explore';
  const order = [...new Set([...(directId ? [directId] : []), ...res.picks.filter(id => byId[id]), ...LENSES[lens].order])];
  scene && scene.think(false);
  apply({ ...lensState(lens, { tag: `for “${q.length > 48 ? q.slice(0, 48) + '…' : q}”`, text: by === 'ai' ? 'AI chose and ordered my real projects; it wrote none of the words' : 'matched against my real projects' }), order, want: q, free: true });
  const reply = replyFor(q, lens, order);
  lastSaid = reply;
  const onIntro = active && active.id === 's-intro';
  if (onIntro) say(reply); else whisper(esc(reply), 5200);
  asking = false;
  spokenTour = spoken || voice.on;
  if (!spokenTour) vs('off');
  tour(order, isZh(q), reply);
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
   Voice: an orb you talk to. It shakes while you speak, spins while it
   thinks, and answers out loud before taking you there.
   ------------------------------------------------------------------ */
const root = document.documentElement;
const orbText = $('#orbText');
function vs(s) { root.dataset.vs = s; }
vs('off');
const isZh = t => /[\u3400-\u9fff]/.test(t);
const ZH = { voice: '语音', safety: 'AI 安全', agents: '智能体', memory: '记忆', transparency: '可解释性', business: '商业模式', systems: '设计系统', code: '写代码上线', games: '游戏', consumer: '消费级产品', data: '数据', enterprise: '企业级产品',
  ai: 'AI 产品设计', product: '产品', deseng: '设计工程', explore: '作品' };
function say(text, { type = true } = {}) {
  orbText.innerHTML = '';
  if (!type || reduce) { orbText.textContent = text; return; }
  let i = 0; const step = () => { orbText.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(step, 18); }; step();
}
function replyFor(q, lens, picks) {
  const zh = isZh(q);
  const titles = picks.slice(0, 2).map(id => byId[id].title);
  const ts = tagText(q);
  if (zh) {
    if (!ts.length && (lens === 'explore' || /最|代表|拿得出手|厉害|好的/.test(q))) return `好，挑了最能代表他的。先看 ${titles[0]}${titles[1] ? `，然后是 ${titles[1]}` : ''}。`;
    const focus = ts.length ? ts.slice(0, 2).map(k => ZH[k]).join('和') : (ZH[lens] || '作品');
    return `明白，你想看${focus}相关的。先给你看 ${titles[0]}${titles[1] ? `，然后是 ${titles[1]}` : ''}。`;
  }
  if (!ts.length && lens === 'explore') return `Here’s the strongest work. Starting with ${titles[0]}${titles[1] ? `, then ${titles[1]}` : ''}.`;
  const focus = ts.length ? ts.slice(0, 2).map(k => TOPICS[k].label).join(' and ') : LENSES[lens].label.toLowerCase();
  return `Got it — ${focus}. Let me start with ${titles[0]}${titles[1] ? `, then ${titles[1]}` : ''}.`;
}

let audioCtx = null, speakingNow = false;
/* five minutes of talking per visitor; the server keeps its own count too */
const OWNER = (() => { try { const k = new URLSearchParams(location.search).get('owner'); if (k) localStorage.setItem('jy:owner', k); return localStorage.getItem('jy:owner') || ''; } catch { return ''; } })();
const VOICE_LIMIT = OWNER ? Infinity : 300;
let pendingSecs = 0;
const lstore = {
  get(k) { try { const o = JSON.parse(localStorage.getItem('jy:' + k)); return o && Date.now() - o.t < 864e5 ? o.v : null; } catch { return null; } },
  set(k, v) { try { localStorage.setItem('jy:' + k, JSON.stringify({ v, t: (JSON.parse(localStorage.getItem('jy:' + k)) || {}).t || Date.now() })); } catch {} },
};
const voiceUsed = () => +(lstore.get('vused') || 0);
function addVoice(ms) {
  const s = Math.min(20, ms / 1000); pendingSecs += s;
  const u = voiceUsed() + s; lstore.set('vused', +u.toFixed(1));
  if (u >= VOICE_LIMIT) voiceOut();
  else if (u >= VOICE_LIMIT - 60 && !lstore.get('vwarn')) { lstore.set('vwarn', 1); whisper(isZh(navigator.language || '') ? '语音还剩大约一分钟' : 'about a minute of voice left', 4000); }
}
let outDone = false;
function voiceOut() {
  if (outDone) return; outDone = true;
  lstore.set('vused', VOICE_LIMIT);
  if (voice.on) voice.stop('limit');
  $$('[data-voice]').forEach(b => { b.disabled = true; b.classList.add('is-spent'); });
  $$('.voice-label').forEach(l => l.textContent = 'voice time used');
  vs('off');
  say(isZh(navigator.language || '') ? '五分钟的语音用完了。你还可以直接打字问我，或者给他发邮件。' : 'That’s the five minutes of voice. You can still type, or email him.');
}
async function speak(text) {
  try {
    const secs = Math.round(pendingSecs * 10) / 10; pendingSecs = 0;
    const r = await fetch('/api/speak', { method: 'POST', headers: { 'content-type': 'application/json', 'x-owner': OWNER }, body: JSON.stringify({ text, secs }) });
    if (r.status === 403) { voiceOut(); return; }
    if (!r.ok) throw 0;
    const { audio } = await r.json(); if (!audio) throw 0;
    const el = new Audio('data:audio/mpeg;base64,' + audio);
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const src = audioCtx.createMediaElementSource(el), an = audioCtx.createAnalyser(); an.fftSize = 512;
    src.connect(an); an.connect(audioCtx.destination);
    const buf = new Uint8Array(an.fftSize); let raf = 0;
    const loop = () => { raf = requestAnimationFrame(loop); an.getByteTimeDomainData(buf); let s = 0; for (const b of buf) { const v = (b - 128) / 128; s += v * v; } setLevel(Math.min(1, Math.sqrt(s / buf.length) * 5)); };
    speakingNow = true; voice.pause(true); vs('replying'); loop();
    await new Promise(res => { el.onended = res; el.onerror = res; el.play().catch(res); });
    cancelAnimationFrame(raf); setLevel(0);
  } catch {
    await new Promise(r => setTimeout(r, 1400));
  }
  speakingNow = false; voice.pause(false);
  vs(voice.on ? 'listening' : 'off');
}

let lvRaf = 0, lvNow = 0;
function setLevel(v) {
  lvNow = v; scene && scene.voice(v);
  if (lvRaf) return;
  lvRaf = requestAnimationFrame(() => {
    lvRaf = 0;
    $$('.orb, .miniorb').forEach(o => o.style.setProperty('--lv', lvNow.toFixed(3)));
    root.style.setProperty('--lvpx', Math.round(lvNow * 90) + 'px');
    root.style.setProperty('--lv', lvNow.toFixed(3));
    if (voice.on && !speakingNow && root.dataset.vs !== 'thinking') vs(lvNow > .09 ? 'hearing' : 'listening');
  });
}

const voice = createVoice({
  onInterim: t => { say(`“${t}”`, { type: false }); },
  onFinal: (t, ms) => { addVoice(ms || 1500); if (outDone) return; say(`“${t}”`, { type: false }); ask(t, { spoken: true }); },
  onLimit: () => voiceOut(),
  onLevel: v => { if (!speakingNow) setLevel(v); },
  onThinking: b => { if (b) { vs('thinking'); scene && scene.think(true); } else setTimeout(() => { if (!asking && root.dataset.vs === 'thinking') { vs(voice.on ? 'listening' : 'off'); scene && scene.think(false); } }, 60); },
  onState: s => {
    $$('[data-voice]').forEach(b => b.setAttribute('aria-pressed', String(s === 'on')));
    $$('.voice-label').forEach(l => l.textContent = s === 'on' ? 'listening' : 'speak to it');
    if (s === 'on') { vs('listening'); say(isZh(navigator.language || '') ? '我在听，直接说你想看什么' : 'I’m listening — just say what you’re looking for.'); }
    else if (s === 'denied') { vs('off'); say('The microphone is blocked. You can type instead.'); }
    else if (!outDone) { vs('off'); say('tap and tell me what you’re looking for', { type: false }); }
  },
});
if (!voiceSupported()) $$('[data-voice]').forEach(b => b.hidden = true);
$$('[data-voice]').forEach(b => b.addEventListener('click', () => voice.toggle()));

/* asked once, on arrival */
const gate = $('#gate');
function closeGate() { root.classList.remove('gate-open'); gate.classList.add('is-out'); setTimeout(() => gate.hidden = true, 600); store.set('gate', 1); }
if (voiceSupported() && !store.get('gate') && voiceUsed() < VOICE_LIMIT) setTimeout(() => { gate.hidden = false; root.classList.add('gate-open'); $('#gateYes').focus({ preventScroll: true }); }, 900);
gate.addEventListener('click', e => { if (e.target.closest('#gateNo')) return; closeGate(); voice.start(); });
if (voiceUsed() >= VOICE_LIMIT) setTimeout(voiceOut, 0);
// mic already allowed: the browser still needs one touch before audio can run, so the first tap anywhere turns listening on
else if (voiceSupported() && store.get('gate') && navigator.permissions) navigator.permissions.query({ name: 'microphone' }).then(p => {
  if (p.state !== 'granted') return;
  say(isZh(navigator.language || '') ? '点一下任何地方，我就开始听' : 'tap anywhere and I’ll start listening', { type: false });
  const go = e => { if (e.target.closest('[data-voice], #gate, a, input')) return; removeEventListener('pointerdown', go, true); if (!voice.on && !outDone) voice.start(); };
  addEventListener('pointerdown', go, true);
}).catch(() => {});
$('#gateNo').addEventListener('click', () => { closeGate(); say('Whenever you want, tap the orb and just talk.'); });
gate.addEventListener('keydown', e => { if (e.key === 'Escape') $('#gateNo').click(); });

/* boot */
apply(state);
typeSuggestions();
fitWant();
if (document.fonts) document.fonts.ready.then(fitWant);
showStop($('#s-intro'));
