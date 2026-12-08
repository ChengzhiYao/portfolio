// POST /api/speak { text } → { audio: base64 mp3 }
// The site's spoken replies, through Vercel AI Gateway (openai/tts-1).
// Only short, templated replies built from real project titles are spoken.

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
  const text = String((body && body.text) || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  if (!text) return res.status(400).json({ error: 'empty' });
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    const r = await fetch('https://ai-gateway.vercel.sh/v4/ai/speech-model', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'ai-gateway-protocol-version': '0.0.1',
        'ai-speech-model-specification-version': '4',
        'ai-model-id': 'openai/tts-1',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ text, voice: 'nova', outputFormat: 'mp3' }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!r.ok) { console.error('speak upstream', r.status, (await r.text()).slice(0, 300)); return res.status(502).json({ error: 'upstream' }); }
    const data = await r.json();
    res.setHeader('cache-control', 'no-store');
    return res.status(200).json({ audio: data.audio || '' });
  } catch (e) {
    console.error('speak failed', String(e).slice(0, 200));
    return res.status(502).json({ error: 'failed' });
  }
};
