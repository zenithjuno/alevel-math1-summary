/* CHUT Math Summary Web v2 — Lightweight Zero-Dependency Interaction Layer */
(() => {
  const store = {
    get(k) { try { return localStorage.getItem('chut_v2_' + k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('chut_v2_' + k, v); } catch {} }
  };

  // 1. Restore theme & text size
  const savedTheme = store.get('theme');
  if (savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  if (store.get('size') === 'large') {
    document.documentElement.setAttribute('data-size', 'large');
  }

  function syncTopButtons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.textContent = isDark ? 'สว่าง' : 'มืด';
    const sizeBtn = document.getElementById('sizeBtn');
    if (sizeBtn) sizeBtn.classList.toggle('active', document.documentElement.getAttribute('data-size') === 'large');
  }
  syncTopButtons();

  window.toggleTheme = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store.set('theme', next);
    syncTopButtons();
  };

  window.toggleSize = () => {
    const isLarge = document.documentElement.getAttribute('data-size') === 'large';
    const next = isLarge ? 'normal' : 'large';
    document.documentElement.setAttribute('data-size', next);
    store.set('size', next);
    syncTopButtons();
  };

  // 2. Reading Mode Switcher (Full Learn vs Quick Cram)
  window.setMode = (mode) => {
    document.body.classList.toggle('cram-mode', mode === 'cram');
    document.querySelectorAll('.segmented button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    store.set('mode', mode);
  };
  if (document.body.dataset.chapter && store.get('mode') === 'cram') {
    window.setMode('cram');
  }

  // 3. Worked Example Hint & Solution Toggles
  window.toggleBlock = (id, btn, showLabel, hideLabel) => {
    const el = document.getElementById(id);
    if (!el) return;
    const open = el.classList.toggle('open');
    btn.textContent = open ? hideLabel : showLabel;
    btn.setAttribute('aria-expanded', String(open));
  };

  // 4. Interactive Quick Check
  window.answerQuiz = (btn, quizId, isCorrect) => {
    const group = btn.closest('.check-options');
    group.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(isCorrect ? 'correct' : 'wrong');
    const fb = document.getElementById(quizId + '-fb');
    if (fb) {
      fb.innerHTML = '<strong>' + (isCorrect ? 'ถูกต้อง' : 'ยังไม่ถูก') + '</strong> ' + (btn.dataset.feedback || '').replace(/^ถูกต้อง!?\s*/, '');
      fb.className = 'check-feedback show ' + (isCorrect ? 'is-ok' : 'is-wrong');
    }
  };

  // 5. Mobile Sidebar Drawer
  window.toggleSidebar = (force) => {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('drawerBackdrop');
    if (!sb) return;
    const open = typeof force === 'boolean' ? force : !sb.classList.contains('mobile-open');
    sb.classList.toggle('mobile-open', open);
    if (bd) bd.classList.toggle('open', open);
  };

  // 6. Search Modal (⌘K)
  window.openSearch = () => {
    const m = document.getElementById('searchModal');
    if (!m) return;
    m.classList.add('open');
    const inp = document.getElementById('searchInput');
    if (inp) setTimeout(() => { inp.focus(); inp.select(); }, 20);
  };
  window.closeSearch = () => {
    const m = document.getElementById('searchModal');
    if (m) m.classList.remove('open');
  };
  const chapterOf = u => u.slice(0, 9);
  window.filterSearch = (q) => {
    const box = document.getElementById('searchResults'), all = window.SEARCH || [];
    if (!box) return;
    const words = (q || '').trim().toLowerCase().split(/\s+/).filter(Boolean), here = document.body.dataset.chapter;
    let hit = all.filter(e => words.length ? words.every(w => e.join(' ').toLowerCase().includes(w)) : here ? chapterOf(e[0]) === here : e[0].endsWith('#sec-0'));
    if (words.length) {
      const rank = e => (words.every(w => e[1].toLowerCase().includes(w)) ? 0 : 2) + (chapterOf(e[0]) === here ? 0 : 1);
      hit = hit.map((e, i) => [rank(e), i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    }
    box.textContent = '';
    for (const e of hit) {
      const a = document.createElement('a'), t = document.createElement('strong'), d = document.createElement('small');
      a.className = 'modal-item'; a.href = chapterOf(e[0]) === here ? e[0].slice(9) : e[0]; a.onclick = () => closeSearch();
      t.textContent = e[1]; d.textContent = e[2]; a.append(t, d); box.append(a);
    }
    if (!hit.length) { const p = document.createElement('p'); p.className = 'modal-empty'; p.textContent = 'ไม่พบคำนี้ ลองใช้คำที่สั้นลง'; box.append(p); }
  };
  filterSearch('');

  // Chrome เผื่อที่ว่างหลังเครื่องหมายรากกว้างเกินจริง: วัดแล้วดึงกลับ (Safari ไม่มีผล)
  const fixRoots = () => document.querySelectorAll('msqrt,mroot').forEach(e => {
    if (e.style.marginRight) return;
    const k = e.localName === 'mroot' ? e.firstElementChild : e.lastElementChild;
    if (!k || !e.offsetParent && !e.getClientRects().length) return;
    const gap = (e.getBoundingClientRect().right - k.getBoundingClientRect().right) / parseFloat(getComputedStyle(e).fontSize);
    if (gap > .12) e.style.marginRight = (.06 - gap).toFixed(3) + 'em';
  });
  document.fonts.ready.then(() => [...Array(3)].forEach(fixRoots));
  document.addEventListener('click', () => setTimeout(fixRoots, 0));

  // 7. QR Modal
  window.openQR = () => {
    const m = document.getElementById('qrModal');
    if (m) m.classList.add('open');
  };
  window.closeQR = () => {
    const m = document.getElementById('qrModal');
    if (m) m.classList.remove('open');
  };
  window.copyPageUrl = (btn) => {
    const url = btn.dataset.url || location.href;
    navigator.clipboard?.writeText(url).then(() => {
      const old = btn.textContent;
      btn.textContent = 'คัดลอกแล้ว';
      setTimeout(() => { btn.textContent = old; }, 1600);
    });
  };

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      window.openSearch();
    } else if (e.key === 'Escape') {
      window.closeSearch();
      window.closeQR();
      window.toggleSidebar(false);
    }
  });

  // 8. Scroll progress, Active TOC highlight, Back-to-top, and Resume State
  const bar = document.getElementById('progressBar');
  const toTop = document.getElementById('toTop');
  const chapterFile = document.body.dataset.chapter;
  const chapterTitle = document.body.dataset.chapterTitle;

  const sections = [...document.querySelectorAll('article.lesson [id^="sec-"]')];
  const tocLinks = [...document.querySelectorAll('.toc-links a')];

  function onScroll() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    if (toTop) toTop.classList.toggle('show', y > 420);

    if (sections.length && tocLinks.length) {
      let currentId = sections[0].id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= 120) currentId = sec.id;
      }
      tocLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + currentId));
    }

    if (chapterFile) {
      store.set('last_file', chapterFile);
      store.set('last_title', chapterTitle || chapterFile);
      store.set('last_y', String(Math.round(y)));
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Restore scroll if coming from "อ่านต่อ"
  if (chapterFile && location.hash === '#resume') {
    const lastY = parseInt(store.get('last_y') || '0', 10);
    if (lastY > 80) setTimeout(() => window.scrollTo({ top: lastY, behavior: 'instant' }), 40);
  }

  // Hydrate Home Resume Card if present
  const resumeTitle = document.getElementById('resumeTitle');
  const resumeLink = document.getElementById('resumeLink');
  if (resumeTitle && resumeLink) {
    const lf = store.get('last_file');
    const lt = store.get('last_title');
    if (lf && lt) {
      resumeTitle.textContent = lt;
      resumeLink.setAttribute('href', lf + '#resume');
    }
  }
})();
