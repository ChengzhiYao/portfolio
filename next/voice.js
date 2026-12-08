// Talk to the site.
// 1) The mic level drives the particles, so the field visibly listens.
// 2) Each spoken sentence is cut out by voice-activity detection and sent to a
//    dedicated speech model (via /api/transcribe) — works in every browser.
// 3) Where the browser has built-in recognition, it shows words live while you
//    speak; the dedicated model's text is the one the site acts on.

export function voiceSupported() {
  return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
}

function pickType() {
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return types.find(t => MediaRecorder.isTypeSupported?.(t)) || '';
}
const toB64 = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = rej; fr.readAsDataURL(blob); });

export function createVoice({ onInterim, onFinal, onLevel, onState, onThinking, onLimit }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let on = false, stream = null, ctx = null, raf = 0, rec = null, sr = null;
  let paused = false, speaking = false, silence = 0, segStart = 0, chunks = [], srFinal = '', last = 0;
  const START = .09, STOP_MS = 650, MIN_MS = 450, MAX_MS = 14000;

  function startSegment() {
    chunks = []; srFinal = '';
    const type = pickType();
    try { rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined); } catch { rec = new MediaRecorder(stream); }
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => finishSegment(rec.mimeType || type || 'audio/webm');
    rec.start();
    segStart = performance.now();
  }
  async function finishSegment(type) {
    if (paused) return;
    const dur = performance.now() - segStart;
    const blob = new Blob(chunks, { type });
    const fallback = srFinal.trim();
    if (dur < MIN_MS || blob.size < 2500) return;
    onThinking && onThinking(true);
    // the browser already heard it: act now, skip the second pass
    if (fallback && fallback.length > 1) { onThinking && onThinking(false); onFinal(fallback, dur); return; }
    let text = '', r_limited = false;
    try {
      const audio = await toB64(blob);
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 16000);
      const r = await fetch('/api/transcribe', { method: 'POST', headers: { 'content-type': 'application/json', 'x-owner': (() => { try { return localStorage.getItem('jy:owner') || ''; } catch { return ''; } })() }, body: JSON.stringify({ audio, mediaType: type, secs: Math.round(dur / 100) / 10 }), signal: ctrl.signal });
      clearTimeout(t);
      if (r.ok) text = ((await r.json()).text || '').trim();
      else if (r.status === 403) r_limited = true;
    } catch {}
    onThinking && onThinking(false);
    text = text || fallback;
    if (text && text.length > 1) onFinal(text, dur);
    else if (r_limited) onLimit && onLimit();
  }

  function loop(an, buf) {
    raf = requestAnimationFrame(() => loop(an, buf));
    an.getByteTimeDomainData(buf);
    let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; }
    const level = Math.min(1, Math.sqrt(s / buf.length) * 6);
    if (paused) { onLevel(0); if (speaking) { speaking = false; try { rec.stop(); } catch {} chunks = []; } return; }
    onLevel(level);
    const now = performance.now(), dt = now - (last || now); last = now;
    if (level > START) {
      silence = 0;
      if (!speaking) { speaking = true; startSegment(); }
    } else if (speaking) {
      silence += dt;
      if (silence > STOP_MS) { speaking = false; try { rec.stop(); } catch {} }
    }
    if (speaking && now - segStart > MAX_MS) { speaking = false; try { rec.stop(); } catch {} }
  }

  function startLive() {
    if (!SR) return;
    sr = new SR();
    sr.continuous = true; sr.interimResults = true;
    sr.lang = navigator.language || 'en-US';
    sr.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) srFinal += ' ' + t; else interim += t;
      }
      const shown = (srFinal + ' ' + interim).trim();
      if (shown) onInterim(shown);
    };
    sr.onend = () => { if (on && sr) { try { sr.start(); } catch {} } };
    sr.onerror = () => {};
    try { sr.start(); } catch {}
  }

  async function start() {
    if (on) return;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch { onState('denied'); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    try { await ctx.resume(); } catch {}
    if (ctx.state === 'suspended') { const wake = () => ctx && ctx.resume().catch(() => {}); ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, wake, { once: true, passive: true })); }
    const an = ctx.createAnalyser(); an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    on = true; last = 0;
    loop(an, new Uint8Array(an.fftSize));
    startLive();
    onState('on');
  }
  function stop(reason) {
    on = false; speaking = false;
    cancelAnimationFrame(raf); onLevel(0);
    try { if (rec && rec.state !== 'inactive') rec.stop(); } catch {}
    try { sr && sr.stop(); } catch {} sr = null;
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    ctx?.close().catch(() => {}); ctx = null;
    onState(reason || 'off');
  }
  return { start, stop, pause(b) { paused = b; }, get on() { return on; }, toggle() { on ? stop() : start(); } };
}
