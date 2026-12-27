/* Homepage guided intro, told in Jestaz's own (cloned) voice.
   The site's particle world is the stage: each line moves the world (window.__introP, read by home.js).
   The middle of the story is one interactive 3D stage with the four products:
     Linger       the world turns into Linger's particle form; the companion's messages float in front of it
     MystNight    a live MystNight 3D scene (mystnight.com/bg3d); drag to look around
     Demon Rising the real voxel battle prototype; drag to orbit, scroll to zoom
     Lumifinch    the world turns into the finch; the product floats in front
   - "Start with my voice": every line plays and the story moves on when it ends.
   - Without sound: scroll, swipe or the arrow keys step forward; the dock switches products.
   - "Skip" or the last line closes it and lands on the work.
   Skipped when the page opens on a #hash, with ?nointro, or again in the same tab session; ?intro forces it. */
(() => {
  const q = new URLSearchParams(location.search);
  const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
  let fromSite = false; try { fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  // shown on a fresh visit and on reload; skipped when coming back from a case study (in-site link or Back), on a #hash, or with ?nointro
  let seen = false; try { seen = localStorage.getItem('introSeen') === '1'; localStorage.setItem('introSeen', '1'); } catch (e) {}
  // the guided intro plays once per browser; after that the site opens straight on the work (the replay button brings it back)
  if (!q.has('intro') && (seen || q.has('nointro') || location.hash || nav === 'back_forward' || (fromSite && nav !== 'reload'))) { addReplay(); return; }

  const M = 'site-media/';
  /* p = particle-world stop: 0 hero · 1 capabilities · 2 linger · 3 mystnight · 4 demon · 5 lumifinch · 6 archive */
  const BEATS = [
    { a: '01', p: 0, html: `Hi, I&rsquo;m <em>Jestaz.</em>`, sub: 'AI product designer · New York · available now', start: true },
    { a: '10', p: 1, cost: true, html: `Every time an AI thinks, it <em>costs money.</em> I make the same job cost less.` },
    { a: '02', p: 1, html: `I design the <em>decisions</em> AI products make &mdash; not just the screens.` },
    { stage: true },
    { a: '06', p: 6, html: `Every case study shows the <em>mistakes,</em> the real numbers, and what I changed.` },
    { a: '07', p: 2, html: `Here&rsquo;s the <em>work.</em>`, end: true },
  ];
  const COSTS = [
    { k: 'Linger', big: '~80%', t: 'She doesn&rsquo;t reread her whole life to answer you.', d: 'Last 24 messages and a few memories, not everything. Flat however long you talk.' },
    { k: 'Linger', big: '16&times;', t: 'Printed 16 times to keep one page.', d: 'One background job ate 73% of the AI bill. Found it in the bill, fixed it.' },
    { k: 'Linger', big: '+3%', t: 'Edit a few words, don&rsquo;t write it three times.', d: 'Her mood shows in her tone for 3% more &mdash; the usual write-three-and-pick costs 3&times;.' },
    { k: 'MystNight', big: 'Reuse', t: 'A library, not a printing press.', d: 'Puzzles, posters and narration are made once and reused for players who haven&rsquo;t seen them.' },
    { k: 'Lumifinch', big: '22,301', t: 'Recorded once, played for every family.', d: 'Names taken out of lesson lines so one recording works for everyone.' },
  ];
  const PRODUCTS = [
    { k: 'linger', a: '04', p: 2, name: 'Linger', tag: 'AI companion · live on web, iOS, Android', line: 'An AI companion with a life of its own: a job, a sleep schedule, friends. She texts you first.', stats: [['~200', 'sign-ups · month one'], ['2', 'paying users']], href: 'projects/linger.html', hint: 'Move the mouse through her' },
    { k: 'mystnight', a: '05', p: 3, name: 'MystNight', tag: 'AI game host · live', line: 'An AI that hosts murder mysteries, Cthulhu nights and lateral-thinking soups for friends on one link.', stats: [['400+', 'sign-ups'], ['9', 'games · one AI engine']], href: 'projects/mystnight.html', frame: 'https://www.mystnight.com/bg3d/halloween.html', orbit: true, hint: 'Move the mouse to look around · a scene from the game' },
    { k: 'demon', a: '08', p: 4, name: 'Demon Rising', tag: 'Game on Steam · free demo out now', line: 'Demons that lie in job interviews, haggle over pay and remember what you did, with the AI running on the player&rsquo;s own computer.', stats: [['20&times;', 'faster AI replies'], ['Feb 26', 'full release, 2027']], href: 'demon-rising/index.html', frame: 'demon-rising/battle.html?embed', hint: 'A live battle from the game' },
    { k: 'lumifinch', a: '09', p: 5, name: 'Lumifinch', tag: 'Learning for families · live since Dec 9', line: 'One path from today&rsquo;s lesson to the school a child is aiming for: lessons, practice tests, exam readiness and school fit, in one place.', stats: [['4 → 1', 'learn · test · exam · school'], ['Early', 'the bottleneck: getting families to start']], href: 'projects/lumifinch.html', hint: 'The lesson is live · drag the year' },
  ];

  const tok = h => {
    let k = 0, out = '', inEm = false;
    h.split(/(<em>|<\/em>)/).forEach(part => {
      if (part === '<em>') { inEm = true; return; } if (part === '</em>') { inEm = false; return; }
      part.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { out += ' '; return; } out += `<span class="w" style="--k:${k++}">${inEm ? '<em>' + t + '</em>' : t}</span>`; });
    });
    return out;
  };

  const el = document.createElement('div');
  el.className = 'intro2';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Introduction');
  el.innerHTML = `
    <div class="i2-frames">${PRODUCTS.filter(x => x.frame).map(x => `<iframe data-k="${x.k}" title="${x.name} 3D scene" ${x.native ? '' : 'tabindex="-1"'}></iframe>`).join('')}</div>
    <div class="i2-float" aria-hidden="true">
      <div class="i2-fl" data-k="linger">
        <div class="i2-msg" style="--d:0"><b>mira</b><span>still up?</span><small>Linger · 00:13</small></div>
        <div class="i2-msg" style="--d:1"><b>mira</b><span>how did that thing from earlier go</span><small>Linger · 00:13</small></div>
        <div class="i2-msg i2-msg--me" style="--d:2"><span>wait you remembered??</span></div>
        <div class="i2-msg" style="--d:3"><b>mira</b><span>you told me tuesday. i was waiting to ask</span><small>Linger · 00:14</small></div>
      </div>
      <div class="i2-fl i2-yt" data-k="mystnight">
        <div class="i2-yt__card" data-yt="HWAg5Y_Zowo" role="button" tabindex="0" aria-label="Play the MystNight review on YouTube">
          <img src="${M}mystnight/yt-van.jpg" alt=""><span class="i2-yt__play"></span>
          <div class="i2-yt__cap"><b>Reviewed on YouTube</b><span>大範的怪談酒館 · 47K subscribers · Dec 18</span></div>
        </div>
        <p class="i2-yt__note">A creator partnership: flat fee + revenue share, tracked on a dashboard I built for him.</p>
      </div>
      <div class="i2-fl i2-path" data-k="lumifinch">
        <div class="i2-nodes"><svg class="i2-thread" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M2 16 C 25 16, 30 4, 50 9 S 80 3, 98 3"/></svg>
          <button type="button" data-s="0" style="--x:2%;--y:80%"><i></i>Learn</button><button type="button" data-s="1" style="--x:30%;--y:42%"><i></i>Practice</button><button type="button" data-s="2" style="--x:62%;--y:38%"><i></i>Exam readiness</button><button type="button" data-s="3" style="--x:92%;--y:15%"><i></i>School fit</button></div>
        <div class="i2-st" style="--n:0"><span class="i2-st__k">01 · Learn</span>
          <div class="i2-st__body i2-st__live"><iframe data-src="lumifinch-3d/learn.html?s=seasons&v=2" title="A Lumifinch 3D lesson: why New York has seasons" tabindex="-1"></iframe></div>
          <p>3D lessons a child can drag &mdash; here, why New York has seasons.</p></div>
        <div class="i2-st" style="--n:1"><span class="i2-st__k">02 · Practice</span>
          <div class="i2-st__body i2-q"><small>SHSAT · math practice</small><b>A train goes 180 miles in 3 hours. At the same speed, how far does it go in 5 hours?</b>
            <ol><li>240 mi</li><li class="ok">300 mi</li><li>320 mi</li><li>360 mi</li></ol></div>
          <p>Original practice for NYS tests, SHSAT, SAT, AP and more.</p></div>
        <div class="i2-st" style="--n:2"><span class="i2-st__k">03 · Exam readiness</span>
          <div class="i2-st__body i2-rd"><small>SHSAT practice accuracy vs. our practice goals</small>
            <div class="i2-bar"><span>Tier 1 schools</span><i style="--v:.72;--t:.85"></i></div>
            <div class="i2-bar"><span>Tier 2</span><i style="--v:.72;--t:.75"></i></div>
            <div class="i2-bar"><span>Tier 3</span><i style="--v:.72;--t:.62"></i></div>
            <em>Practice goals, not a predicted score &middot; example student</em></div>
          <p>Where a child stands for the exam that matters next.</p></div>
        <div class="i2-st" style="--n:3"><span class="i2-st__k">04 · School fit</span>
          <div class="i2-st__body i2-fit"><small>SAT vs. colleges&rsquo; middle 50% (College Scorecard)</small>
            <div class="i2-band"><span>Most selective</span><i style="--a:.78;--b:.95"></i></div>
            <div class="i2-band"><span>Very selective</span><i style="--a:.62;--b:.88"></i></div>
            <div class="i2-band"><span>Selective</span><i style="--a:.42;--b:.72"></i></div>
            <s style="--m:.7"><b>your SAT</b></s>
            <em>Illustration &middot; the product uses each college&rsquo;s real ranges</em></div>
          <p>Which schools fit, from real admissions data.</p></div>
      </div>
    </div>
    <div class="intro2__top"><b>Jestaz Yao</b>
      <button class="intro2__sound" type="button" aria-pressed="false"><span class="intro2__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lab">Sound off</span></button></div>
    <div class="intro2__stage">
      ${BEATS.map((b, i) => b.stage ? `
      <section class="intro2__beat i2-prod" data-i="${i}">
        <div class="i2-prod__copy">
          <p class="i2-kicker">And I build and run my own products.</p>
          ${PRODUCTS.map((x, n) => `<div class="i2-pc" data-k="${x.k}">
            <span class="i2-pc__n">0${n + 1} / 04</span>
            <h2 class="i2-pc__name">${x.name}</h2>
            <p class="i2-pc__tag">${x.tag}</p>
            <p class="i2-pc__line">${x.line}</p>
            <div class="intro2__stats">${x.stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
            <a class="i2-pc__open" href="${x.href}">Open the case study &rarr;</a>
          </div>`).join('')}
        </div>
        <p class="i2-prod__hint"></p>
        <nav class="i2-dock" aria-label="Products">${PRODUCTS.map((x, n) => `<button type="button" data-n="${n}"><i>0${n + 1}</i>${x.name}</button>`).join('')}</nav>
      </section>` : b.cost ? `
      <section class="intro2__beat solo i2-cost" data-i="${i}">
        <div>
          <h2 class="intro2__line">${tok(b.html)}</h2>
          <div class="i2-cost__g">${COSTS.map((c, n) => `<article class="i2-cost__c" data-n="${n}" style="--n:${n}"><span class="i2-cost__k">${c.k}</span><b>${c.big}</b><h3>${c.t}</h3><p>${c.d}</p></article>`).join('')}</div>
          <p class="i2-cost__note">Measured on my own live products &middot; same task, before and after</p>
        </div>
      </section>` : `
      <section class="intro2__beat solo" data-i="${i}">
        <div>
          <h2 class="intro2__line">${tok(b.html)}</h2>
          ${b.sub ? `<p class="intro2__sub">${b.sub}</p>` : ''}
          ${b.start ? `<div class="intro2__ctas"><button class="intro2__btn intro2__btn--gold" data-act="sound" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>Start &mdash; with my voice</button><button class="intro2__btn" data-act="next" type="button">Read it instead</button></div>` : ''}
          ${b.end ? `<div class="intro2__ctas"><button class="intro2__btn intro2__btn--solid" data-act="work" type="button">See the work &darr;</button><a class="intro2__btn" href="projects/linger.html">Linger&rsquo;s 2-minute story</a><a class="intro2__btn" href="Jestaz_Yao_Resume_2026.pdf" target="_blank" rel="noopener">R&eacute;sum&eacute; &nearr;</a></div>` : ''}
        </div>
      </section>`).join('')}
    </div>
    <div class="intro2__bottom"><button class="intro2__skip" type="button" data-act="work">Skip to the work &rarr;</button><div class="intro2__prog">${BEATS.map(b => b.stage ? PRODUCTS.map(() => '<i></i>').join('') : '<i></i>').join('')}</div><span class="intro2__hint">Scroll · &larr; &rarr;</span></div>`;
  document.body.appendChild(el);
  document.documentElement.classList.add('intro2-on');

  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  const beats = $$('.intro2__beat'), bars = $$('.intro2__prog i');
  const STAGE = BEATS.findIndex(b => b.stage);
  const frames = Object.fromEntries($$('.i2-frames iframe').map(f => [f.dataset.k, f]));
  const floats = Object.fromEntries($$('.i2-fl').map(f => [f.dataset.k, f]));
  const soundBtn = $('.intro2__sound'), hintEl = $('.i2-prod__hint');
  const audio = new Audio(); audio.preload = 'auto';
  let pathT = null, cur = -1, sub = 0, sound = false, autoT = null, closed = false, lock = 0, bridged = false, onEnd = null;

  /* particle world: glide towards the stop of the current line */
  let pT = 0; window.__introP = 0;
  let gT = performance.now();
  (function glide(now) { if (closed) return; now = now || performance.now(); const dt = Math.min(.1, (now - gT) / 1000); gT = now; const d = pT - window.__introP; window.__introP += Math.abs(d) < .002 ? d : d * (1 - Math.exp(-dt * 2.6)); requestAnimationFrame(glide); })();

  const barIndex = () => cur < STAGE ? cur : cur === STAGE ? STAGE + sub : cur + PRODUCTS.length - 1;
  function paintBars(f) { const bi = barIndex(); bars.forEach((b, k) => b.style.setProperty('--f', k < bi ? 1 : k === bi ? f : 0)); }

  function show(i, s = 0) {
    i = Math.max(0, Math.min(BEATS.length - 1, i));
    const was = cur; cur = i;
    beats.forEach((b, k) => b.classList.toggle('is-on', k === i));
    clearTimeout(autoT);
    if (i === STAGE) {
      el.classList.add('is-stage');
      PRODUCTS.forEach(x => { const f = frames[x.k]; if (f && !f.src) f.src = x.frame; });
      if (was !== STAGE) bridged = false;
      pick(s);
    } else {
      el.classList.remove('is-stage'); el.dataset.k = ''; clearInterval(pathT);
      Object.values(frames).forEach(f => f.classList.remove('is-on'));
      Object.values(floats).forEach(f => f.classList.remove('is-on'));
      pT = BEATS[i].p;
      paintBars(sound ? 0 : 1);
      const cards = $$('.i2-cost__c');
      const lit = ks => cards.forEach((c, k) => c.classList.toggle('is-lit', ks.includes(k)));
      if (BEATS[i].cost) {
        if (sound) { lit([0]); play('10', () => { lit([1, 2]); play('11', () => { lit([3]); play('12', () => { lit([4]); play('13'); }); }); }); }
        else lit([0, 1, 2, 3, 4]);
      } else if (sound) play(BEATS[i].a);
    }
  }
  function pick(n) {
    sub = (n + PRODUCTS.length) % PRODUCTS.length;
    const x = PRODUCTS[sub];
    el.dataset.k = x.k;
    $$('.i2-pc').forEach(c => c.classList.toggle('is-on', c.dataset.k === x.k));
    $$('.i2-dock button').forEach((b, k) => b.classList.toggle('is-on', k === sub));
    const dock = $('.i2-dock'), db = dock.children[sub];   // phones: the dock is wider than the screen, keep the current product in view
    dock.scrollTo({ left: db.offsetLeft - (dock.clientWidth - db.offsetWidth) / 2, behavior: 'smooth' });
    Object.entries(frames).forEach(([k, f]) => f.classList.toggle('is-on', k === x.k));
    Object.entries(floats).forEach(([k, f]) => f.classList.toggle('is-on', k === x.k));
    hintEl.textContent = x.hint;
    if (x.k !== 'mystnight') { const yf = el.querySelector('.i2-yt__card iframe'); if (yf) { yf.remove(); el.querySelector('.i2-yt__card').classList.remove('is-playing'); } }
    pT = x.p;
    clearInterval(pathT);
    if (x.k === 'lumifinch') {
      const lf = el.querySelector('.i2-st__live iframe'); if (lf && !lf.src) lf.src = lf.dataset.src;
      const sts = $$('.i2-st'); let n = 0;
      const nodes = $$('.i2-nodes button');
      const on = () => { sts.forEach((t, k) => t.classList.toggle('is-on', k === n)); nodes.forEach((b, k) => { b.classList.toggle('is-on', k === n); b.classList.toggle('is-done', k < n); }); };
      on(); pathT = setInterval(() => { n = (n + 1) % sts.length; on(); }, 3200);
      nodes.forEach((b, k) => b.onclick = ev => { ev.stopPropagation(); clearInterval(pathT); n = k; on(); });
    }
    paintBars(sound ? 0 : 1);
    clearTimeout(autoT);
    if (sound) { if (!bridged && sub === 0) { bridged = true; play('03', () => play(x.a)); } else { bridged = true; play(x.a); } }
    else bridged = true;
  }
  function play(a, then) {
    audio.pause(); onEnd = then || null;
    audio.src = `${M}intro/${a}.mp3`; audio.currentTime = 0;
    audio.play().catch(() => {});
  }
  audio.addEventListener('timeupdate', () => { if (audio.duration && !onEnd) paintBars(audio.currentTime / audio.duration); });
  audio.addEventListener('ended', () => {
    if (onEnd) { const f = onEnd; onEnd = null; setTimeout(f, 250); return; }
    paintBars(1);
    if (!sound || cur === BEATS.length - 1) return;
    autoT = setTimeout(next, cur === STAGE ? 1300 : 900);
  });
  function setSound(on) {
    sound = on; el.classList.toggle('has-sound', on);
    soundBtn.setAttribute('aria-pressed', String(on)); soundBtn.querySelector('.lab').textContent = on ? 'Sound on' : 'Sound off';
    if (on) { if (cur === STAGE) pick(sub); else if (BEATS[cur].cost) show(cur); else play(BEATS[cur].a); }
    else { audio.pause(); onEnd = null; clearTimeout(autoT); paintBars(1); }
  }
  function next() {
    if (cur === STAGE && sub < PRODUCTS.length - 1) return pick(sub + 1);
    if (cur < BEATS.length - 1) show(cur + 1);
    else close(); // scrolling past the last line lands on the work instead of getting stuck
  }
  function prev() {
    if (cur === STAGE && sub > 0) return pick(sub - 1);
    if (cur > 0) show(cur - 1, cur - 1 === STAGE ? PRODUCTS.length - 1 : 0);
  }
  function close() {
    if (closed) return; closed = true;
    audio.pause(); clearTimeout(autoT); clearInterval(pathT);
    el.classList.add('is-out');
    document.documentElement.classList.remove('intro2-on');
    setTimeout(() => {
      Object.values(frames).forEach(f => f.removeAttribute('src'));
      el.remove(); window.__introP = null;
      const w = document.querySelector('a[data-scroll="#work"]'); if (w) w.click(); else location.hash = '#work';
    }, 650);
    addReplay();
  }

  /* input */
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (a) { e.stopPropagation(); const act = a.dataset.act; if (act === 'sound') { setSound(true); setTimeout(next, 900); } else if (act === 'next') next(); else if (act === 'work') close(); return; }
    const d = e.target.closest('.i2-dock button'); if (d) { e.stopPropagation(); pick(+d.dataset.n); return; }
    if (e.target.closest('a,button') || cur === STAGE || moved) return;
    if (e.target.closest('.intro2__stage')) next();
  });
  soundBtn.addEventListener('click', e => { e.stopPropagation(); setSound(!sound); });
  const step = d => { const now = performance.now(); if (now - lock < 700) return; lock = now; d > 0 ? next() : prev(); };
  el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); if (Math.abs(e.deltaY) > 18) step(e.deltaY); }, { passive: false });
  addEventListener('keydown', e => {
    if (closed) return;
    if (['ArrowDown', 'ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (cur === BEATS.length - 1 && e.key === 'Enter') close(); else next(); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); prev(); }
    else if (e.key === 'Escape') close();
  }, true);

  /* pointer: mouse tilts the floating pieces and the MystNight camera; dragging on MystNight turns its camera */
  let dn = null, moved = false;
  el.addEventListener('pointerdown', e => { if (e.target.closest('a,button,.i2-dock')) return; dn = { x: e.clientX, y: e.clientY }; moved = false; });
  addEventListener('pointermove', e => {
    if (closed) return;
    const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
    el.style.setProperty('--mx', nx.toFixed(3)); el.style.setProperty('--my', ny.toFixed(3));
    if (dn && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 8) moved = true;
    if (cur !== STAGE) return;
    const x = PRODUCTS[sub], f = frames[x.k];
    if (x.orbit && f && f.contentWindow) {
      if (!dn) f.contentWindow.postMessage({ type: 'tilt', x: nx * .6, y: -ny * .4 }, '*');
    }
  });
  addEventListener('pointerup', e => {
    if (!dn) return;
    const dx = e.clientX - dn.x, x = PRODUCTS[sub], f = frames[x.k];
    if (cur === STAGE && x.orbit && f && f.contentWindow) f.contentWindow.postMessage({ type: 'orbit', yaw: 0, pitch: 0 }, '*');
    if (e.pointerType !== 'touch' && Math.abs(dx) > 80) dx < 0 ? next() : prev();   // touch swipes are handled below; doing both skipped a page
    dn = null; setTimeout(() => { moved = false; }, 0);
  });
  let tt = null; const inDock = e => !!e.target.closest('.i2-dock');   // the dock scrolls sideways on its own
  el.addEventListener('touchstart', e => { tt = e.touches[0]; e.stopPropagation(); }, { passive: true });
  el.addEventListener('touchmove', e => { if (!inDock(e)) e.preventDefault(); e.stopPropagation(); }, { passive: false });
  el.addEventListener('touchend', e => {
    if (!tt) return; const t = e.changedTouches[0], dx = tt.clientX - t.clientX, dy = tt.clientY - t.clientY; tt = null;
    if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) step(dy); else if (Math.abs(dx) > 50 && !inDock(e)) step(dx);
  }, { passive: true });

  /* the live Lumifinch lesson is an iframe, so it swallows every swipe, wheel and key made on top of it and the intro got stuck there.
     Same origin: listen inside it too. Up/down moves the story on; sideways stays with the lesson (turn the scene, drag the year). */
  const lesson = $('.i2-st__live iframe');
  lesson.addEventListener('load', () => {
    let w; try { w = lesson.contentWindow; if (!w.document.querySelector('.k3d')) return; } catch (e) { return; }
    lesson.classList.add('is-ready');   // until now touches fall through to the intro, so an early swipe on a slow connection still works
    let s = null;
    w.addEventListener('touchstart', e => { s = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true, capture: true });
    w.addEventListener('touchend', e => {
      if (!s) return; const t = e.changedTouches[0], dx = s.clientX - t.clientX, dy = s.clientY - t.clientY; s = null;
      if (!closed && Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) step(dy);
    }, { passive: true, capture: true });
    w.addEventListener('wheel', e => { e.preventDefault(); if (!closed && Math.abs(e.deltaY) > 18) step(e.deltaY); }, { passive: false });
    w.addEventListener('keydown', e => {
      if (e.key !== 'Escape' && e.target.closest && e.target.closest('input,button')) return;   // the lesson's own controls keep their keys
      if (!dispatchEvent(new KeyboardEvent('keydown', { key: e.key, cancelable: true }))) e.preventDefault();
    });
  });

  const ytc = el.querySelector('.i2-yt__card');
  const ytGo = e => { e.stopPropagation(); if (moved || ytc.querySelector('iframe')) return; audio.pause(); clearTimeout(autoT); const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + ytc.dataset.yt + '?autoplay=1&rel=0'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = 'MystNight review on YouTube'; ytc.appendChild(f); ytc.classList.add('is-playing'); };
  ytc.addEventListener('click', ytGo); ytc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') ytGo(e); });
  el.addEventListener('dragstart', e => e.preventDefault());   /* images must not start a native drag, or swipes stop working */
  requestAnimationFrame(() => show(0));

  function addReplay() {
    const st = document.querySelector('.hero__status');
    if (!st || st.querySelector('.hero__replay')) return;
    const a = document.createElement('a');
    a.className = 'chip chip--ghost hero__replay'; a.href = '?intro';
    a.innerHTML = '&#9654;&nbsp; 60-second intro';
    st.appendChild(a);
  }
})();
