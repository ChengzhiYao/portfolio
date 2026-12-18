/* Homepage guided intro.
   A short story told one line at a time, in Jestaz's own (cloned) voice, before the site.
   - "Start with sound": each line plays and the story moves on by itself when the line ends.
   - Without sound: click, scroll, swipe or the arrow keys move to the next line.
   - "Skip" or the last line's button closes it and lands on the work.
   It is skipped when the page opens on a #hash, with ?nointro, or a second time in the same tab session. */
(() => {
  const q = new URLSearchParams(location.search);
  const forced = q.has('intro');
  if (!forced && (q.has('nointro') || location.hash || sessionStorage.getItem('intro2') === 'done')) { addReplay(); return; }

  const M = 'site-media/';
  const BEATS = [
    { a: '01', solo: true, html: `Hi, I&rsquo;m <em>Jestaz.</em>`, sub: 'AI product designer · New York · available now', start: true },
    { a: '02', solo: true, html: `I design the <em>decisions</em> AI products make &mdash; not just the screens.` },
    { a: '03', html: `And I build and run <em>my own products.</em>`, tiles: true },
    { a: '04', html: `<em>Linger</em> &mdash; an AI companion with a life of its own.`, stats: [['~200', 'sign-ups · month one'], ['2', 'paying users']], media: 'linger' },
    { a: '05', html: `<em>MystNight</em> &mdash; an AI that hosts murder mysteries.`, stats: [['400+', 'sign-ups'], ['9', 'games · one AI engine']], media: 'mystnight' },
    { a: '06', solo: true, html: `Every case study shows the <em>mistakes,</em> the real numbers, and what I changed.` },
    { a: '07', solo: true, html: `Here&rsquo;s the <em>work.</em>`, end: true },
  ];
  const TILES = [
    ['Linger', 'AI companion · live', M + 'linger/life-engine-poster.jpg', 'projects/linger.html', true],
    ['MystNight', 'AI game host · live', M + 'mystnight/ds-home.png', 'projects/mystnight.html', true],
    ['Demon Rising', 'Game · Steam', M + 'demon/shot-1.jpg', 'demon-rising/index.html'],
    ['Lumifinch', 'Learning for families · live', M + 'lumifinch/brand.jpg', 'projects/lumifinch.html'],
  ];
  const tok = h => {
    let k = 0, out = '', inEm = false;
    h.split(/(<em>|<\/em>)/).forEach(part => {
      if (part === '<em>') { inEm = true; return; } if (part === '</em>') { inEm = false; return; }
      part.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { out += ' '; return; } out += `<span class="w" style="--k:${k++}">${inEm ? '<em>' + t + '</em>' : t}</span>`; });
    });
    return out;
  };

  const media = {
    linger: `<div class="intro2__media"><div class="bar"><i></i><i></i><i></i><em>lingers.app</em></div>
      <div class="i2-linger"><div class="i2-clock">00:13</div><div class="i2-state">in bed, not sleepy yet</div>
      <div class="i2-notif"><b>mira</b><span>still up?</span><span>how did that thing from earlier go</span><small>Linger · now</small></div></div></div>`,
    mystnight: `<div class="intro2__media"><div class="bar"><i></i><i></i><i></i><em>mystnight.com</em></div><img class="kb" src="${M}mystnight/ds-home.png" alt="MystNight game lobby"></div>`,
  };

  const el = document.createElement('div');
  el.className = 'intro2';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Introduction');
  el.innerHTML = `
    <div class="intro2__top"><b>Jestaz Yao</b>
      <button class="intro2__sound" type="button" aria-pressed="false"><span class="intro2__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lab">Sound off</span></button></div>
    <div class="intro2__stage">${BEATS.map((b, i) => `
      <section class="intro2__beat${b.solo ? ' solo' : ''}" data-i="${i}">
        <div>
          <h2 class="intro2__line">${tok(b.html)}</h2>
          ${b.sub ? `<p class="intro2__sub">${b.sub}</p>` : ''}
          ${b.stats ? `<div class="intro2__stats">${b.stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>` : ''}
          ${b.start ? `<div class="intro2__ctas"><button class="intro2__btn intro2__btn--gold" data-act="sound" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>Start &mdash; with my voice</button><button class="intro2__btn" data-act="next" type="button">Read it instead</button></div>` : ''}
          ${b.end ? `<div class="intro2__ctas"><button class="intro2__btn intro2__btn--solid" data-act="work" type="button">See the work &darr;</button><a class="intro2__btn" href="projects/linger.html">Linger&rsquo;s 2-minute story</a><a class="intro2__btn" href="Jestaz_Yao_Resume_2026.pdf" target="_blank" rel="noopener">R&eacute;sum&eacute; &nearr;</a></div>` : ''}
        </div>
        ${b.tiles ? `<div class="intro2__tiles">${TILES.map((t, k) => `<a class="intro2__tile${t[4] ? ' lead' : ''}" style="--k:${k}" href="${t[3]}"><img src="${t[2]}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"><figcaption>${t[0]}<span>${t[1]}</span></figcaption></a>`).join('')}</div>` : ''}
        ${b.media ? media[b.media] : ''}
      </section>`).join('')}
    </div>
    <div class="intro2__bottom"><button class="intro2__skip" type="button" data-act="work">Skip to the work &rarr;</button><div class="intro2__prog">${BEATS.map(() => '<i></i>').join('')}</div><span class="intro2__hint">Click · scroll · &rarr;</span></div>`;
  const extra = document.createElement('style');
  extra.textContent = `
    .i2-linger{position:absolute;inset:28px 0 0;background:radial-gradient(90% 90% at 30% 20%,#1b2140,#0b0d18);padding:8% 9%}
    .i2-clock{font:300 clamp(44px,6vw,92px)/1 var(--sans);letter-spacing:-.04em;color:#eef0fb}
    .i2-state{margin-top:10px;font-size:14px;color:#9aa3c7}.i2-state::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#f5a65b;margin-right:8px}
    .i2-notif{position:absolute;left:9%;right:9%;bottom:12%;padding:16px 18px;border-radius:16px;background:rgba(36,40,58,.92);border:1px solid rgba(255,255,255,.1);border-left:3px solid #f5a65b;display:flex;flex-direction:column;gap:3px;font-size:15px;color:#e8eaf4;opacity:0;transform:translateY(20px)}
    .i2-notif b{font-weight:600}.i2-notif small{margin-top:6px;font-family:var(--mono);font-size:10px;letter-spacing:.12em;color:#8890b0;text-transform:uppercase}
    .intro2__beat.is-on .i2-notif{animation:i2pop .9s var(--expo) 1.6s forwards}
    @keyframes i2pop{to{opacity:1;transform:none}}
    .intro2__media img.kb{transform:scale(1.08);transition:transform 9s linear}
    .intro2__beat.is-on .intro2__media img.kb{transform:scale(1)}`;
  document.head.appendChild(extra);
  document.body.appendChild(el);
  document.documentElement.classList.add('intro2-on');

  const beats = [...el.querySelectorAll('.intro2__beat')];
  const bars = [...el.querySelectorAll('.intro2__prog i')];
  const soundBtn = el.querySelector('.intro2__sound');
  const audio = new Audio(); audio.preload = 'auto';
  let cur = -1, sound = false, autoT = null, closed = false, lock = 0;

  function show(i) {
    i = Math.max(0, Math.min(BEATS.length - 1, i));
    if (i === cur) return;
    cur = i;
    beats.forEach((b, k) => b.classList.toggle('is-on', k === i));
    bars.forEach((b, k) => b.style.setProperty('--f', k < i ? 1 : k === i ? (sound ? 0 : 1) : 0));
    clearTimeout(autoT);
    if (sound) play(i);
  }
  function play(i) {
    audio.pause();
    audio.src = `${M}intro/${BEATS[i].a}.mp3`;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }
  audio.addEventListener('timeupdate', () => { if (audio.duration) bars[cur] && bars[cur].style.setProperty('--f', (audio.currentTime / audio.duration).toFixed(3)); });
  audio.addEventListener('ended', () => {
    if (bars[cur]) bars[cur].style.setProperty('--f', 1);
    if (sound && cur < BEATS.length - 1) autoT = setTimeout(() => show(cur + 1), BEATS[cur].tiles ? 1600 : 900);
  });
  function setSound(on) {
    sound = on; el.classList.toggle('has-sound', on);
    soundBtn.setAttribute('aria-pressed', String(on)); soundBtn.querySelector('.lab').textContent = on ? 'Sound on' : 'Sound off';
    if (on) play(cur); else { audio.pause(); clearTimeout(autoT); bars[cur] && bars[cur].style.setProperty('--f', 1); }
  }
  function next() { if (cur < BEATS.length - 1) show(cur + 1); }
  function prev() { if (cur > 0) show(cur - 1); }
  function close() {
    if (closed) return; closed = true;
    audio.pause(); clearTimeout(autoT);
    sessionStorage.setItem('intro2', 'done');
    el.classList.add('is-out');
    document.documentElement.classList.remove('intro2-on');
    setTimeout(() => { el.remove(); const w = document.querySelector('.nav a[data-scroll="#work"], a[data-scroll="#work"]'); if (w) w.click(); else location.hash = '#work'; }, 450);
    addReplay();
  }

  el.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (a) { e.stopPropagation(); const act = a.dataset.act; if (act === 'sound') { setSound(true); if (cur === 0) setTimeout(next, 900); } else if (act === 'next') next(); else if (act === 'work') close(); return; }
    if (e.target.closest('a,button')) return;
    if (e.target.closest('.intro2__stage')) next();
  });
  soundBtn.addEventListener('click', e => { e.stopPropagation(); setSound(!sound); });
  const step = d => { const now = performance.now(); if (now - lock < 650) return; lock = now; d > 0 ? next() : prev(); };
  el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); if (Math.abs(e.deltaY) > 18) step(e.deltaY); }, { passive: false });
  let ty = null;
  el.addEventListener('touchstart', e => { ty = e.touches[0].clientY; e.stopPropagation(); }, { passive: true });
  el.addEventListener('touchmove', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  el.addEventListener('touchend', e => { if (ty == null) return; const d = ty - e.changedTouches[0].clientY; ty = null; if (Math.abs(d) > 40) step(d); }, { passive: true });
  addEventListener('keydown', e => {
    if (closed) return;
    if (['ArrowDown', 'ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (cur === BEATS.length - 1 && e.key === 'Enter') close(); else next(); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); prev(); }
    else if (e.key === 'Escape') close();
  }, true);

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
