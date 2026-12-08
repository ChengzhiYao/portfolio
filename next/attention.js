// Real-time attention: what is this visitor actually drawn to right now?
// Signals: dwell per project, words the cursor rests on, skimming, video
// watching, "more like this". Output: an interest profile that keeps changing.

export const TOPICS = {
  voice:      { label: 'voice',            re: /\b(voice|voiced|calls?|audio)\b|语音|声音|通话|说话/i },
  safety:     { label: 'AI safety',        re: /\b(safe(ly|ty)?|guardrails?|attacks?|adversarial|blocked|boundar(y|ies)|policy|gates?|hallucinat\w*)\b|安全|护栏|攻击|风险|边界|幻觉/i },
  agents:     { label: 'agents',           re: /\b(agents?|multi-agent|sub-agents?|router|orchestrat\w*)\b|智能体|代理|多智能体/i },
  memory:     { label: 'memory',           re: /\b(memory|memories|remember\w*|retrieval|rag)\b|记忆|检索/i },
  transparency:{ label: 'showing the work', re: /\b(reasoning|sourced|cite\w*|rows|legible|explains?|traces?|scores?)\b|解释|透明|可信|推理/i },
  business:   { label: 'business model',   re: /\b(stripe|monetiz\w*|subscriptions?|revenue|conversion|\$\d|passes|business)\b|商业|收入|变现|订阅|转化|付费/i },
  systems:    { label: 'design systems',   re: /\b(tokens?|components?|figma|react library|theme)\b|设计系统|组件|令牌/i },
  code:       { label: 'shipping code',    re: /\b(next\.js|supabase|swiftui|fastapi|react|full-stack|app store|ios|android|web)\b|代码|开发|上线|工程|写代码/i },
  games:      { label: 'games',            re: /\b(games?|steam|roguelike|murder|mystery|players?|suspects?)\b|游戏|玩家|剧本杀/i },
  consumer:   { label: 'consumer',         re: /\b(friends?|social|strangers|people|companion|characters?)\b|社交|消费|陪伴|朋友/i },
  data:       { label: 'data',             re: /\b(data|orders|benchmark\w*|f1|analytics|dashboards?|evidence)\b|数据|分析|仪表|指标/i },
  enterprise: { label: 'enterprise',       re: /\b(enterprise|b2b|banking|bank|regulated|equipment|clients?)\b|企业|银行|金融|B端|客户/i },
};
// how each topic maps onto the six skills
const TOPIC_DIMS = {
  voice: { ux: .6, ai: .6 }, safety: { ai: 1 }, agents: { ai: .8, eng: .4 }, memory: { ai: .7, ux: .3 },
  transparency: { ai: .5, ux: .6 }, business: { product: 1 }, systems: { systems: 1 }, code: { eng: 1 },
  games: { ux: .6, product: .3 }, consumer: { ux: .6, product: .4 }, data: { research: 1 }, enterprise: { systems: .6, product: .3 },
};
const WORK_TOPICS = {
  linger: ['voice', 'memory', 'consumer', 'code', 'safety', 'business'],
  mystnight: ['games', 'voice', 'business', 'agents', 'consumer', 'code'],
  bitez: ['transparency', 'code', 'consumer'],
  director: ['agents', 'data', 'transparency', 'enterprise'],
  translator: ['safety', 'agents', 'enterprise'],
  demon: ['games', 'safety'],
  rag: ['memory', 'transparency', 'data'],
  meridian: ['systems', 'code', 'enterprise'],
  mechapro: ['business', 'enterprise'],
  sage: ['agents', 'business', 'safety'],
  a11y: ['systems', 'enterprise'],
  gather: ['consumer'],
};

export function tagText(text) {
  const out = [];
  for (const [k, t] of Object.entries(TOPICS)) if (t.re.test(text)) out.push(k);
  return out;
}

export function createAttention(works, { onShift }) {
  const topic = Object.fromEntries(Object.keys(TOPICS).map(k => [k, 0]));
  const dwell = {};          // ms per work
  const seen = new Set();
  const log = [];            // short human-readable trail for the AI
  let cur = null, since = 0, lastTop = '';

  const bump = (k, v, why) => {
    if (!(k in topic)) return;
    topic[k] = Math.max(-2, Math.min(12, topic[k] + v));
    if (why) { log.push(why); if (log.length > 14) log.shift(); }
    check();
  };
  function check() {
    const top = topTopics(2).map(t => t[0]).join(',');
    if (top && top !== lastTop) { const prev = lastTop; lastTop = top; onShift && onShift({ prev, top: topTopics(3) }); }
  }
  function topTopics(n = 3) {
    return Object.entries(topic).filter(([, v]) => v > .6).sort((a, b) => b[1] - a[1]).slice(0, n);
  }

  function enter(id) {
    leave();
    cur = id; since = performance.now();
    if (id) seen.add(id);
  }
  function leave() {
    if (!cur) return;
    const ms = performance.now() - since;
    dwell[cur] = (dwell[cur] || 0) + ms;
    const ts = WORK_TOPICS[cur] || [];
    if (ms < 2200) { ts.forEach(t => bump(t, -.35)); log.push(`skimmed ${cur}`); }      // skimming says something too
    else { const w = Math.min(ms, 30000) / 9000; ts.forEach((t, i) => bump(t, w * (1 - i * .12), null)); log.push(`stayed ${Math.round(ms / 1000)}s on ${cur}`); }
    cur = null;
    check();
  }
  // live: the longer you stay, the more it counts (no need to leave)
  setInterval(() => {
    if (!cur || document.hidden) return;
    const ms = performance.now() - since;
    if (ms > 6000) (WORK_TOPICS[cur] || []).slice(0, 2).forEach(t => bump(t, .12));
  }, 2000);

  return {
    enter, leave,
    hoverTopic(k, word) { bump(k, .5, `lingered on "${word}"`); },
    watched(id) { (WORK_TOPICS[id] || []).forEach(t => bump(t, .6)); log.push(`watched the ${id} video`); },
    moreLike(id) { (WORK_TOPICS[id] || []).forEach(t => bump(t, 1.4)); log.push(`asked for more like ${id}`); },
    asked(q) { tagText(q).forEach(t => bump(t, 3)); log.push(`typed "${q}"`); },
    top: topTopics,
    dims() {
      const d = {};
      for (const [k, v] of Object.entries(topic)) for (const [dim, w] of Object.entries(TOPIC_DIMS[k])) d[dim] = (d[dim] || 0) + Math.max(0, v) * w;
      return d;
    },
    score(id) {
      return (WORK_TOPICS[id] || []).reduce((s, t, i) => s + Math.max(0, topic[t]) * (1 - i * .1), 0) - (seen.has(id) ? 99 : 0);
    },
    reasonFor(id) {
      const best = (WORK_TOPICS[id] || []).map(t => [t, topic[t]]).sort((a, b) => b[1] - a[1])[0];
      return best && best[1] > .6 ? TOPICS[best[0]].label : null;
    },
    signals() { return { trail: log.slice(-10), top: topTopics(4).map(([k, v]) => `${TOPICS[k].label} ${v.toFixed(1)}`), seen: [...seen] }; },
    get seen() { return seen; },
    get strength() { return topTopics(1)[0]?.[1] || 0; },
  };
}
