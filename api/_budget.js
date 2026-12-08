// Every visitor gets five minutes of talking to the site. Counted two ways so
// clearing cookies alone doesn't reset it: a signed cookie, and per-IP memory.
const crypto = require('crypto');
const LIMIT_SECS = 300, DAY = 86_400_000, MAX_REPLIES = 60;
const SECRET = process.env.VOICE_SECRET || process.env.FISH_API_KEY || 'jestaz-voice';
const byIp = new Map();

const sign = s => crypto.createHmac('sha256', SECRET).update(s).digest('base64url').slice(0, 22);
function readCookie(req) {
  const m = /(?:^|;\s*)vb=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const [body, sig] = decodeURIComponent(m[1]).split('.');
  if (!body || sign(body) !== sig) return null;
  try { const o = JSON.parse(Buffer.from(body, 'base64url').toString()); return Date.now() - o.t < DAY ? o : null; } catch { return null; }
}
function writeCookie(res, o) {
  const body = Buffer.from(JSON.stringify(o)).toString('base64url');
  res.setHeader('set-cookie', `vb=${encodeURIComponent(body + '.' + sign(body))}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Lax`);
}
function ipOf(req) { return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon'; }

// add = seconds the visitor just spoke; reply = whether a spoken reply is being made
function spend(req, res, { add = 0, reply = false } = {}) {
  const owner = process.env.VOICE_OWNER_KEY;
  if (owner && req.headers['x-owner'] === owner) return { ok: true, used: 0, left: 300 };
  const ip = ipOf(req), now = Date.now();
  let a = byIp.get(ip); if (!a || now - a.t > DAY) a = { t: now, s: 0, r: 0 };
  let c = readCookie(req) || { t: now, s: 0, r: 0 };
  const secs = Math.max(0, Math.min(20, Number(add) || 0));
  const used = Math.max(a.s, c.s), replies = Math.max(a.r, c.r);
  if (used >= LIMIT_SECS || (reply && replies >= MAX_REPLIES)) return { ok: false, used, left: 0 };
  a.s += secs; c.s = Math.max(c.s, used) + secs;
  if (reply) { a.r++; c.r = Math.max(c.r, replies) + 1; }
  byIp.set(ip, a); writeCookie(res, c);
  return { ok: true, used: Math.max(a.s, c.s), left: Math.max(0, LIMIT_SECS - Math.max(a.s, c.s)) };
}
module.exports = { spend, LIMIT_SECS };
