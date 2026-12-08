// Evidence that appears while the site talks: numbers, bars, before→after,
// pipelines. Type and thin lines only — no boxes. Every value comes from
// facts.json, which is copied from the case studies.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (v, unit = '') => (typeof v === 'number' ? (Number.isInteger(v) ? v : v.toFixed(v < 1 ? 2 : 1)) : esc(v)) + (unit && typeof v === 'number' ? unit : '');

export function chart(f) {
  const head = `<p class="ch__label">${esc(f.label)}</p>`;
  if (f.kind === 'bars') {
    const max = f.max || Math.max(...f.bars.map(b => b[1]));
    return `<figure class="ch ch--bars">${head}${f.bars.map(([name, v, shown], i) => `
      <div class="ch__row" style="--w:${(v / max * 100).toFixed(1)}%;--d:${i * 140}ms">
        <span class="ch__name">${esc(name)}</span>
        <span class="ch__bar"><i></i></span>
        <span class="ch__val">${shown ? esc(shown) : fmt(v, f.unit)}</span>
      </div>`).join('')}</figure>`;
  }
  if (f.kind === 'shift') {
    return `<figure class="ch ch--shift">${head}
      <div class="ch__shift"><span class="ch__from">${fmt(f.from, f.unit)}</span><span class="ch__arrow"><i></i></span><span class="ch__to">${fmt(f.to, f.unit)}</span></div>
      ${f.note ? `<p class="ch__note">${esc(f.note)}</p>` : ''}</figure>`;
  }
  if (f.kind === 'flow') {
    return `<figure class="ch ch--flow">${head}<ol class="ch__flow">${f.steps.map(([n, t], i) => `<li style="--d:${i * 180}ms"><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join('')}</ol></figure>`;
  }
  return `<figure class="ch ch--stats">${head}<div class="ch__stats">${f.stats.map(([n, t], i) => `<p style="--d:${i * 160}ms"><b>${esc(n)}</b><span>${esc(t)}</span></p>`).join('')}</div></figure>`;
}
