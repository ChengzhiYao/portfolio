const { spend } = require('./_budget');
// POST /api/transcribe  { audio: base64, mediaType: "audio/webm" }
// Speech → text through Vercel AI Gateway (openai/gpt-4o-mini-transcribe),
// authenticated with the deployment's OIDC token. Handles English and Chinese.

const hits = new Map();
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < 60_000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 12;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  if (!token) return res.status(503).json({ error: 'not configured' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon';
  if (limited(ip)) return res.status(429).json({ error: 'slow down' });

  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch { body = null; }
  const audio = body && typeof body.audio === 'string' ? body.audio : '';
  const mediaType = body && /^audio\/[a-z0-9.+-]+/i.test(body.mediaType || '') ? String(body.mediaType).split(';')[0] : 'audio/webm';
  if (audio.length < 200) return res.status(400).json({ error: 'no audio' });
  if (audio.length > 3_000_000) return res.status(413).json({ error: 'too long' });   // ~ 30–60 s
  // server-side estimate of how long they spoke (webm/opus ≈ 4 KB/s of base64), never less than the client says
  const est = Math.max(Number(body.secs) || 0, audio.length / 4200);
  if (!spend(req, res, { add: est }).ok) return res.status(403).json({ error: 'voice time used up', limit: true });

  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    const r = await fetch('https://ai-gateway.vercel.sh/v4/ai/transcription-model', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'ai-gateway-protocol-version': '0.0.1',
        'ai-transcription-model-specification-version': '4',
        'ai-model-id': 'openai/gpt-4o-mini-transcribe',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ audio, mediaType }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!r.ok) { console.error('transcribe upstream', r.status, (await r.text()).slice(0, 300)); return res.status(502).json({ error: 'upstream' }); }
    const data = await r.json();
    res.setHeader('cache-control', 'no-store');
    return res.status(200).json({ text: String(data.text || '').trim().slice(0, 400), language: data.language || null });
  } catch (e) {
    console.error('transcribe failed', String(e).slice(0, 200));
    return res.status(502).json({ error: 'failed' });
  }
};
