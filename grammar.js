/* Zoomee — Interactive Grammar Learning System.
   Content: data/grammar-data.js (built-in) + data/shared-grammar.json (optional, repo) + teacher content (localStorage).
   Progress: localStorage key "zoomee-grammar-progress". Answers are checked locally against stored answer keys (no AI service). */
const ZoomeeGrammar = (() => {
  const KP = 'zoomee-grammar-progress', KC = 'zoomee-grammar-custom';
  const E = ZL.esc, cats = ZOOMEE_GRAMMAR.categories, presets = ZOOMEE_GRAMMAR.presets;
  const TYPE_LABEL = { mc: 'Chọn đáp án đúng', fill: 'Điền vào chỗ trống', comp: 'Hoàn thành câu', tr: 'Viết lại câu (sentence transformation)', ord: 'Sắp xếp thành câu đúng', err: 'Tìm và sửa lỗi sai', mat: 'Nối cho đúng' };
  let root, P, lessons = [], sharedLayer = {}, timerId = null;
  const S = { tab: 'lessons', view: 'hub', lessonId: null, F: { q: '', level: 'all', cat: 'all' }, setup: { sel: new Set(), level: 'all', n: 10, timed: false }, RUN: null };
  const api = { manager: null };

  /* ---------- content ---------- */
  function buildContent() {
    const M = new Map();
    ZOOMEE_GRAMMAR.lessons.forEach(l => M.set(l.id, { ...l, origin: 'builtin' }));
    const apply = (layer, origin) => {
      const list = Array.isArray(layer.lessons) ? layer.lessons : Object.values(layer.lessons || {});
      list.forEach(l => l && l.id && Array.isArray(l.q) && M.set(l.id, { ...l, origin, edited: M.has(l.id) }));
      (layer.deleted || []).forEach(id => M.delete(id));
    };
    apply(sharedLayer, 'shared'); apply(ZL.load(KC, {}), 'local');
    lessons = [...M.values()];
    const c = document.getElementById('count-grammar'); if (c) c.textContent = lessons.length;
  }
  const lessonOf = id => lessons.find(l => l.id === id);
  const catOf = id => cats.find(c => c.id === id) || { id, name: id, vi: '' };
  const lvOk = (l, lv) => lv === 'all' || l.level === lv || l.level === 'A2-B1';
  const lvLabel = l => String(l.level || '').replace('-', '–');
  const code = l => { const w = l.title.replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };

  /* ---------- progress ---------- */
  function loadP() { const p = ZL.load(KP, {}); P = { lessons: p.lessons || {}, ex: p.ex || {}, topics: p.topics || {}, quizzes: Array.isArray(p.quizzes) ? p.quizzes : [], history: Array.isArray(p.history) ? p.history : [] }; }
  const saveP = () => ZL.save(KP, P);
  const log = text => { P.history.unshift({ t: Date.now(), text }); P.history = P.history.slice(0, 60); };
  const tally = (lid, ok) => { const s = P.topics[lid] || (P.topics[lid] = { c: 0, t: 0 }); s.t++; if (ok) s.c++; };
  const acc = lid => { const s = P.topics[lid]; return s && s.t ? Math.round(s.c / s.t * 100) : null; };
  const isDone = id => !!(P.lessons[id] && P.lessons[id].done);

  /* ---------- runtime questions, grading ---------- */
  function rt(l, q, qi) {
    const r = { q, lid: l.id, qi };
    if (q.t === 'mc') r.ro = ZL.shuffle(q.o.map((t, i) => ({ t, i })));
    if (q.t === 'ord') { let t = ZL.shuffle(q.w.map((w, i) => ({ w, i }))), n = 0; while (t.every((x, k) => x.i === k) && n++ < 6) t = ZL.shuffle(t); r.tok = t; }
    if (q.t === 'mat') r.rr = ZL.shuffle(q.pairs.map(p => p[1]));
    return r;
  }
  const blank = r => ({ mc: null, fill: '', tr: '', err: '', comp: Array(r.q.a ? r.q.a.length : 0).fill(''), ord: [], mat: Array(r.q.pairs ? r.q.pairs.length : 0).fill('') })[r.q.t];
  function hasAns(r, a) { const t = r.q.t; if (t === 'mc') return a != null; if (t === 'comp') return a.some(x => x.trim()); if (t === 'ord') return a.length > 0; if (t === 'mat') return a.some(Boolean); return !!String(a).trim(); }
  function fullAns(r, a) { const t = r.q.t; if (t === 'comp') return a.every(x => x.trim()); if (t === 'ord') return a.length === r.q.w.length; if (t === 'mat') return a.every(Boolean); return hasAns(r, a); }
  function grade(r, a) {
    const q = r.q;
    switch (q.t) {
      case 'mc': return { ok: a === q.a, ans: q.o[q.a], given: a == null ? '' : q.o[a] };
      case 'comp': return { ok: q.a.every((alts, i) => ZL.matches(a[i] || '', alts)), ans: q.a.map(x => x[0]).join(' / '), given: a.join(' / ') };
      case 'ord': { const s = a.map(i => q.w[i]).join(' '); return { ok: ZL.matches(s, [q.w.join(' '), ...q.alt]), ans: q.w.join(' '), given: s }; }
      case 'mat': return { ok: q.pairs.every((p, i) => a[i] === p[1]), ans: q.pairs.map(p => `${p[0]} → ${p[1]}`).join(' · '), given: q.pairs.map((p, i) => `${p[0]} → ${a[i] || '?'}`).join(' · ') };
      default: return { ok: ZL.matches(a, q.a), ans: q.a[0], given: a };
    }
  }
  const promptText = q => q.t === 'ord' ? 'Sắp xếp: ' + q.w.join(' / ') : q.t === 'mat' ? 'Nối: ' + q.pairs.map(p => p[0]).join(', ') : q.t === 'tr' ? `${q.p} (${q.ins})` : q.t === 'err' ? `Sửa lỗi: ${q.p}` : q.p;

  /* ---------- question HTML ---------- */
  function qHTML(r, a, locked, g) {
    const q = r.q, cls = locked ? (g.ok ? 'ok' : 'bad') : '';
    let h = `<div class="zl-q"><small>${TYPE_LABEL[q.t]}</small>`;
    if (q.t === 'mc') {
      h += `${E(q.p)}</div><div class="zl-opts">${r.ro.map((o, k) => `<button class="zl-opt ${a === o.i && !locked ? 'selected' : ''} ${locked && o.i === q.a ? 'correct' : ''} ${locked && a === o.i && o.i !== q.a ? 'wrong' : ''}" data-act="pick" data-i="${o.i}" ${locked ? 'disabled' : ''}><i>${'ABCDEF'[k]}</i>${E(o.t)}</button>`).join('')}</div>`;
    } else if (q.t === 'fill' || q.t === 'comp') {
      const parts = q.p.split('___'); let k = 0;
      h += `</div><div class="zl-sentence">${parts.map((p, i) => E(p) + (i < parts.length - 1 ? `<input class="zl-input sm ${cls}" data-blank="${k}" value="${E(q.t === 'comp' ? a[k++] : (k++, a))}" autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? 'readonly' : ''} />` : '')).join('')}</div>`;
    } else if (q.t === 'tr') {
      h += `${E(q.p)}</div><div class="zl-ins">${E(q.ins)}</div><div class="zl-inputs"><input class="zl-input ${cls}" data-aq="1" data-enter="check" value="${E(a)}" placeholder="viết lại câu hoàn chỉnh..." autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? 'readonly' : ''} /></div>`;
    } else if (q.t === 'err') {
      h += `Câu này có một lỗi ngữ pháp:</div><div class="zl-mistake" style="grid-template-columns:1fr"><div class="x">${E(q.p)}</div></div><div class="zl-inputs"><input class="zl-input ${cls}" data-aq="1" data-enter="check" value="${E(a)}" placeholder="viết lại câu đã sửa..." autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? 'readonly' : ''} /></div>`;
    } else if (q.t === 'ord') {
      const used = new Set(a);
      h += `Chạm vào các từ theo đúng thứ tự:</div><div class="zl-answer-line">${a.map(i => `<button class="zl-chip on" data-act="unord" data-ti="${i}" ${locked ? 'disabled' : ''}>${E(q.w[i])}</button>`).join('')}</div>
        <div class="zl-chips">${r.tok.map(t => `<button class="zl-chip ${used.has(t.i) ? 'used' : ''}" data-act="ord" data-ti="${t.i}" ${used.has(t.i) || locked ? 'disabled' : ''}>${E(t.w)}</button>`).join('')}</div>
        ${locked ? '' : '<div style="margin-top:8px"><button class="text-link" data-act="clear-ord">xóa và làm lại</button></div>'}`;
    } else {
      h += `${E(q.pairs.length)} cặp cần nối</div>${q.pairs.map((p, i) => `<div class="zl-match-pair"><div class="l">${E(p[0])}</div><select class="zl-select ${locked ? (a[i] === p[1] ? 'ok' : 'bad') : ''}" data-mat="${i}" ${locked ? 'disabled' : ''}><option value="">— chọn —</option>${r.rr.map(x => `<option value="${E(x)}" ${a[i] === x ? 'selected' : ''}>${E(x)}</option>`).join('')}</select></div>`).join('')}`;
    }
    return h;
  }
  function fbHTML(r, g) {
    const q = r.q, multi = ['fill', 'tr', 'err'].includes(q.t) && q.a.length > 1;
    const typed = ['fill', 'tr', 'err', 'comp'].includes(q.t);
    return `<div class="zl-feedback ${g.ok ? 'good' : 'bad'}"><strong>${g.ok ? '✓ Chính xác!' : '✗ Chưa đúng'}</strong>${g.ok ? '' : `Đáp án đúng: <span class="ans">${E(g.ans)}</span><br>`}${multi ? `Các đáp án được chấp nhận: ${q.a.map(x => `<span class="ans">${E(x)}</span>`).join(' · ')}<br>` : ''}${E(q.x || '')}${typed ? '<br><span style="opacity:.8;font-size:10px">Zoomee so khớp với danh sách đáp án đã soạn (không phải AI): viết hoa, dấu câu cuối câu và dạng viết tắt như don’t / do not được bỏ qua.</span>' : ''}</div>`;
  }

  /* ---------- hub ---------- */
  const heroHTML = () => `<div class="skill-page-hero learn"><div class="skill-hero-copy"><div class="eyebrow"><span class="eyebrow-line"></span>GRAMMAR</div><h1>Grammar</h1><p>học ngữ pháp qua bài học ngắn, bài tập tương tác và quiz có chấm điểm.</p><div class="skill-hero-meta"><span>A2 — B1</span><span>${lessons.length} bài học</span><span>${lessons.filter(l => isDone(l.id)).length} bài đã học</span></div></div><div class="skill-hero-icon">§</div></div>`;
  const tabsHTML = () => {
    const tabs = [['lessons', 'bài học'], ['quiz', 'quiz'], ['progress', 'tiến độ']];
    if (ZL.isTeacher() && api.manager) tabs.push(['manage', 'quản lý (giáo viên)']);
    return `<div class="zl-tabs">${tabs.map(([k, l]) => `<button class="${S.tab === k && S.view === 'hub' ? 'primary-button' : 'secondary-button'}" data-act="tab" data-tab="${k}">${l}</button>`).join('')}</div>`;
  };
  const originBadge = o => !o || o.origin === 'builtin' ? '' : `<span class="zl-badge ${o.origin}">${o.origin === 'shared' ? 'dùng chung' : 'giáo viên · máy này'}${o.edited ? ' · đã sửa' : ''}</span>`;
  function lessonsTab() {
    const q = S.F.q.trim().toLowerCase();
    const list = lessons.filter(l => lvOk(l, S.F.level) && (S.F.cat === 'all' || l.cat === S.F.cat) && (!q || `${l.title} ${l.vi}`.toLowerCase().includes(q)));
    const toolbar = `<div class="materials-toolbar"><div><span class="section-kicker">GRAMMAR LIBRARY</span><h2>thư viện ngữ pháp</h2></div><div class="toolbar-actions">
      <label class="search-box"><span>⌕</span><input data-filter="q" type="search" placeholder="tìm bài học..." value="${E(S.F.q)}" /></label>
      <select data-filter="level" aria-label="lọc theo level">${['all', 'A2', 'B1'].map(l => `<option value="${l}" ${S.F.level === l ? 'selected' : ''}>${l === 'all' ? 'tất cả level' : l}</option>`).join('')}</select>
      <select data-filter="cat" aria-label="lọc theo nhóm">${[['all', 'tất cả nhóm'], ...cats.map(c => [c.id, c.name])].map(([v, n]) => `<option value="${v}" ${S.F.cat === v ? 'selected' : ''}>${E(n)}</option>`).join('')}</select></div></div>`;
    if (!list.length) return toolbar + ZL.empty('không tìm thấy bài học', 'thử đổi từ khóa, level hoặc nhóm ngữ pháp nhé.');
    return toolbar + cats.map(c => {
      const ls = list.filter(l => l.cat === c.id); if (!ls.length) return '';
      return `<div class="zl-section"><div><span class="section-kicker">${E(c.vi.toUpperCase())}</span><h2>${E(c.name)}</h2></div><span class="soft-label">${ls.length} bài</span></div><div class="material-grid">${ls.map(l => {
        const ex = P.ex[l.id], a = acc(l.id);
        return `<article class="material-card"><div class="material-card-top"><span class="file-icon">${E(code(l))}</span><span class="material-level">${E(lvLabel(l))}</span></div><h3>${E(l.title)}</h3><p>${E(l.vi)}</p>
          <div class="zl-card-meta">${isDone(l.id) ? '<span class="zl-pill ok">đã học ✓</span>' : '<span class="zl-pill">chưa học</span>'}${ex ? `<span class="zl-pill brand">bài tập tốt nhất ${ex.best}/${ex.total}</span>` : ''}${a != null ? `<span class="zl-pill ${a >= 70 ? 'ok' : 'bad'}">${a}% đúng</span>` : ''}</div>
          <div class="material-card-bottom"><span>${l.q.length} câu · ${originBadge(l) || 'có sẵn'}</span><div class="material-card-actions"><button class="small-action" data-act="open-lesson" data-id="${E(l.id)}">học bài ↗</button></div></div></article>`;
      }).join('')}</div>`;
    }).join('');
  }

  /* ---------- lesson ---------- */
  function lessonView() {
    const l = lessonOf(S.lessonId); if (!l) { S.view = 'hub'; return hubView(); }
    const c = catOf(l.cat), done = isDone(l.id);
    return `<button class="text-link zl-back" data-act="home">← tất cả bài học</button>
      <section class="panel"><div class="panel-heading"><div><span class="section-kicker">${E(c.name.toUpperCase())} · ${E(lvLabel(l))}</span><h2 style="font-size:23px">${E(l.title)}</h2><p class="zl-sub">${E(l.vi)}</p></div><div class="zl-row">${originBadge(l)}${done ? '<span class="zl-pill ok">đã học ✓</span>' : ''}</div></div>
        <p class="zl-lead" style="margin-top:14px"><b>When do we use it?</b> ${E(l.use)}</p>${l.viUse ? `<div class="zl-vi"><b>GIẢI THÍCH TIẾNG VIỆT</b>${E(l.viUse)}</div>` : ''}</section>
      ${(l.forms || []).length ? `<section class="panel" style="margin-top:14px"><h3 class="zl-h2">Cấu trúc & công thức</h3><div class="zl-table-wrap"><table class="zl-table"><thead><tr><th>DẠNG</th><th>CẤU TRÚC</th><th>VÍ DỤ</th></tr></thead><tbody>${l.forms.map(f => `<tr><td>${E(f[0])}</td><td>${E(f[1])}</td><td>${E(f[2])}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
      <div class="zl-two" style="margin-top:14px">
        ${(l.rules || []).length ? `<section class="panel"><h3 class="zl-h2">Quy tắc sử dụng</h3><ul class="zl-ul">${l.rules.map(r => `<li>${E(r)}</li>`).join('')}</ul></section>` : ''}
        ${(l.examples || []).length ? `<section class="panel"><h3 class="zl-h2">Ví dụ</h3>${l.examples.map(x => `<div class="zl-ex">${E(x)}</div>`).join('')}</section>` : ''}</div>
      ${(l.mistakes || []).length ? `<section class="panel" style="margin-top:14px"><h3 class="zl-h2">Lỗi thường gặp</h3>${l.mistakes.map(m => `<div class="zl-mistake"><div class="x">✗ ${E(m[0])}</div><div class="v">✓ ${E(m[1])}${m[2] ? `<small>${E(m[2])}</small>` : ''}</div></div>`).join('')}</section>` : ''}
      <section class="panel" style="margin-top:14px"><div class="zl-row" style="justify-content:space-between"><div><h3 class="zl-h2" style="margin:0">Luyện tập ngay</h3><p class="zl-sub" style="margin:4px 0 0">${l.q.length} câu hỏi nhiều dạng · kiểm tra từng câu và xem giải thích.${P.ex[l.id] ? ` Lần tốt nhất: ${P.ex[l.id].best}/${P.ex[l.id].total}.` : ''}</p></div>
        <div class="zl-row"><button class="secondary-button" data-act="toggle-done">${done ? '✓ đã học — bỏ đánh dấu' : 'đánh dấu đã học'}</button><button class="primary-button" data-act="start-ex" ${l.q.length ? '' : 'disabled'}>làm bài tập →</button></div></div></section>`;
  }

  /* ---------- runner (exercise + quiz) ---------- */
  function startEx(l, qs, retry) {
    S.RUN = { kind: 'ex', lid: l.id, qs: qs || l.q.map((q, i) => rt(l, q, i)), i: 0, ans: [], g: [], retry: !!retry };
    S.RUN.ans = S.RUN.qs.map(blank); S.view = 'ex'; render();
  }
  function startQuiz() {
    const st = S.setup, pool = [];
    const chosen = lessons.filter(l => st.sel.has(l.id) && lvOk(l, st.level));
    if (!chosen.length) return ZL.toast('hãy chọn ít nhất một chủ đề phù hợp với level.');
    const per = chosen.map(l => ZL.shuffle(l.q.map((q, i) => rt(l, q, i))));
    let k = 0; while (pool.length < st.n && per.some(a => a.length)) { const a = per[k++ % per.length]; if (a.length) pool.push(a.pop()); }
    if (!pool.length) return ZL.toast('các chủ đề đã chọn chưa có câu hỏi.');
    const qs = ZL.shuffle(pool);
    S.RUN = { kind: 'quiz', qs, i: 0, ans: qs.map(blank), timed: st.timed, endAt: st.timed ? Date.now() + qs.length * 45000 : 0, notEnough: pool.length < st.n };
    S.view = 'quiz'; render(); if (st.timed) startTimer();
  }
  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      const R = S.RUN; if (!R || S.view !== 'quiz') return stopTimer();
      const left = Math.max(0, R.endAt - Date.now()), el = document.getElementById('zlTimer');
      if (el) { el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; el.classList.toggle('low', left < 30000); }
      if (left <= 0) { stopTimer(); ZL.toast('hết giờ! bài làm được nộp tự động.'); submitQuiz(); }
    }, 500);
  }
  const stopTimer = () => { if (timerId) { clearInterval(timerId); timerId = null; } };
  function exView() {
    const R = S.RUN, l = lessonOf(R.lid);
    if (R.i >= R.qs.length) return exEnd(R, l);
    const r = R.qs[R.i], g = R.g[R.i], locked = !!g;
    return `<section class="zl-session"><div class="zl-session-head"><h2>${E(l.title)} · bài tập${R.retry ? ' (làm lại câu sai)' : ''}</h2><div class="zl-row"><span class="zl-count-label">câu ${R.i + 1} / ${R.qs.length}</span><button class="secondary-button" data-act="leave">thoát</button></div></div>${ZL.bar(Math.round(R.i / R.qs.length * 100))}
      <div class="zl-stage">${qHTML(r, R.ans[R.i], locked, g)}${locked ? fbHTML(r, g) : ''}<div class="zl-actions" style="justify-content:flex-start">${locked ? `<button class="primary-button" data-act="next">${R.i === R.qs.length - 1 ? 'xem kết quả →' : 'câu tiếp →'}</button>` : '<button class="primary-button" data-act="check">kiểm tra</button>'}</div></div></section>`;
  }
  function exEnd(R, l) {
    const ok = R.g.filter(g => g.ok).length, total = R.qs.length, wrong = R.qs.filter((_, i) => !R.g[i].ok);
    if (!R.saved) {
      R.saved = true; const e = P.ex[l.id] || (P.ex[l.id] = { attempts: 0, best: 0, total, last: 0 });
      if (!R.retry) { e.attempts++; e.last = ok; e.total = total; e.best = Math.max(e.best, ok); }
      log(`Bài tập “${l.title}”: ${ok}/${total}${R.retry ? ' (làm lại câu sai)' : ''}`); saveP();
    }
    const p = ZL.pct(ok, total);
    return `<section class="zl-session"><div class="zl-session-head"><h2>${E(l.title)} · kết quả</h2></div><div class="zl-stage"><div class="zl-score"><strong style="color:${p >= 70 ? '#2eaa8d' : '#e8754c'}">${ok}/${total}</strong><span>${p}% chính xác · ${p >= 80 ? 'rất tốt!' : p >= 60 ? 'khá ổn — xem lại giải thích bên dưới.' : 'hãy đọc lại bài học rồi thử lại nhé.'}</span></div>
      <div style="margin-top:14px">${R.qs.map((r, i) => resHTML(r, R.g[i])).join('')}</div>
      <div class="zl-actions">${wrong.length ? `<button class="primary-button" data-act="retry-wrong">làm lại ${wrong.length} câu sai</button>` : ''}<button class="secondary-button" data-act="redo">làm lại cả bài</button><button class="secondary-button" data-act="open-lesson" data-id="${E(l.id)}">về bài học</button>${!isDone(l.id) ? '<button class="secondary-button" data-act="mark-done">đánh dấu đã học ✓</button>' : ''}</div></div></section>`;
  }
  const resHTML = (r, g) => `<div class="zl-res ${g.ok ? 'ok' : 'no'}"><div class="q">${g.ok ? '✓' : '✗'} ${E(promptText(r.q))}</div>${g.ok ? '' : `Bạn trả lời: <b>${E(g.given || '(bỏ trống)')}</b><br>`}Đáp án: <b>${E(g.ans)}</b>${['fill', 'tr', 'err'].includes(r.q.t) && r.q.a.length > 1 ? `<br><span class="zl-muted">cũng chấp nhận: ${E(r.q.a.slice(1).join(' · '))}</span>` : ''}<br><span class="zl-muted">${E(r.q.x || '')}</span></div>`;

  function quizView() {
    const R = S.RUN, r = R.qs[R.i];
    return `<section class="zl-session"><div class="zl-session-head"><h2>Grammar quiz</h2><div class="zl-row">${R.timed ? `<span class="zl-timer" id="zlTimer">${(() => { const l = Math.max(0, R.endAt - Date.now()); return Math.floor(l / 60000) + ':' + String(Math.floor(l / 1000) % 60).padStart(2, '0'); })()}</span>` : ''}<span class="zl-count-label">câu ${R.i + 1} / ${R.qs.length}</span><button class="secondary-button" data-act="leave">thoát</button></div></div>
      <div class="zl-qnav">${R.qs.map((q, i) => `<button class="${i === R.i ? 'cur' : hasAns(q, R.ans[i]) ? 'answered' : ''}" data-act="goto" data-i="${i}" aria-label="Câu ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="zl-stage"><span class="zl-pill">${E(lessonOf(r.lid)?.title || '')}</span>${qHTML(r, R.ans[R.i], false, null)}
        <div class="zl-actions" style="justify-content:space-between"><div class="zl-row"><button class="secondary-button" data-act="qprev" ${R.i === 0 ? 'disabled' : ''}>← trước</button><button class="secondary-button" data-act="qnext" ${R.i === R.qs.length - 1 ? 'disabled' : ''}>sau →</button></div><button class="primary-button" data-act="submit">nộp bài (${R.ans.filter((a, i) => hasAns(R.qs[i], a)).length}/${R.qs.length})</button></div></div></section>`;
  }
  function submitQuiz(force) {
    const R = S.RUN; if (!R) return;
    const un = R.qs.filter((q, i) => !hasAns(q, R.ans[i])).length;
    if (!force && un && !confirm(`còn ${un} câu chưa trả lời. bạn vẫn muốn nộp bài?`)) return;
    stopTimer();
    const items = R.qs.map((r, i) => ({ r, g: grade(r, R.ans[i]) })), ok = items.filter(x => x.g.ok).length;
    items.forEach(x => tally(x.r.lid, x.g.ok));
    const topics = [...new Set(R.qs.map(r => r.lid))];
    P.quizzes.unshift({ t: Date.now(), score: ok, total: items.length, topics, timed: R.timed }); P.quizzes = P.quizzes.slice(0, 60);
    log(`Quiz ${items.length} câu (${topics.length} chủ đề): ${ok}/${items.length}${R.timed ? ' · có tính giờ' : ''}`); saveP();
    R.res = { items, ok }; S.view = 'results'; render();
  }
  function resultsView() {
    const { items, ok } = S.RUN.res, total = items.length, p = ZL.pct(ok, total), wrong = items.filter(x => !x.g.ok);
    const weak = {}; wrong.forEach(x => weak[x.r.lid] = (weak[x.r.lid] || 0) + 1);
    const weakList = Object.entries(weak).sort((a, b) => b[1] - a[1]);
    return `<section class="zl-session"><div class="zl-session-head"><h2>Kết quả quiz</h2></div><div class="zl-stage"><div class="zl-score"><strong style="color:${p >= 70 ? '#2eaa8d' : '#e8754c'}">${ok}/${total}</strong><span>${p}% · đúng ${ok} · sai ${total - ok}</span></div>
      ${weakList.length ? `<div class="zl-feedback info" style="margin-top:14px"><strong>Gợi ý ôn tập</strong>Bạn nên xem lại: ${weakList.map(([id, n]) => `<a href="#" class="ans" data-act="open-lesson" data-id="${E(id)}" style="color:#d9893f">${E(lessonOf(id)?.title || id)}</a> (${n} câu sai)`).join(' · ')}.</div>` : '<div class="zl-feedback good"><strong>Tuyệt vời!</strong>Bạn không sai câu nào trong bài này.</div>'}
      <h3 class="zl-h2" style="margin-top:18px">Chi tiết từng câu</h3>${items.map(x => resHTML(x.r, x.g)).join('')}
      <div class="zl-actions">${wrong.length ? `<button class="primary-button" data-act="retry-quiz-wrong">làm lại ${wrong.length} câu sai</button>` : ''}<button class="secondary-button" data-act="new-quiz">quiz mới</button><button class="secondary-button" data-act="home">về thư viện</button></div></div></section>`;
  }

  /* ---------- quiz setup ---------- */
  function quizTab() {
    const st = S.setup, elig = l => lvOk(l, st.level);
    const seg = (key, items) => `<div class="zl-seg">${items.map(([v, l]) => `<button class="zl-chip ${String(st[key]) === String(v) ? 'on' : ''}" data-act="qopt" data-key="${key}" data-val="${v}">${l}</button>`).join('')}</div>`;
    const sel = [...st.sel].filter(id => { const l = lessonOf(id); return l && elig(l); }).length;
    return `<div class="materials-toolbar"><div><span class="section-kicker">GRAMMAR QUIZ</span><h2>tạo bài quiz</h2></div></div>
      <section class="panel"><div class="zl-opt-group"><b>MIXED PRACTICE — CHỌN NHANH</b><div class="zl-chips">${presets.map((p, i) => `<button class="zl-chip" data-act="preset" data-i="${i}">${E(p.name)}</button>`).join('')}</div></div>
      <div class="zl-opt-group"><b>CHỦ ĐỀ (${sel} đã chọn)</b>${cats.map(c => `<div style="margin-bottom:10px"><span class="zl-muted">${E(c.name)}</span><div class="zl-chips" style="margin-top:6px">${lessons.filter(l => l.cat === c.id).map(l => `<button class="zl-chip ${st.sel.has(l.id) && elig(l) ? 'on' : ''}" data-act="qtopic" data-id="${E(l.id)}" ${elig(l) ? '' : 'disabled'}>${E(l.title)}</button>`).join('')}</div></div>`).join('')}
        <div class="zl-row"><button class="text-link" data-act="qall">chọn tất cả</button><button class="text-link" data-act="qnone">bỏ chọn</button></div></div>
      <div class="zl-two"><div class="zl-opt-group"><b>LEVEL</b>${seg('level', [['all', 'A2 + B1'], ['A2', 'A2'], ['B1', 'B1']])}</div><div class="zl-opt-group"><b>SỐ CÂU HỎI</b>${seg('n', [5, 10, 15, 20, 30].map(n => [n, n]))}</div></div>
      <div class="zl-opt-group"><b>THỜI GIAN</b>${seg('timed', [[false, 'không giới hạn'], [true, 'tính giờ (45 giây / câu)']])}</div>
      <button class="primary-button" data-act="start-quiz" ${sel ? '' : 'disabled'}>bắt đầu quiz →</button></section>`;
  }

  /* ---------- progress ---------- */
  function progressTab() {
    const done = lessons.filter(l => isDone(l.id)).length, exs = Object.values(P.ex).reduce((a, e) => a + e.attempts, 0);
    const c = Object.values(P.topics).reduce((a, s) => a + s.c, 0), t = Object.values(P.topics).reduce((a, s) => a + s.t, 0);
    const exAcc = Object.entries(P.ex).reduce((a, [, e]) => a + e.last, 0), exTot = Object.entries(P.ex).reduce((a, [, e]) => a + e.total, 0);
    const avgQ = P.quizzes.length ? Math.round(P.quizzes.reduce((a, q) => a + ZL.pct(q.score, q.total), 0) / P.quizzes.length) : 0;
    const stats = lessons.map(l => ({ l, a: acc(l.id), t: (P.topics[l.id] || {}).t || 0 })).filter(x => x.a != null);
    const strong = stats.filter(x => x.a >= 80 && x.t >= 5).sort((a, b) => b.a - a.a), weak = stats.filter(x => x.a < 70 && x.t >= 3).sort((a, b) => a.a - b.a);
    const li = x => `<li><div class="zl-grow"><b>${E(x.l.title)}</b><span>${x.t} câu đã làm</span>${ZL.bar(x.a)}</div><b style="color:#e8754c">${x.a}%</b><button class="small-action" data-act="open-lesson" data-id="${E(x.l.id)}">xem ↗</button></li>`;
    return `<div class="zl-stats" style="margin-top:22px"><div class="zl-stat"><strong>${done}</strong><span>bài học hoàn thành / ${lessons.length}</span></div><div class="zl-stat"><strong>${exs}</strong><span>lượt bài tập đã làm</span></div>
      <div class="zl-stat"><strong>${t ? ZL.pct(c, t) + '%' : '—'}</strong><span>độ chính xác (${c}/${t} câu)</span></div><div class="zl-stat"><strong>${P.quizzes.length ? avgQ + '%' : '—'}</strong><span>điểm quiz trung bình (${P.quizzes.length} bài)</span></div></div>
      <div class="zl-two" style="margin-top:14px"><section class="panel"><div class="panel-heading"><div><span class="section-kicker">STRONG</span><h2>chủ điểm vững</h2></div></div>${strong.length ? `<ul class="zl-list">${strong.map(li).join('')}</ul>` : '<p class="zl-sub">làm thêm bài tập (ít nhất 5 câu mỗi chủ điểm) với độ chính xác từ 80% để xuất hiện ở đây.</p>'}</section>
        <section class="panel"><div class="panel-heading"><div><span class="section-kicker">NEEDS PRACTICE</span><h2>cần luyện thêm</h2></div></div>${weak.length ? `<ul class="zl-list">${weak.map(li).join('')}</ul>` : '<p class="zl-sub">chưa có chủ điểm nào dưới 70%. cứ tiếp tục luyện tập nhé!</p>'}</section></div>
      <div class="zl-two" style="margin-top:14px"><section class="panel"><div class="panel-heading"><div><span class="section-kicker">QUIZ SCORES</span><h2>điểm quiz gần đây</h2></div></div>${P.quizzes.length ? `<ul class="zl-list">${P.quizzes.slice(0, 8).map(q => `<li><div class="zl-grow"><b>${q.total} câu · ${q.topics.length} chủ đề${q.timed ? ' · tính giờ' : ''}</b><span>${ZL.when(q.t)}</span></div><span class="zl-pill ${ZL.pct(q.score, q.total) >= 70 ? 'ok' : 'bad'}">${q.score}/${q.total} · ${ZL.pct(q.score, q.total)}%</span></li>`).join('')}</ul>` : '<p class="zl-sub">chưa có bài quiz nào.</p>'}</section>
        <section class="panel"><div class="panel-heading"><div><span class="section-kicker">RECENT</span><h2>hoạt động gần đây</h2></div></div>${P.history.length ? `<ul class="zl-list">${P.history.slice(0, 10).map(h => `<li><div class="zl-grow"><b>${E(h.text)}</b><span>${ZL.when(h.t)}</span></div></li>`).join('')}</ul>` : '<p class="zl-sub">hoạt động học tập sẽ hiện ở đây.</p>'}</section></div>
      <div style="margin-top:14px"><button class="secondary-button" data-act="reset">xóa toàn bộ tiến độ ngữ pháp</button></div>`;
  }
  function hubView() {
    let body; if (S.tab === 'quiz') body = quizTab(); else if (S.tab === 'progress') body = progressTab(); else if (S.tab === 'manage' && api.manager) body = api.manager.render(); else body = lessonsTab();
    return heroHTML() + tabsHTML() + body;
  }

  /* ---------- render & events ---------- */
  function render() {
    if (!root) return;
    if (S.view !== 'quiz') stopTimer();
    root.innerHTML = ({ ex: exView, quiz: quizView, results: resultsView, lesson: lessonView })[S.view] ? ({ ex: exView, quiz: quizView, results: resultsView, lesson: lessonView })[S.view]() : hubView();
    const f = root.querySelector('.zl-input:not([readonly])'); if (f && (S.view === 'ex' || S.view === 'quiz')) f.focus();
  }
  const curAns = () => S.RUN.ans;
  function onClick(ev) {
    const el = ev.target.closest('[data-act]'); if (!el || !root.contains(el)) return;
    if (el.tagName === 'A') ev.preventDefault();
    const a = el.dataset.act, R = S.RUN;
    if (a.startsWith('t:')) return api.manager && api.manager.act(a.slice(2), el);
    switch (a) {
      case 'tab': S.view = 'hub'; S.tab = el.dataset.tab; return render();
      case 'home': S.view = 'hub'; S.tab = 'lessons'; S.RUN = null; return render();
      case 'open-lesson': S.lessonId = el.dataset.id; S.view = 'lesson'; S.RUN = null; window.scrollTo({ top: 0 }); return render();
      case 'toggle-done': P.lessons[S.lessonId] = { done: !isDone(S.lessonId), t: Date.now() }; if (isDone(S.lessonId)) log(`Hoàn thành bài học “${lessonOf(S.lessonId).title}”`); saveP(); ZL.toast(isDone(S.lessonId) ? 'đã đánh dấu bài học là đã học.' : 'đã bỏ đánh dấu.'); return render();
      case 'mark-done': P.lessons[R.lid] = { done: true, t: Date.now() }; log(`Hoàn thành bài học “${lessonOf(R.lid).title}”`); saveP(); ZL.toast('đã đánh dấu bài học là đã học.'); return render();
      case 'start-ex': return startEx(lessonOf(S.lessonId));
      case 'redo': return startEx(lessonOf(R.lid));
      case 'retry-wrong': { const l = lessonOf(R.lid); return startEx(l, R.qs.filter((_, i) => !R.g[i].ok).map(r => rt(l, r.q, r.qi)), true); }
      case 'leave': if (R.kind === 'ex' ? confirm('thoát bài tập? kết quả các câu chưa hoàn thành sẽ không được lưu.') : confirm('thoát quiz? bài làm hiện tại sẽ không được nộp.')) { stopTimer(); S.view = R.kind === 'ex' ? 'lesson' : 'hub'; if (R.kind === 'ex') S.lessonId = R.lid; else S.tab = 'quiz'; S.RUN = null; render(); } return;
      case 'pick': R.ans[R.i] = +el.dataset.i; return render();
      case 'ord': { const v = R.ans[R.i]; if (!v.includes(+el.dataset.ti)) v.push(+el.dataset.ti); return render(); }
      case 'unord': R.ans[R.i] = R.ans[R.i].filter(i => i !== +el.dataset.ti); return render();
      case 'clear-ord': R.ans[R.i] = []; return render();
      case 'check': {
        syncInputs(); const r = R.qs[R.i];
        if (!fullAns(r, R.ans[R.i])) return ZL.toast(r.q.t === 'mc' ? 'hãy chọn một đáp án trước.' : r.q.t === 'ord' ? 'hãy xếp tất cả các từ vào câu.' : 'hãy hoàn thành câu trả lời trước khi kiểm tra.');
        const g = grade(r, R.ans[R.i]); R.g[R.i] = g; tally(r.lid, g.ok); saveP(); return render();
      }
      case 'next': R.i++; return render();
      case 'goto': syncInputs(); R.i = +el.dataset.i; return render();
      case 'qprev': syncInputs(); R.i = Math.max(0, R.i - 1); return render();
      case 'qnext': syncInputs(); R.i = Math.min(R.qs.length - 1, R.i + 1); return render();
      case 'submit': syncInputs(); return submitQuiz();
      case 'retry-quiz-wrong': { const qs = R.res.items.filter(x => !x.g.ok).map(x => rt(lessonOf(x.r.lid), x.r.q, x.r.qi)); S.RUN = { kind: 'quiz', qs, i: 0, ans: qs.map(blank), timed: false }; S.view = 'quiz'; return render(); }
      case 'new-quiz': S.view = 'hub'; S.tab = 'quiz'; S.RUN = null; return render();
      case 'qopt': { const k = el.dataset.key, v = el.dataset.val; S.setup[k] = k === 'n' ? +v : k === 'timed' ? v === 'true' : v; if (k === 'level') [...S.setup.sel].forEach(id => { if (!lvOk(lessonOf(id) || { level: 'A2' }, S.setup.level)) S.setup.sel.delete(id); }); return render(); }
      case 'qtopic': { const id = el.dataset.id; S.setup.sel.has(id) ? S.setup.sel.delete(id) : S.setup.sel.add(id); return render(); }
      case 'qall': lessons.forEach(l => lvOk(l, S.setup.level) && S.setup.sel.add(l.id)); return render();
      case 'qnone': S.setup.sel.clear(); return render();
      case 'preset': S.setup.sel = new Set(presets[+el.dataset.i].ids.filter(id => lessonOf(id) && lvOk(lessonOf(id), S.setup.level))); if (!S.setup.sel.size) { S.setup.level = 'all'; S.setup.sel = new Set(presets[+el.dataset.i].ids.filter(lessonOf)); } return render();
      case 'start-quiz': return startQuiz();
      case 'reset': if (confirm('xóa toàn bộ tiến độ ngữ pháp (bài đã học, điểm, lịch sử)?')) { P = { lessons: {}, ex: {}, topics: {}, quizzes: [], history: [] }; saveP(); ZL.toast('đã xóa tiến độ ngữ pháp.'); render(); } return;
    }
  }
  function syncInputs() {
    const R = S.RUN; if (!R || !R.qs[R.i]) return; const r = R.qs[R.i], q = r.q;
    if (q.t === 'fill') { const e = root.querySelector('[data-blank]'); if (e) R.ans[R.i] = e.value; }
    else if (q.t === 'comp') root.querySelectorAll('[data-blank]').forEach(e => R.ans[R.i][+e.dataset.blank] = e.value);
    else if (q.t === 'tr' || q.t === 'err') { const e = root.querySelector('[data-aq]'); if (e) R.ans[R.i] = e.value; }
    else if (q.t === 'mat') root.querySelectorAll('[data-mat]').forEach(e => R.ans[R.i][+e.dataset.mat] = e.value);
  }
  function onInput(ev) {
    const d = ev.target.dataset;
    if (d.filter) { S.F[d.filter] = ev.target.value; render(); if (d.filter === 'q') { const i = root.querySelector('[data-filter="q"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }
    else if (S.RUN && (d.blank != null || d.aq != null || d.mat != null)) syncInputs();
  }
  function onKey(ev) { if (ev.key === 'Enter' && ev.target.dataset && (ev.target.dataset.enter || ev.target.dataset.blank != null)) { ev.preventDefault(); if (S.view === 'ex') { const b = root.querySelector('[data-act="check"]') || root.querySelector('[data-act="next"]'); if (b) b.click(); } } }

  /* ---------- public ---------- */
  async function init() {
    root = document.getElementById('grammarRoot'); if (!root) return;
    loadP(); buildContent();
    root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onInput); root.addEventListener('keydown', onKey);
    document.addEventListener('zoomee:teacher', () => { if (!ZL.isTeacher() && S.tab === 'manage') S.tab = 'lessons'; if (document.getElementById('page-grammar').classList.contains('active') && S.view === 'hub') render(); });
    const sh = await ZL.fetchJson('data/shared-grammar.json'); if (sh && typeof sh === 'object') { sharedLayer = sh; buildContent(); }
    if (document.getElementById('page-grammar').classList.contains('active')) render();
  }
  Object.assign(api, { init, open: () => render(), render, debug: () => S, rebuild: () => { buildContent(); render(); }, lessons: () => lessons, lessonOf, catOf, cats, getLocal: () => ZL.load(KC, {}), saveLocal: c => ZL.save(KC, c), progress: () => P, grade, rt, blank, setTab: t => { S.tab = t; S.view = 'hub'; } });
  return api;
})();
