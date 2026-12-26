/* จัดหน้าตามความกว้างจริงในรอบเดียว: ชื่อสั้นไม่ตัดบรรทัด, สูตรสั้นวางคู่, ตัวเลือกหลายคอลัมน์, ย่อสูตรที่ยาวเกินช่อง, เหตุผลข้างสมการ, โจทย์ค้างบน */
(function () {
  'use strict';
  const root = document.querySelector('.lesson') || document.querySelector('main');
  if (!root) return;
  const MIN = 0.72;
  const inner = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth); };
  const shown = e => e.getClientRects().length > 0;
  function limit(m) {
    let b = Math.min(inner(root), document.documentElement.clientWidth);
    const box = m.closest('.trap-note,.check-block,.example-problem,.hint-box,.opt-btn,.rule-card-math,.rule-card,.facts dd,.math-anchor .facts,.eq-stack,.math-display,.pair>div');
    if (box) b = Math.min(b, inner(box));
    return b;
  }
  function groups() {
    root.querySelectorAll('.eqs,.facts.al').forEach(g => {
      if (!shown(g)) return;
      const box = g.closest('.rule-card-math,.math-anchor,.overview dd,.quick-ledger,.math-display') || g, lim = Math.min(inner(box), inner(root)), f = parseFloat(g.style.getPropertyValue('--f') || 1);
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
  const box = e => e.getBoundingClientRect(), $$ = (q, r = root) => [...r.querySelectorAll(q)];
  // ชื่อสั้นอยู่บรรทัดเดียว
  function labels() {
    $$('.facts.pairs').forEach(g => { if (!shown(g)) return; const W = box(g).width;
      $$('dt', g).forEach(t => { t.classList.remove('keep'); const o = t.style.cssText; t.style.cssText = 'white-space:nowrap;display:inline-block;width:max-content;min-width:0;padding-right:0'; const w = box(t).width; t.style.cssText = o; if (w <= W * .4) t.classList.add('keep'); }); });
  }
  // สูตรสั้นที่ติดกันวางคู่กัน (ช่องแคบกว่า 600)
  function pairs() {
    $$('.rule-grid').forEach(g => { if (!shown(g) || g.clientWidth >= 600 || g.clientWidth < 300) return;
      const C = [...g.children], half = (g.clientWidth - 14) / 2 - 18;
      const f = C.map(c => { const m = c.querySelector('.rule-card-math'); if (!m || /[ก-๙]{2,}/.test(m.textContent)) return 0; const a = $$('math', m).map(box); if (!a.length) return 0;
        const w = Math.max(...a.map(x => x.right)) - Math.min(...a.map(x => x.left)), nm = $$('.rule-card-note math', c).map(e => box(e).width); return !w || nm.length && Math.max(...nm) > half + 12 ? 0 : half / w; });
      for (let i = 0; i < C.length - 1; i++) if (f[i] >= .9 && f[i + 1] >= .9) { const w = document.createElement('div'), k = Math.min(1, f[i], f[i + 1]); w.className = 'rule-two on'; C[i].before(w); w.append(C[i], C[i + 1]); $$('.rule-card-math', w).forEach(m => m.style.setProperty('--two', k.toFixed(3))); i++; } });
  }
  // ตัวเลือกสั้น: สองหรือสี่คอลัมน์
  function options() {
    const wid = e => { const g = document.createRange(); g.selectNodeContents(e); return box(g).width; };
    $$('.check-options[data-one]').forEach(o => { if (!o.clientWidth) return; const T = $$('.opt-btn>span:last-child', o), fs = parseFloat(getComputedStyle(o).fontSize), W = o.clientWidth;
      const need = Math.max(...T.map(wid)) + fs * 1.75 + 36, one = T.every(t => box(t).height < fs * 4), n = one && need <= (W - 30) / 4 ? 4 : one && need <= (W - 10) / 2 ? 2 : 1;
      if (n > 1) { o.classList.remove('one'); o.classList.add('fit', 'c' + n); } });
  }
  // เหตุผลสั้นอยู่ท้ายบรรทัดสมการ เรียงเป็นแนวเดียว
  function notes() {
    $$('.eq-stack').forEach(s => { s.classList.remove('has-side', 'sideok'); $$('.eq-note.sn', s).forEach(n => { n.classList.remove('sn'); n.style.cssText = ''; });
      if (s.classList.contains('narrow') || !shown(s)) return; const S = box(s), W = s.clientWidth;
      if (wide.matches && s.closest('.solution-body.open') && s.classList.contains('side') && W >= 380 && W < 600) { const m = Math.max(0, ...$$('.eq-x math,.eq-x .nb', s).map(e => box(e).right - S.left)); if (m + 165 <= W) { s.classList.add('sideok'); return; } }
      if (W >= 600 || document.documentElement.classList.contains('printing')) return; const L = []; // ตอนพิมพ์วางใต้บรรทัด กันหลุดคอลัมน์
      $$('.eq-step>.eq-note', s).forEach(n => { const x = [...n.parentElement.children].filter(e => e.classList.contains('eq-x')).pop(); if (!x) return; const m = $$('math', x).map(e => box(e).right - S.left); if (!m.length) return;
        const rg = document.createRange(); rg.selectNodeContents(n); const rc = [...rg.getClientRects()].filter(r => r.width); if (!rc.length) return; const fs = parseFloat(getComputedStyle(n).fontSize); if (Math.max(...rc.map(r => r.bottom)) - Math.min(...rc.map(r => r.top)) > fs * 2.9) return;
        L.push({ n, x, w: Math.max(...rc.map(r => r.right)) - Math.min(...rc.map(r => r.left)) + 14, r: Math.max(...m) + 14 }); });
      let best = [], bx = 0; L.forEach(c => { const left = W - c.w - 1, k = L.filter(a => a.w <= c.w && a.r <= left); if (k.length > best.length || k.length === best.length && left > bx) { best = k; bx = left; } });
      if (!best.length) return; s.classList.add('has-side'); s.style.setProperty('--nx', bx + 'px'); best.forEach(a => a.n.classList.add('sn'));
      const top = box(s).top; best.forEach(a => { const b = box(a.x); a.y = (b.top + b.bottom) / 2 - top; }); best.forEach(a => a.n.style.setProperty('--ny', a.y + 'px')); });
    // แนว = คงที่ตั้งแต่ขั้นแรก แม้ขั้นถัดไปยังไม่เปิด
    $$('.eq-stack').forEach(s => { const L = $$('.eq-l', s); if (!L.length || !shown(s)) return; L[0].style.minWidth = ''; if (s.classList.contains('narrow') || !s.querySelector('.sol-hide')) return; L[0].style.minWidth = Math.max(...L.map(l => box(l).width)).toFixed(1) + 'px'; });
  }
  const wide = matchMedia('(min-width:1160px)');
  const pins = () => $$('.example-problem').forEach(p => { p.classList.remove('pin', 'stuck'); if (!p.querySelector('svg,img') && box(p).height <= Math.min(150, innerHeight * .22)) p.classList.add('pin'); });
  $$('.check-options.one').forEach(o => o.dataset.one = 1);
  function fit() {
    const H = document.documentElement; H.classList.add('measuring');
    $$('.rule-two').forEach(w => w.replaceWith(...w.children)); $$('.rule-card-math').forEach(m => m.style.removeProperty('--two'));
    $$('.check-options[data-one]').forEach(o => { o.classList.remove('fit', 'c2', 'c4'); o.classList.add('one'); });
    $$('.eq-stack.has-side,.eq-stack.sideok').forEach(s => { s.classList.remove('has-side', 'sideok'); $$('.eq-note.sn', s).forEach(n => { n.classList.remove('sn'); n.style.cssText = ''; }); });
    root.querySelectorAll('math[data-fit]').forEach(m => { delete m.dataset.fit; m.style.fontSize = ''; });
    root.querySelectorAll('.rule-card[data-long]').forEach(c => { c.classList.remove('long'); delete c.dataset.long; });
    root.querySelectorAll('.eqs,.facts.al').forEach(g => g.style.removeProperty('--f'));
    root.querySelectorAll('.nb[data-wrap]').forEach(e => { e.style.whiteSpace = ''; delete e.dataset.wrap; });
    root.querySelectorAll('.eq-stack.narrow').forEach(e => e.classList.remove('narrow'));
    root.querySelectorAll('.table-wrap>table').forEach(t => { t.style.zoom = ''; t.classList.remove('tight'); });
    labels(); pairs(); options();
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
      for (let k = 0.95; b.scrollWidth > b.clientWidth + 1 && k >= 0.7; k -= 0.05) t.style.zoom = k.toFixed(2);
    });
    notes(); pins(); H.classList.remove('measuring');
  }
  // วัดซ้ำหลังหน้านิ่ง
  function settle() { const H = document.documentElement; H.classList.add('measuring'); let hit = false; for (let i = 0; i < 4 && pass(MIN); i++) hit = true; if (hit) notes(); H.classList.remove('measuring'); }
  let last = '', wait = 0, again = 0;  // again: วัดซ้ำหลังหน้านิ่ง เผื่อขนาดเพิ่งเปลี่ยน
  const key = () => [root.clientWidth, getComputedStyle(document.body).fontSize, document.body.className, document.documentElement.className.replace('measuring', '').trim(), root.querySelectorAll('.open,.is-open').length].join();
  function check() { clearTimeout(wait); wait = setTimeout(() => { const k = key(); if (k !== last) { last = k; fit(); clearTimeout(again); again = setTimeout(settle, 250); } }, 20); }
  new ResizeObserver(check).observe(root);
  new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['data-size'] });
  addEventListener('resize', check);
  document.addEventListener('click', check);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { last = ''; check(); });
  window.relayout = () => { last = key(); fit(); clearTimeout(again); again = setTimeout(settle, 250); };
  // พิมพ์: ใส่แบบ A4 สองคอลัมน์ก่อน แล้ววัดสูตรให้พอดีคอลัมน์
  const H = document.documentElement;
  // แยกแต่ละขั้นเป็นก้อนที่ห้ามตัดข้ามหน้า คุมคอลัมน์ซ้ายให้เท่ากันเพื่อให้ = ตรงแนว
  const steps = () => $$('.eq-stack:not(.narrow)').forEach(s => { const L = $$('.eq-l', s).map(l => box(l).width); s.style.setProperty('--lw', Math.ceil(Math.max(0, ...L)) + 1 + 'px'); s.classList.add('pr'); });
  addEventListener('beforeprint', () => { H.classList.add('printing'); fit(); settle(); steps(); });
  addEventListener('afterprint', () => { H.classList.remove('printing'); $$('.eq-stack.pr').forEach(s => { s.classList.remove('pr'); s.style.removeProperty('--lw'); }); window.relayout(); });
})();
