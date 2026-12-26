/* ส่วนโต้ตอบของหน้าเรียนและหน้าแรก (โครงหน้าจัดไว้แล้วตอนสร้างเว็บด้วย bake.js) */
(() => {
  'use strict';
  const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const get = k => { try { return localStorage.getItem('chut_v2_' + k); } catch { return null; } }, set = (k, v) => { try { v === null ? localStorage.removeItem('chut_v2_' + k) : localStorage.setItem('chut_v2_' + k, v); } catch {} };
  const el = (t, c, s) => { const e = D.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const file = D.body.dataset.chapter, art = $('article.lesson'), TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // ปุ่มขึ้นบน: โผล่เฉพาะตอนเลื่อนย้อนขึ้น / ปุ่มมืดสว่างมีชื่อให้โปรแกรมอ่านจอ
  { const t = $('#toTop'); let y0 = scrollY; if (t) addEventListener('scroll', () => { const y = scrollY; if (y < y0 - 6 && y > 420) t.classList.add('up'); else if (y > y0 + 2 || y <= 420) t.classList.remove('up'); y0 = y; }, { passive: true });
    const p = $('.qr-box p'); if (p) { const u = p.textContent.replace('https://', ''), i = u.indexOf('/') + 1; p.textContent = ''; [u.slice(0, i), u.slice(i)].forEach(x => { if (x) p.append(el('span', 'nb', x), el('wbr')); }); } }

  // ค้นหา: เห็นสูตรในผลค้น แตะแล้วไปที่สูตรนั้น (โหลดรายการสูตรเมื่อเปิดช่องค้นหาครั้งแรก)
  { const box = $('#searchResults'), inp = $('#searchInput'); if (box && inp) {
    const norm = s => s.toLowerCase().replace(/\s+/g, ''), old = window.filterSearch, openOld = window.openSearch; let F = null;
    const prep = () => { if (F || !window.FORMULAS) return; const tmp = el('div'); F = window.FORMULAS.map(f => { tmp.innerHTML = f[7]; return { f, k: norm(f[6] + '|' + f[8] + '|' + f[4] + '|' + tmp.textContent), n: norm(f[6]) }; }); };
    const flash = () => { const e = location.hash.startsWith('#f-') && D.getElementById(location.hash.slice(1)); if (!e) return; e.scrollIntoView({ block: 'center' }); e.classList.remove('found'); void e.offsetWidth; e.classList.add('found'); };
    addEventListener('hashchange', flash); addEventListener('load', () => setTimeout(flash, 350));
    const bar = el('div', 'find-bar'), x = el('button', '', 'ปิด'); x.type = 'button'; x.onclick = () => closeSearch(); inp.before(bar); bar.append(inp, x);
    const tips = (inp.placeholder.split('เช่น')[1] || '').split(',').map(s => s.trim()).filter(Boolean); inp.placeholder = 'ชื่อสูตร หรือหัวข้อ';
    window.openSearch = () => { openOld(); if (window.FORMULAS) prep(); else if (!$('#fml')) { const s = el('script'); s.id = 'fml'; s.src = 'assets/formulas.js'; s.onload = () => { prep(); if (inp.value) filterSearch(inp.value); }; D.body.append(s); } };
    window.filterSearch = q => {
      old(q); const words = (q || '').trim().split(/\s+/).map(norm).filter(Boolean);
      if (!words.length) { if (tips.length) { const p = el('div', 'find-tips'); p.append(el('span', '', 'ลองค้น')); tips.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { inp.value = t; filterSearch(t); }; p.append(b); }); box.prepend(p, el('div', 'find-h', file ? 'หัวข้อในบทนี้' : 'ทุกบท')); } return; }
      if (!F) return; const rank = o => (words.every(w => o.n.includes(w)) ? 0 : 2) + (o.f[0] === file ? 0 : 1);
      const hit = F.filter(o => words.every(w => o.k.includes(w))).map((o, i) => [rank(o), i, o.f]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 15).map(a => a[2]); if (!hit.length) return;
      $('.modal-empty', box)?.remove(); if ($('.modal-item', box)) box.prepend(el('div', 'find-h', 'หัวข้อ'));
      const g = D.createDocumentFragment(); g.append(el('div', 'find-h', 'สูตร'));
      hit.forEach(f => { const a = el('a', 'find-f'), h = el('span', 'find-top'), n = el('strong'), m = el('span', 'find-m'); n.innerHTML = f[5]; h.append(n, el('small', '', f[3] + ' ' + f[4])); m.innerHTML = f[7]; a.append(h, m); a.href = (f[0] === file ? '' : f[0]) + '#f-' + f[1] + '-' + f[2]; a.onclick = () => { closeSearch(); setTimeout(flash, 30); }; g.append(a); });
      box.prepend(g); box.scrollTop = 0;
      $$('.find-m', box).forEach(m => { const w = Math.max(0, ...$$('math,.eqs', m).map(e => e.getBoundingClientRect().width)), W = m.clientWidth - 20; if (w > W && w) m.style.fontSize = Math.max(.6, W / w * .98) + 'em'; });
    };
    filterSearch('');
  } }

  // หน้าแรก: ปุ่มหลักตามที่อ่านค้างจริง และบทที่อ่านแล้ว
  const go = $('#heroGo');
  if (go) {
    const f = get('last_file'), t = get('last_title'), sec = get('last_sec'); if (f && t && +get('last_y') > 80) { go.href = f + '#resume'; const s = $('strong', go); $('small', go).textContent = 'อ่านต่อจากที่ค้างไว้'; s.textContent = t; if (sec) s.append(el('em', '', sec)); }
    $$('.ch-more').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', String(b.parentElement.classList.toggle('more'))));
    $$('.cluster').forEach(c => { const L = $$('.chapter-list>li>a', c), k = L.filter(a => { const v = get('done_' + a.getAttribute('href')) === '1'; if (v) { const s = el('span', 'ch-ok'); s.innerHTML = TICK + 'อ่านแล้ว'; a.append(s); } return v; }).length; if (k) $('h2 span', c).textContent = 'อ่านแล้ว ' + k + ' จาก ' + L.length + ' บท'; });
  }
  if (!art) return;

  // แถบบนบอกหัวข้อที่อ่านอยู่ + แผ่นรายชื่อหัวข้อ + เมนู
  const secs = $$('[id^="sec-"]', art), name = new Map($$('.toc-links a').map(a => [a.getAttribute('href').slice(1), a.textContent.trim()])), split = t => { const m = t.match(/^(\d+\.\d+)\s+(.*)$/); return m ? [m[1], m[2]] : ['', t]; };
  const now = el('button', 'now'); now.type = 'button'; now.setAttribute('aria-haspopup', 'dialog'); now.innerHTML = '<span class="now-t"><small></small><strong></strong></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'; $('.brand').after(now);
  const back = el('div', 'secs-back'); back.innerHTML = '<div class="secs" role="dialog" aria-modal="true" aria-label="หัวข้อในบทนี้"><div class="secs-head"><span><small>หัวข้อในบทนี้</small><strong></strong></span><button type="button" class="secs-x">ปิด</button></div><ul></ul></div>'; $('strong', back).textContent = D.body.dataset.chapterTitle; D.body.append(back);
  const ul = $('ul', back), sb = $('#sidebar'), side = $$('.nav-sections a', sb), cur0 = $('a.current', sb);
  secs.forEach(s => { const [n, t] = split(name.get(s.id) || ''), li = el('li'), a = el('a'), x = el('span'), i = el('span', 'secs-n' + (n ? '' : ' first'), n || '★'); a.href = '#' + s.id; a.dataset.id = s.id;
    const has = n ? $$('.rule-card-head>:first-child', s).map(e => e.textContent.trim()).slice(0, 4).join(', ') : 'สูตรและหลักที่ต้องจำของทั้งบท'; x.append(el('strong', '', t)); if (has) x.append(el('small', '', has)); a.append(i, x); a.onclick = () => shut(); li.append(a); ul.append(li); });
  let cur = secs[0].id; const head = $('.mode-bar') || secs[0];
  const upd = () => { D.body.classList.toggle('in-sec', head.getBoundingClientRect().bottom < 56); let c = secs[0].id; for (const s of secs) if (s.getBoundingClientRect().top <= 140) c = s.id; if (c === cur && now.dataset.on) return; cur = c; now.dataset.on = 1;
    const [n, t] = split(name.get(cur) || ''); $('small', now).textContent = n ? 'หัวข้อ ' + n : 'บทนี้มี ' + (secs.length - 1) + ' หัวข้อ'; $('strong', now).textContent = t; now.setAttribute('aria-label', 'อยู่ที่ ' + (n ? n + ' ' : '') + t + ' แตะเพื่อเลือกหัวข้ออื่น');
    side.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur)); if (pres) pres.textContent = (n ? n + ' ' : '') + t; set('last_sec', n ? n + ' ' + t : ''); };
  const shut = () => { if (back.classList.contains('open')) { back.classList.remove('open'); now.focus({ preventScroll: true }); } };
  now.onclick = () => { upd(); back.classList.add('open'); $$('a', ul).forEach(a => a.classList.toggle('on', a.dataset.id === cur)); const o = $('.on', ul); if (o) ul.scrollTop = Math.max(0, o.offsetTop - ul.clientHeight / 2); $('.secs-x', back).focus({ preventScroll: true }); };
  back.onclick = e => { if (e.target === back) shut(); }; $('.secs-x', back).onclick = shut;
  const show = () => { if (cur0) sb.scrollTop = Math.max(0, cur0.getBoundingClientRect().top - sb.getBoundingClientRect().top + sb.scrollTop - 150); };
  const tgl = window.toggleSidebar; window.toggleSidebar = f => { tgl(f); if (sb.classList.contains('mobile-open')) show(); };

  // โหมดฉายจอ
  let pres = null; { const act = $('.top-actions'), b = el('button', 'util-btn present-btn', 'ฉายจอ'), n = el('div', 'present-nav'); b.type = 'button'; n.innerHTML = '<button type="button" aria-label="หัวข้อก่อนหน้า">‹</button><span></span><button type="button" aria-label="หัวข้อถัดไป">›</button>'; act.prepend(b); act.before(n); pres = $('span', n);
    const step = d => { const s = secs[Math.min(secs.length - 1, Math.max(0, secs.findIndex(s => s.id === cur) + d))]; if (s) s.scrollIntoView(); }, on = v => { upd(); const keep = D.getElementById(cur); H.classList.toggle('present', v); b.textContent = v ? 'เลิกฉาย' : 'ฉายจอ'; if (window.relayout) relayout(); if (keep && scrollY > 200) keep.scrollIntoView({ behavior: 'instant' }); };
    n.children[0].onclick = () => step(-1); n.children[2].onclick = () => step(1); b.onclick = () => on(!H.classList.contains('present'));
    addEventListener('keydown', e => { if (e.key === 'Escape') shut(); if (!H.classList.contains('present') || e.target.closest('input') || $('.modal-backdrop.open')) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') on(false); }); }
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); if (innerWidth > 900) show();

  // ปิดสูตรไว้ลองนึก
  { const REL = /^[=≤≥<>≡⊆∈⟺⟹≠≈]$/, mark = m => { if (m.dataset.rc) return; m.dataset.rc = 1; const q = $$('.qx', m); if (q.length) return q.forEach(e => e.classList.add('rc-h'));
      $$('math', m).forEach(x => { const k = [...x.children], i = k.findIndex(e => e.localName === 'mo' && REL.test(e.textContent.trim())); if (i < 1) return x.classList.add('rc-h'); const r = D.createElementNS('http://www.w3.org/1998/Math/MathML', 'mrow'); r.setAttribute('class', 'rc-h'); k[i].after(r); r.append(...k.slice(i + 1)); }); };
    $$('.rc-bar').forEach(b => { const g = b.nextElementSibling, t = $('button', b), n = b.firstElementChild.textContent;
      t.onclick = () => { const on = g.classList.toggle('recall'); $$('.rule-card', g).forEach(c => c.classList.remove('seen')); if (on) $$('.rule-card-math', g).forEach(mark); t.setAttribute('aria-pressed', String(on)); t.lastElementChild.textContent = on ? 'เปิดทั้งหมด' : 'ปิดไว้ลองนึก'; b.firstElementChild.textContent = on ? 'แตะกรอบเพื่อเปิดดู' : n; };
      g.addEventListener('click', e => { const c = e.target.closest('.rule-card'); if (c && g.classList.contains('recall')) c.classList.toggle('seen'); }); }); }

  // เปิดวิธีคิดทีละขั้น
  $$('.solution-body').forEach(b => {
    const U = []; let hold = [];
    [...b.children].forEach(c => {
      if (c.classList.contains('eq-stack')) [...c.children].forEach(s => { hold.push(s); if ($('.eq-note', s) || !s.matches('.eq-step')) { U.push(hold); hold = []; } });
      else if (c.classList.contains('eq-conclusion')) { if (hold.length) { U.push(hold); hold = []; } U.push([c]); }
      else { if (c.matches('.math-display') && hold.some(h => h.matches('.math-display'))) { U.push(hold); hold = []; } hold.push(c); } });
    if (hold.length) U.push(hold); if (U.length < 3) return;
    const nav = el('div', 'step-nav'), nx = el('button', 'step-next'), all = el('button', 'step-all', 'ดูทั้งหมด'), stacks = $$('.eq-stack', b); nx.type = all.type = 'button'; nav.classList.add('sol-hide'); nav.append(nx, all); b.append(nav); let k = 1;
    const show = anim => { U.forEach((u, i) => u.forEach(e => { const h = i >= k; if (anim && !h && e.classList.contains('sol-hide')) e.classList.add('sol-new'); e.classList.toggle('sol-hide', h); }));
      stacks.forEach(s => s.classList.toggle('sol-hide', [...s.children].every(x => x.classList.contains('sol-hide')))); nav.classList.toggle('sol-hide', k >= U.length); const last = k === U.length - 1; nx.textContent = last ? 'ดูคำตอบ' : 'ขั้นต่อไป'; if (!last) nx.append(el('small', '', 'เห็นแล้ว ' + k + ' จาก ' + (U.length - 1) + ' ขั้น')); };
    const btn = $$('.btn-primary', b.closest('.example-block')).find(x => (x.getAttribute('onclick') || '').includes("'" + b.id + "'"));
    btn && btn.addEventListener('click', () => { if (b.classList.contains('open')) { k = 1; show(); if (window.relayout) relayout(); } });
    nx.onclick = () => { k++; show(1); if (k >= U.length) btn && btn.focus({ preventScroll: true }); }; all.onclick = () => { k = U.length; show(1); btn && btn.focus({ preventScroll: true }); };
  });

  // โจทย์สั้นค้างใต้แถบบนตอนไล่วิธีคิด: ใส่เงาเมื่อค้างจริง
  { const P = $$('.example-problem').map(p => [p, p.closest('.example-block')]).map(([p, b]) => [p, $('.example-controls', b), $('.solution-body', b)]).filter(a => a[1] && a[2]);
    const st = () => P.forEach(([p, c, s]) => p.classList.toggle('stuck', p.classList.contains('pin') && s.classList.contains('open') && c.getBoundingClientRect().top < p.getBoundingClientRect().bottom - 4)); addEventListener('scroll', st, { passive: true }); D.addEventListener('click', () => setTimeout(st, 60)); }

  // ท้ายบท: ทำเครื่องหมายว่าอ่านแล้ว
  { const b = $('.fin-done'); if (b) { const draw = () => { const v = get('done_' + file) === '1'; b.classList.toggle('yes', v); b.setAttribute('aria-pressed', String(v)); $('span', b).textContent = v ? 'อ่านบทนี้แล้ว' : 'ทำเครื่องหมายว่าอ่านแล้ว'; }; b.onclick = () => { set('done_' + file, get('done_' + file) === '1' ? null : '1'); draw(); }; draw(); } }
})();
