// Talk to the site. Uses the browser's own speech recognition (Chrome, Edge,
// Safari) — no audio leaves the device except through the browser's service.
// The mic level also drives the particles, so the field "listens" visibly.

export function voiceSupported() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition) && !!navigator.mediaDevices?.getUserMedia;
}

export function createVoice({ onInterim, onFinal, onLevel, onState }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, on = false, stream = null, ctx = null, raf = 0;

  async function startLevel() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const an = ctx.createAnalyser(); an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      const loop = () => {
        raf = requestAnimationFrame(loop);
        an.getByteTimeDomainData(buf);
        let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; }
        onLevel(Math.min(1, Math.sqrt(s / buf.length) * 6));
      };
      loop();
      return true;
    } catch { return false; }
  }
  function stopLevel() {
    cancelAnimationFrame(raf); onLevel(0);
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    ctx?.close().catch(() => {}); ctx = null;
  }

  function makeRec() {
    const r = new SR();
    r.continuous = true; r.interimResults = true;
    r.lang = navigator.language?.startsWith('zh') ? 'zh-CN' : (navigator.language || 'en-US');
    r.onresult = e => {
      let interim = '', fin = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) fin += t; else interim += t;
      }
      if (interim) onInterim(interim.trim());
      if (fin.trim()) onFinal(fin.trim());
    };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') stop('denied'); };
    r.onend = () => { if (on) { try { r.start(); } catch {} } };
    return r;
  }

  async function start() {
    if (on) return;
    const ok = await startLevel();
    if (!ok) { onState('denied'); return; }
    rec = makeRec();
    try { rec.start(); } catch {}
    on = true; onState('on');
  }
  function stop(reason) {
    on = false;
    try { rec?.stop(); } catch {}
    rec = null; stopLevel();
    onState(reason || 'off');
  }
  return { start, stop, get on() { return on; }, toggle() { on ? stop() : start(); } };
}
