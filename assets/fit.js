/* สูตรที่ยาวกว่าช่อง: ย่อเฉพาะสูตรนั้นให้พอดีจอ ไม่ต้องเลื่อนซ้ายขวา */
(function () {
  'use strict';
  const root = document.querySelector('.lesson') || document.querySelector('main');
  if (!root) return;
  const MIN = 0.72;
  const inner = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth); };
  const shown = e => e.getClientRects().length > 0;
  function limit(m) {
    let b = Math.min(inner(root), document.documentElement.clientWidth);
    const box = m.closest('.trap-note,.check-block,.opt-btn,.rule-card-math,.rule-card,.facts dd,.math-anchor .facts,.eq-stack,.math-display,.pair>div');
    if (box) b = Math.min(b, inner(box));
    return b;
  }
  function groups() {
    root.querySelectorAll('.eqs,.facts.al').forEach(g => {
      if (!shown(g)) return;
      const box = g.closest('.rule-card-math,.math-anchor,.quick-ledger,.math-display') || g, lim = Math.min(inner(box), inner(root)), f = parseFloat(g.style.getPropertyValue('--f') || 1);
      let over = 0, wide = 1;
      g.querySelectorAll('.qx math,.qx .nb').forEach(m => { const r = m.getBoundingClientRect(), o = r.right - lim; if (o > over) { over = o; wide = r.right - m.closest('.eqs,dd').getBoundingClientRect().left; } });
      if (over > 1) g.style.setProperty('--f', Math.max(0.6, f * (wide - over) / wide * 0.985).toFixed(3));
    });
  }
  function pass(min) {
    let hit = false;
    groups();
    root.querySelectorAll('math').forEach(m => {
      if (!shown(m) || m.closest('svg,table,.eqs,.ql,.qr,.qx')) return;
      const r = m.getBoundingClientRect(), over = r.right - limit(m);
      if (over <= 1) return;
      const now = parseFloat(m.dataset.fit || 1), next = Math.max(m.closest('.math-display') ? 0.56 : m.closest('.rule-card-math') ? 0.64 : min, now * (r.width - over) / r.width * 0.985);
      if (next < now - 0.004) { if (!m.dataset.fit) m.dataset.px = parseFloat(getComputedStyle(m).fontSize); m.dataset.fit = next; m.style.fontSize = (m.dataset.px * next).toFixed(2) + 'px'; hit = true; }
    });
    return hit;
  }
  function fit() {
    root.querySelectorAll('math[data-fit]').forEach(m => { delete m.dataset.fit; m.style.fontSize = ''; });
    root.querySelectorAll('.rule-card[data-long]').forEach(c => { c.classList.remove('long'); delete c.dataset.long; });
    root.querySelectorAll('.eqs,.facts.al').forEach(g => g.style.removeProperty('--f'));
    root.querySelectorAll('.nb[data-wrap]').forEach(e => { e.style.whiteSpace = ''; delete e.dataset.wrap; });
    root.querySelectorAll('.eq-stack.narrow').forEach(e => e.classList.remove('narrow'));
    root.querySelectorAll('.table-wrap>table').forEach(t => { t.style.fontSize = ''; t.classList.remove('tight'); });
    // แถวสมการที่ล้นมาก: เปลี่ยนเป็นเรียงลงแทนการย่อจนเล็ก
    root.querySelectorAll('.eq-stack').forEach(e => {
      if (!shown(e)) return;
      const lim = Math.min(inner(e), inner(root));
      if ([...e.querySelectorAll('.eq-x math,.eq-x .nb')].some(m => { const r = m.getBoundingClientRect(); return r.right - lim > r.width * 0.15; })) e.classList.add('narrow');
    });
    // การ์ดกฎบนจอกว้าง: สูตรชนคำอธิบาย ให้คำอธิบายลงไปอยู่ใต้สูตร
    root.querySelectorAll('.rule-card').forEach(c => {
      const m = c.querySelector('.rule-card-math'); if (!m || !shown(m) || getComputedStyle(c).display !== 'grid') return;
      const r = inner(m);
      if ([...m.querySelectorAll('math')].some(x => x.getBoundingClientRect().right > r + 1)) { c.classList.add('long'); c.dataset.long = 1; }
    });
    for (let i = 0; i < 4 && pass(MIN); i++); groups(); groups();
    root.querySelectorAll('.nb').forEach(e => {
      if (!shown(e) || e.closest('svg')) return;
      const box = e.closest('td,th,h2,h3,p,li,dd,dt') || root;
      if (e.childNodes.length > 1 || !e.querySelector('math')) { const lim = Math.min(inner(box), inner(root)); if ([...e.getClientRects()].some(r => r.right > lim + 1)) { e.style.whiteSpace = 'normal'; e.dataset.wrap = 1; } }
    });
    root.querySelectorAll('.table-wrap').forEach(b => {
      const t = b.firstElementChild; if (!t || !shown(b)) return;
      if (b.scrollWidth > b.clientWidth + 1) t.classList.add('tight');
      for (let k = 0.95; b.scrollWidth > b.clientWidth + 1 && k >= 0.7; k -= 0.05) t.style.fontSize = k + 'em';
    });
  }
  let last = '', wait = 0, again = 0;  // again: วัดซ้ำหลังหน้านิ่ง เผื่อขนาดเพิ่งเปลี่ยน
  const key = () => [root.clientWidth, getComputedStyle(document.body).fontSize, document.body.className, root.querySelectorAll('.open,.is-open').length].join();
  function check() { clearTimeout(wait); wait = setTimeout(() => { const k = key(); if (k !== last) { last = k; fit(); clearTimeout(again); again = setTimeout(() => { for (let i = 0; i < 4 && pass(MIN); i++); }, 250); } }, 20); }
  new ResizeObserver(check).observe(root);
  new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['data-size'] });
  addEventListener('resize', check);
  document.addEventListener('click', check);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { last = ''; check(); });
  addEventListener('beforeprint', fit);
})();
