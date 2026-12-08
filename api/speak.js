// POST /api/speak { text, secs } → { audio: base64 mp3, left }
// Spoken replies. Fish Audio when FISH_API_KEY is set (separate English and
// Chinese voices), otherwise Vercel AI Gateway (openai/tts-1).
// Each visitor has a five-minute voice budget (see _budget.js).
const { spend } = require('./_budget');

const hits = new Map();
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < 60_000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 12;
}
const isZh = s => /[㐀-鿿]/.test(s);

async function fish(text) {
  const zh = isZh(text);
  const voice = zh ? process.env.FISH_VOICE_ZH : process.env.FISH_VOICE_EN;
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.FISH_API_KEY}`, 'content-type': 'application/json', model: process.env.FISH_MODEL || 's1' },
      body: JSON.stringify({ text, ...(voice ? { reference_id: voice } : {}), format: 'mp3', mp3_bitrate: 64, latency: 'balanced', language: zh ? 'zh' : 'en', normalize: true }),
      signal: ctrl.signal,
    });
    if (!r.ok) { console.error('fish', r.status, (await r.text()).slice(0, 300)); return null; }
    return Buffer.from(await r.arrayBuffer()).toString('base64');
  } finally { clearTimeout(t); }
}

async function gateway(text, token) {
  if (!token) return null;
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch('https://ai-gateway.vercel.sh/v4/ai/speech-model', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'ai-gateway-protocol-version': '0.0.1', 'ai-speech-model-specification-version': '4', 'ai-model-id': 'openai/tts-1', 'content-type': 'application/json' },
      body: JSON.stringify({ text, voice: 'nova', outputFormat: 'mp3' }),
      signal: ctrl.signal,
    });
    if (!r.ok) { console.error('speak upstream', r.status, (await r.text()).slice(0, 300)); return null; }
    return (await r.json()).audio || null;
  } finally { clearTimeout(t); }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  if (!process.env.FISH_API_KEY && !token) return res.status(503).json({ error: 'not configured' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon';
  if (limited(ip)) return res.status(429).json({ error: 'slow down' });
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch { body = null; }
  const text = String((body && body.text) || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  if (!text) return res.status(400).json({ error: 'empty' });
  const b = spend(req, res, { add: body && body.secs, reply: true });
  res.setHeader('cache-control', 'no-store');
  if (!b.ok) return res.status(403).json({ error: 'voice time used up', limit: true, left: 0 });
  try {
    let audio = process.env.FISH_API_KEY ? await fish(text).catch(() => null) : null;
    if (!audio) audio = await gateway(text, token).catch(() => null);
    if (!audio) return res.status(502).json({ error: 'upstream', left: b.left });
    return res.status(200).json({ audio, left: b.left });
  } catch (e) {
    console.error('speak failed', String(e).slice(0, 200));
    return res.status(502).json({ error: 'failed' });
  }
};
