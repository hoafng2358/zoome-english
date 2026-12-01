/* Zoomee — Topic-based Vocabulary Learning System.
   Content: data/vocab-data.js (built-in) + data/shared-vocabulary.json (optional, repo) + teacher content (localStorage).
   Progress: localStorage key "zoomee-vocab-progress". */
const ZoomeeVocab = (() => {
  const KP = 'zoomee-vocab-progress', KC = 'zoomee-vocab-custom';
  const POS_MAIN = ['noun', 'verb', 'adjective', 'adverb'];
  const INTERVALS = [0, 1, 2, 4, 7, 14];           // spaced review: days until next review per box
  const MODES = {
    learn: { t: 'Learn', g: '▣', d: 'thẻ học từng từ: nghĩa, định nghĩa, ví dụ, phát âm.' },
    flash: { t: 'Flashcards', g: '❏', d: 'lật thẻ, tự đánh giá Known / Need practice.' },
    match: { t: 'Matching', g: '⇄', d: 'nối từ với nghĩa, định nghĩa, ví dụ hoặc từ đồng nghĩa.' },
    mc: { t: 'Multiple choice', g: '☑', d: 'câu hỏi trắc nghiệm: nghĩa, định nghĩa, câu, từ loại.' },
    gap: { t: 'Gap-filling', g: '▭', d: 'điền từ vào câu: word bank, chọn đáp án, dạng từ, collocation.' },
    spell: { t: 'Spelling', g: '✎', d: 'xem nghĩa hoặc định nghĩa rồi gõ đúng từ tiếng Anh.' },
    context: { t: 'In context', g: '❝', d: 'đọc đoạn văn ngắn và đoán nghĩa từ theo ngữ cảnh.' }
  };
  const E = ZL.esc;
  let root, P, content = { topics: [], words: [] }, sharedLayer = {};
  const S = { tab: 'topics', view: 'hub', topicId: null, scope: null, F: { q: '', level: 'all', pos: 'all' }, my: { topic: 'all', status: 'all', q: '' }, setup: null, R: null, ret: null };
  const api = { manager: null };

  /* ---------- content ---------- */
  const splitList = s => String(s || '').split(';').map(x => x.trim()).filter(Boolean);
  const mkWord = (topic, p) => ({ id: `${topic}-${ZL.slug(p[0])}`, topic, word: p[0].trim(), pos: p[1].trim(), ipa: p[2].trim(), vi: p[3].trim(), def: p[4].trim(), ex: p[5].trim(), col: splitList(p[6]), syn: splitList(p[7]), forms: (p[8] || '').trim(), level: p[9].trim(), origin: 'builtin' });
  function localLayer() { const c = ZL.load(KC, {}); return { topics: Object.values(c.topics || {}), words: Object.values(c.words || {}), deletedTopics: c.deletedTopics || [], deletedWords: c.deletedWords || [] }; }
  function buildContent() {
    const T = new Map(), W = new Map();
    (ZOOMEE_VOCAB.topics || []).forEach(t => {
      T.set(t.id, { id: t.id, name: t.name, vi: t.vi, code: t.code, desc: t.desc, passage: t.passage || null, origin: 'builtin' });
      t.rows.split('\n').forEach(line => { const p = line.split('|'); if (p.length >= 10) { const w = mkWord(t.id, p); W.set(w.id, w); } });
    });
    const apply = (layer, origin) => {
      (layer.topics || []).forEach(t => t && t.id && T.set(t.id, { ...t, origin, edited: T.has(t.id) }));
      (layer.words || []).forEach(w => w && w.id && w.word && W.set(w.id, { ...w, origin, edited: W.has(w.id) }));
      (layer.deletedTopics || []).forEach(id => T.delete(id));
      (layer.deletedWords || []).forEach(id => W.delete(id));
    };
    apply(sharedLayer, 'shared'); apply(localLayer(), 'local');
    content = { topics: [...T.values()], words: [...W.values()].filter(w => T.has(w.topic)) };
    const c = document.getElementById('count-vocab'); if (c) c.textContent = content.words.length;
  }
  const topicOf = id => content.topics.find(t => t.id === id);
  const wordOf = id => content.words.find(w => w.id === id);
  const posKey = w => (w.pos || '').toLowerCase();

  /* ---------- progress ---------- */
  function loadP() { const p = ZL.load(KP, {}); P = { w: p.w || {}, saved: Array.isArray(p.saved) ? p.saved : [], quizzes: Array.isArray(p.quizzes) ? p.quizzes : [], history: Array.isArray(p.history) ? p.history : [] }; }
  const saveP = () => ZL.save(KP, P);
  const rec = id => P.w[id] || null;
  const newRec = id => P.w[id] || (P.w[id] = { box: 0, due: 0, seen: 0, ok: 0, bad: 0, learned: false, hard: false, last: 0 });
  const log = (type, text) => { P.history.unshift({ t: Date.now(), type, text }); P.history = P.history.slice(0, 60); };
  function mark(id, ok) {
    const r = newRec(id); r.seen++; r.last = Date.now();
    if (ok) { r.ok++; r.box = Math.min(5, r.box + 1); r.due = Date.now() + INTERVALS[r.box] * ZL.DAY; if (r.box >= 2) r.hard = false; }
    else { r.bad++; r.box = 0; r.hard = true; r.due = Date.now(); }
  }
  const markHard = id => { const r = newRec(id); r.seen++; r.hard = true; r.box = 0; r.due = Date.now(); r.last = Date.now(); };
  const markLearned = id => { const r = newRec(id); r.learned = true; r.hard = false; r.box = Math.max(r.box, 1); r.due = Date.now() + INTERVALS[r.box] * ZL.DAY; r.last = Date.now(); };
  const touch = id => { const r = newRec(id); r.seen++; r.last = Date.now(); };
  const status = w => { const r = rec(w.id); if (!r) return 'new'; if (r.hard) return 'hard'; if (r.learned || r.box >= 3) return 'learned'; return 'learning'; };
  const STATUS_VI = { new: 'chưa học', learning: 'đang học', learned: 'đã học', hard: 'cần luyện thêm' };
  const isSaved = id => P.saved.includes(id);
  const dueWords = () => content.words.filter(w => { const r = rec(w.id); return r && (r.hard || r.due <= Date.now()); });
  const topicStat = t => { const ws = content.words.filter(w => w.topic === t.id); const learned = ws.filter(w => status(w) === 'learned').length; return { total: ws.length, learned, pct: ZL.pct(learned, ws.length) }; };

  /* ---------- filters / scopes ---------- */
  const passFilter = w => (S.F.level === 'all' || w.level === S.F.level) && (S.F.pos === 'all' || posKey(w) === S.F.pos);
  const hay = w => `${w.word} ${w.vi} ${w.def}`.toLowerCase();
  function scopeWords(sc) {
    if (sc.kind === 'topic') return content.words.filter(w => w.topic === sc.id && passFilter(w));
    if (sc.kind === 'saved') return filteredSaved(false);
    return dueWords();
  }
  const scopeLabel = sc => sc.kind === 'topic' ? (topicOf(sc.id)?.name || 'Topic') : sc.kind === 'saved' ? 'My Vocabulary' : 'Ôn tập từ cần nhớ';
  function filteredSaved(withText) {
    return P.saved.map(wordOf).filter(Boolean).filter(w => (S.my.topic === 'all' || w.topic === S.my.topic) && (S.my.status === 'all' || status(w) === S.my.status) && (!withText || !S.my.q || hay(w).includes(S.my.q)));
  }

  /* ---------- word helpers ---------- */
  function variants(h) {
    const parts = h.toLowerCase().split(' '), f = parts[0], rest = parts.slice(1), c = new Set([f, f + 's', f + 'es', f + 'ed', f + 'd', f + 'ing']);
    if (f.endsWith('e')) c.add(f.slice(0, -1) + 'ing');
    if (f.endsWith('y')) { c.add(f.slice(0, -1) + 'ies'); c.add(f.slice(0, -1) + 'ied'); }
    c.add(f + f.slice(-1) + 'ed'); c.add(f + f.slice(-1) + 'ing');
    return [...c].map(x => [x, ...rest].join(' ')).sort((a, b) => b.length - a.length);
  }
  function blankIn(text, headword) {
    for (const v of variants(headword)) {
      const re = new RegExp('(^|[^A-Za-z])(' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])', 'i'), m = text.match(re);
      if (m) return { text: text.replace(re, '$1___'), form: m[2] };
    }
    return null;
  }
  const exBlank = w => blankIn(w.ex, w.word);
  function others(w, n, key, prefer = () => false) {
    const seen = new Set([key(w)]), out = [];
    const pool = ZL.shuffle(content.words.filter(x => x.id !== w.id));
    const ordered = [...pool.filter(prefer), ...pool.filter(x => !prefer(x))];
    for (const x of ordered) { const k = key(x); if (!k || seen.has(k)) continue; seen.add(k); out.push(x); if (out.length >= n) break; }
    return out;
  }
  const mkChoice = (label, prompt, sub, correctText, wrongTexts, wid, explain) => {
    const opts = ZL.shuffle([{ t: correctText, c: true }, ...wrongTexts.map(t => ({ t, c: false }))]);
    return { type: 'choice', label, prompt, sub, options: opts.map(o => o.t), correct: opts.findIndex(o => o.c), wid, explain };
  };

  /* ---------- question builders ---------- */
  function choiceKinds(w) { const k = ['vi', 'def']; if (exBlank(w)) k.push('sentence'); if (w.syn.length) k.push('syn'); if (POS_MAIN.includes(posKey(w))) k.push('pos'); return k; }
  function buildChoice(w, kind) {
    const full = `${w.word} /${w.ipa}/ (${w.pos}) = ${w.vi}. ${w.def}.`;
    if (kind === 'vi') return mkChoice('Chọn nghĩa tiếng Việt đúng', `“${w.word}” nghĩa là gì?`, `${w.pos} · /${w.ipa}/`, w.vi, others(w, 3, x => x.vi).map(x => x.vi), w.id, full);
    if (kind === 'def') return mkChoice('Choose the correct English definition', `What does “${w.word}” mean?`, `${w.pos} · /${w.ipa}/`, w.def, others(w, 3, x => x.def).map(x => x.def), w.id, full);
    if (kind === 'sentence') { const b = exBlank(w); return mkChoice('Choose the correct word for the sentence', b.text, '', w.word, others(w, 3, x => x.word, x => x.pos === w.pos && x.topic !== w.topic).map(x => x.word), w.id, `${w.ex} — ${w.word}: ${w.vi}`); }
    if (kind === 'syn') { const s = w.syn[Math.floor(Math.random() * w.syn.length)]; const bad = others(w, 12, x => x.word, x => x.pos === w.pos).map(x => x.word).filter(x => !w.syn.includes(x)).slice(0, 3); return mkChoice('Choose the synonym', `Which word is closest in meaning to “${w.word}”?`, '', s, bad, w.id, `“${w.word}” ≈ “${s}”. ${full}`); }
    const posOpts = POS_MAIN.filter(p => p !== posKey(w)).slice(0, 3);
    return mkChoice('Identify the part of speech', `What part of speech is “${w.word}”?`, `/${w.ipa}/`, posKey(w), posOpts, w.id, full);
  }
  function buildGap(w, sub) {
    if (sub === 'bank' || sub === 'mc') {
      const b = exBlank(w); if (!b) return null;
      return mkChoice(sub === 'bank' ? 'Word bank: chọn từ phù hợp' : 'Chọn từ phù hợp để điền vào chỗ trống', b.text, '', w.word, others(w, sub === 'bank' ? 5 : 3, x => x.word, x => x.pos === w.pos && x.topic !== w.topic).map(x => x.word), w.id, `${w.ex} — ${w.word}: ${w.vi}`);
    }
    if (sub === 'form') { const b = exBlank(w); if (!b) return null; return { type: 'type', label: 'Viết dạng đúng của từ trong ngoặc để hoàn thành câu', prompt: b.text, hint: `(${w.word})`, answer: b.form, accept: [b.form], wid: w.id, explain: `${w.ex} — ${w.word}: ${w.vi}` }; }
    const cands = w.col.map(c => blankIn(c, w.word) && { c, ...blankIn(c, w.word) }).filter(Boolean); if (!cands.length) return null;
    const pick = cands[Math.floor(Math.random() * cands.length)];
    return { type: 'type', label: 'Điền từ còn thiếu để hoàn thành collocation', prompt: pick.text, hint: `(nghĩa của từ cần điền: ${w.vi})`, answer: pick.form, accept: [pick.form], wid: w.id, explain: `Collocation: “${pick.c}” — ${w.word}: ${w.vi}` };
  }
  function buildSpell(w, kind) {
    const k = kind === 'mix' ? (Math.random() < .5 ? 'vi' : 'def') : kind;
    return { type: 'type', spell: true, label: k === 'vi' ? 'Gõ từ tiếng Anh có nghĩa sau' : 'Type the English word for this definition', prompt: k === 'vi' ? w.vi : w.def, hint: `${w.word.length} chữ cái · bắt đầu bằng “${w.word[0]}”`, answer: w.word, accept: [w.word], wid: w.id, explain: `${w.word} /${w.ipa}/ (${w.pos}) — ${w.vi}. ${w.ex}` };
  }
  function buildContext(topic) {
    const ps = topic.passage; if (!ps || !Array.isArray(ps.qs) || !ps.qs.length) return null;
    const qs = ps.qs.map(q => { const [target, opts, ci] = q, correct = opts[ci]; const m = mkChoice('Vocabulary in context', `Trong đoạn văn, “${target}” có nghĩa là gì?`, '', correct, opts.filter((_, i) => i !== ci), null, `“${target}” = ${correct}.`); m.target = target; return m; });
    return { passage: ps, qs };
  }

  /* ---------- run control ---------- */
  function startMode(scope, mode, opts = {}) {
    const words = scopeWords(scope);
    if (!words.length) return ZL.toast(scope.kind === 'review' ? 'chưa có từ nào cần ôn — hãy học vài từ trước nhé.' : 'không có từ nào phù hợp với bộ lọc hiện tại.');
    if (S.view !== 'setup' && S.view !== 'run') S.ret = { view: S.view, tab: S.tab, topicId: S.topicId };
    S.scope = scope;
    if (['mc', 'gap', 'spell', 'match'].includes(mode) && !opts.go) { S.view = 'setup'; S.setup = { scope, mode, sub: { mc: 'all', gap: 'bank', spell: 'mix', match: 'envi' }[mode], n: Math.min(10, words.length) }; return render(); }
    const label = MODES[mode].t;
    if (mode === 'learn') S.R = { mode, words: ZL.shuffle(words).slice(0, Math.max(words.length, 1)), i: 0, show: {}, learnedNow: 0 };
    else if (mode === 'flash') S.R = { mode, deck: words.slice(), i: 0, flipped: false, known: new Set(), practice: new Set(), seen: new Set() };
    else if (mode === 'context') {
      const t = scope.kind === 'topic' ? topicOf(scope.id) : null; const ctx = t && buildContext(t);
      if (!ctx) return ZL.toast('chủ đề này chưa có đoạn văn cho chế độ In context. Hãy chọn một chủ đề có sẵn.');
      S.R = { mode, passage: ctx.passage, qs: ctx.qs, i: 0, results: [], answered: false, sel: null };
    } else if (mode === 'match') {
      const items = buildMatchItems(words, opts.sub);
      if (items.length < 3) return ZL.toast('không đủ từ phù hợp cho kiểu nối này (cần ít nhất 3 từ).');
      const n = Math.min(opts.n || 10, items.length); const pick = ZL.shuffle(items).slice(0, n);
      const rounds = []; for (let i = 0; i < pick.length; i += 5) rounds.push(pick.slice(i, i + 5));
      if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) rounds[rounds.length - 2].push(...rounds.pop());
      S.R = { mode, sub: opts.sub, rounds, ri: 0, matched: new Set(), selL: null, mistakes: 0, first: {}, total: pick.length, correctPairs: 0, msg: '', lOrder: null, rOrder: null };
      setRound();
    } else {
      let qs = [];
      const n = opts.n || 10, pool = ZL.shuffle(words);
      if (mode === 'mc') qs = pool.map(w => { const k = choiceKinds(w).filter(x => opts.sub === 'all' || x === opts.sub); return k.length ? buildChoice(w, k[Math.floor(Math.random() * k.length)]) : null; });
      if (mode === 'gap') qs = pool.map(w => buildGap(w, opts.sub));
      if (mode === 'spell') qs = pool.map(w => buildSpell(w, opts.sub));
      qs = qs.filter(Boolean).slice(0, n);
      if (!qs.length) return ZL.toast('không có từ phù hợp với kiểu bài này. thử chọn kiểu khác nhé.');
      S.R = { mode, sub: opts.sub, qs, i: 0, results: [], answered: false, sel: null, typed: '' };
    }
    S.R.label = label; S.view = 'run'; render();
  }
  function buildMatchItems(words, sub) {
    const used = new Set(), out = [];
    words.forEach(w => {
      let right = null;
      if (sub === 'envi') right = w.vi; else if (sub === 'endef') right = w.def;
      else if (sub === 'exam') { const b = exBlank(w); right = b && b.text; } else right = w.syn[0];
      if (right && !used.has(right)) { used.add(right); out.push({ wid: w.id, left: w.word, right }); }
    });
    return out;
  }
  function setRound() { const R = S.R, r = R.rounds[R.ri]; R.lOrder = ZL.shuffle(r.map((_, i) => i)); R.rOrder = ZL.shuffle(r.map((_, i) => i)); R.matched = new Set(); R.selL = null; R.msg = ''; }
  function exitRun() { S.R = null; const r = S.ret || {}; S.view = r.view === 'run' || r.view === 'setup' ? 'hub' : (r.view || 'hub'); if (r.tab) S.tab = r.tab; if (r.topicId) S.topicId = r.topicId; render(); }
  function recordQuiz(scoreOk, total, mode) {
    P.quizzes.unshift({ t: Date.now(), mode: MODES[mode].t, scope: scopeLabel(S.scope), score: scoreOk, total }); P.quizzes = P.quizzes.slice(0, 60);
    log('quiz', `${MODES[mode].t} · ${scopeLabel(S.scope)} — ${scoreOk}/${total}`); saveP();
  }

  /* ---------- rendering helpers ---------- */
  const pill = (t, c = '') => `<span class="zl-pill ${c}">${E(t)}</span>`;
  const originBadge = o => !o || o.origin === 'builtin' ? '' : `<span class="zl-badge ${o.origin}">${o.origin === 'shared' ? 'dùng chung' : 'giáo viên · máy này'}${o.edited ? ' · đã sửa' : ''}</span>`;
  function wordRow(w, showTopic) {
    const st = status(w);
    return `<details class="zl-word"><summary>
      <div class="zl-w-main"><b>${E(w.word)}</b><small>${E(w.pos)} · /${E(w.ipa)}/</small><p>${E(w.vi)}</p></div>
      ${showTopic ? pill(topicOf(w.topic)?.name || '') : ''}${pill(w.level, 'brand')}${pill(STATUS_VI[st], st === 'learned' ? 'ok' : st === 'hard' ? 'bad' : '')}
      <button class="zl-icon-btn neutral" data-act="speak" data-id="${E(w.id)}" aria-label="Phát âm ${E(w.word)}">♪</button>
      <button class="zl-icon-btn ${isSaved(w.id) ? 'on' : ''}" data-act="save" data-id="${E(w.id)}" aria-label="Lưu vào My Vocabulary">${isSaved(w.id) ? '★' : '☆'}</button>
    </summary><div class="zl-w-detail"><dl>${detailRows(w)}</dl>${originBadge(w)}</div></details>`;
  }
  function detailRows(w) {
    const r = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
    return r('Tiếng Việt', E(w.vi)) + r('Definition', E(w.def)) + r('Example', `<i>${E(w.ex)}</i>`) + r('Collocations', w.col.map(E).join(' · ')) + r('Synonyms', w.syn.map(E).join(', ')) + r('Word forms', E(w.forms)) + r('Level', E(w.level)) + r('Tiến độ', E(STATUS_VI[status(w)]));
  }
  const modesHTML = scope => `<div class="zl-modes">${Object.entries(MODES).map(([k, m]) => {
    const dis = k === 'context' && scope.kind !== 'topic';
    return `<button class="zl-mode" data-act="mode" data-mode="${k}" ${dis ? 'disabled title="Chế độ này dùng cho từng chủ đề"' : ''}><span class="file-icon">${m.g}</span><strong>${m.t}</strong><span class="d">${m.d}</span></button>`;
  }).join('')}</div>`;
  const tabsHTML = () => {
    const tabs = [['topics', 'chủ đề'], ['my', `My Vocabulary <span class="zl-count">${P.saved.length}</span>`], ['review', 'ôn tập & tiến độ']];
    if (ZL.isTeacher() && api.manager) tabs.push(['manage', 'quản lý (giáo viên)']);
    return `<div class="zl-tabs">${tabs.map(([k, l]) => `<button class="${S.tab === k && S.view === 'hub' ? 'primary-button' : 'secondary-button'}" data-act="tab" data-tab="${k}">${l}</button>`).join('')}</div>`;
  };
  function heroHTML() {
    const learned = content.words.filter(w => status(w) === 'learned').length;
    return `<div class="skill-page-hero learn"><div class="skill-hero-copy"><div class="eyebrow"><span class="eyebrow-line"></span>VOCABULARY</div><h1>Vocabulary</h1><p>học từ vựng theo chủ đề, luyện tập và ôn lại mỗi ngày.</p><div class="skill-hero-meta"><span>A2 — B1</span><span>${content.words.length} từ · ${content.topics.length} chủ đề</span><span>${learned} từ đã học</span></div></div><div class="skill-hero-icon">Aa</div></div>`;
  }
  const posOptions = () => ['all', ...new Set(content.words.map(posKey))].map(p => `<option value="${E(p)}" ${S.F.pos === p ? 'selected' : ''}>${p === 'all' ? 'tất cả từ loại' : E(p)}</option>`).join('');

  /* ---------- views ---------- */
  function topicsTab() {
    const q = S.F.q.trim().toLowerCase();
    const toolbar = `<div class="materials-toolbar"><div><span class="section-kicker">TOPIC LIBRARY</span><h2>thư viện từ vựng</h2></div><div class="toolbar-actions">
      <label class="search-box"><span>⌕</span><input data-filter="q" type="search" placeholder="tìm từ..." value="${E(S.F.q)}" /></label>
      <select data-filter="level" aria-label="lọc theo level">${['all', 'A2', 'B1'].map(l => `<option value="${l}" ${S.F.level === l ? 'selected' : ''}>${l === 'all' ? 'tất cả level' : l}</option>`).join('')}</select>
      <select data-filter="pos" aria-label="lọc theo từ loại">${posOptions()}</select></div></div>`;
    let body;
    if (q) {
      const res = content.words.filter(w => passFilter(w) && hay(w).includes(q));
      body = res.length ? `<p class="zl-muted" style="margin:0 0 10px">tìm thấy ${res.length} từ${res.length > 60 ? ' (hiển thị 60 từ đầu)' : ''}</p><div class="zl-words">${res.slice(0, 60).map(w => wordRow(w, true)).join('')}</div>` : ZL.empty('không tìm thấy từ phù hợp', 'thử đổi từ khóa, level hoặc từ loại nhé.');
    } else {
      body = `<div class="material-grid">${content.topics.map(t => {
        const ws = content.words.filter(w => w.topic === t.id), shown = ws.filter(passFilter), st = topicStat(t);
        return `<article class="material-card"><div class="material-card-top"><span class="file-icon">${E(t.code || t.name.slice(0, 2).toUpperCase())}</span><span class="material-level">${shown.length} từ</span></div>
          <h3>${E(t.name)}</h3><p>${E(t.vi || '')}${t.desc ? ' · ' + E(t.desc) : ''}</p>${ZL.bar(st.pct)}<div class="zl-prog">${st.learned}/${st.total} từ đã học · ${st.pct}%</div>
          <div class="material-card-bottom"><span>${originBadge(t) || 'A2 – B1'}</span><div class="material-card-actions"><button class="small-action" data-act="open-topic" data-id="${E(t.id)}">học ngay ↗</button></div></div></article>`;
      }).join('') || ZL.empty('chưa có chủ đề', 'giáo viên có thể thêm chủ đề trong chế độ giáo viên.')}</div>`;
    }
    return toolbar + body;
  }
  function topicView() {
    const t = topicOf(S.topicId); if (!t) { S.view = 'hub'; return hubView(); }
    const ws = content.words.filter(w => w.topic === t.id), shown = ws.filter(passFilter), st = topicStat(t), sc = { kind: 'topic', id: t.id };
    return `<button class="text-link zl-back" data-act="home">← tất cả chủ đề</button>
      <section class="panel"><div class="panel-heading"><div><span class="section-kicker">TOPIC · ${E(t.code || '')}</span><h2 style="font-size:21px">${E(t.name)}</h2><p class="zl-sub">${E(t.vi || '')} — ${E(t.desc || '')}</p></div>${originBadge(t)}</div>
        ${ZL.bar(st.pct)}<div class="zl-row" style="margin-top:8px;justify-content:space-between"><span class="zl-muted">${st.learned}/${st.total} từ đã học · ${st.pct}%${shown.length !== ws.length ? ` · đang lọc: ${shown.length} từ` : ''}</span>
        <span class="zl-row"><select class="zl-select" style="width:auto;height:32px" data-filter="level"><option value="all">tất cả level</option><option value="A2" ${S.F.level === 'A2' ? 'selected' : ''}>A2</option><option value="B1" ${S.F.level === 'B1' ? 'selected' : ''}>B1</option></select><select class="zl-select" style="width:auto;height:32px" data-filter="pos">${posOptions()}</select></span></div></section>
      <div class="zl-section"><div><span class="section-kicker">PRACTICE</span><h2>chọn cách học</h2></div></div>${modesHTML(sc)}
      <div class="zl-section"><div><span class="section-kicker">WORD LIST</span><h2>danh sách từ (${shown.length})</h2></div></div>
      <div class="zl-words">${shown.map(w => wordRow(w)).join('') || ZL.empty('không có từ phù hợp bộ lọc', 'hãy đổi level hoặc từ loại.')}</div>`;
  }
  function myTab() {
    const list = filteredSaved(true);
    const topicOpts = ['all', ...content.topics.map(t => t.id)].map(id => `<option value="${E(id)}" ${S.my.topic === id ? 'selected' : ''}>${id === 'all' ? 'tất cả chủ đề' : E(topicOf(id).name)}</option>`).join('');
    const statOpts = ['all', 'new', 'learning', 'learned', 'hard'].map(s => `<option value="${s}" ${S.my.status === s ? 'selected' : ''}>${s === 'all' ? 'mọi trạng thái' : STATUS_VI[s]}</option>`).join('');
    return `<div class="materials-toolbar"><div><span class="section-kicker">MY VOCABULARY</span><h2>từ vựng của tôi</h2></div><div class="toolbar-actions">
      <label class="search-box"><span>⌕</span><input data-my="q" type="search" placeholder="tìm trong từ đã lưu..." value="${E(S.my.q)}" /></label>
      <select data-my="topic">${topicOpts}</select><select data-my="status">${statOpts}</select></div></div>
      ${P.saved.length ? `<section class="panel" style="margin-bottom:14px"><div class="panel-heading"><div><span class="section-kicker">PRACTICE</span><h2>luyện tập chỉ với từ đã lưu (${filteredSaved(false).length} từ)</h2></div></div>${modesHTML({ kind: 'saved' })}</section>` : ''}
      ${list.length ? `<div class="zl-words">${list.map(w => wordRow(w, true)).join('')}</div>` : ZL.empty(P.saved.length ? 'không có từ phù hợp bộ lọc' : 'bạn chưa lưu từ nào', P.saved.length ? 'thử đổi bộ lọc nhé.' : 'bấm ☆ cạnh một từ trong danh sách hoặc trong chế độ Learn để lưu vào đây.')}`;
  }
  function reviewTab() {
    const total = content.words.length, learned = content.words.filter(w => status(w) === 'learned').length, hard = content.words.filter(w => status(w) === 'hard').length;
    const recs = Object.entries(P.w).filter(([id]) => wordOf(id)).map(([, r]) => r), reviewed = recs.filter(r => r.ok + r.bad > 0).length;
    const ok = recs.reduce((a, r) => a + r.ok, 0), bad = recs.reduce((a, r) => a + r.bad, 0), acc = ZL.pct(ok, ok + bad);
    const done = content.topics.filter(t => { const s = topicStat(t); return s.total && s.learned === s.total; }).length;
    const due = dueWords();
    const avgQ = P.quizzes.length ? Math.round(P.quizzes.reduce((a, q) => a + ZL.pct(q.score, q.total), 0) / P.quizzes.length) : 0;
    return `<div class="zl-stats" style="margin-top:22px">
      <div class="zl-stat"><strong>${learned}</strong><span>từ đã học / ${total}</span></div><div class="zl-stat"><strong>${reviewed}</strong><span>từ đã ôn tập</span></div>
      <div class="zl-stat"><strong>${hard}</strong><span>từ cần luyện thêm</span></div><div class="zl-stat"><strong>${done}</strong><span>chủ đề hoàn thành / ${content.topics.length}</span></div>
      <div class="zl-stat"><strong>${ok + bad ? acc + '%' : '—'}</strong><span>độ chính xác (${ok} đúng / ${ok + bad} lượt)</span></div><div class="zl-stat"><strong>${P.quizzes.length ? avgQ + '%' : '—'}</strong><span>điểm trung bình (${P.quizzes.length} bài)</span></div>
      <div class="zl-stat"><strong>${due.length}</strong><span>từ đến hạn ôn hôm nay</span></div><div class="zl-stat"><strong>${P.saved.length}</strong><span>từ đã lưu</span></div></div>
      <section class="panel" style="margin-top:14px"><div class="panel-heading"><div><span class="section-kicker">SPACED REVIEW</span><h2>ôn tập thông minh</h2></div></div>
        <p class="zl-sub">từ trả lời sai hoặc đánh dấu “Need practice” sẽ quay lại thường xuyên hơn (1 – 2 – 4 – 7 – 14 ngày khi bạn trả lời đúng liên tiếp). ${due.length ? `Hiện có <b>${due.length}</b> từ cần ôn.` : 'Hiện chưa có từ nào đến hạn.'}</p>
        ${due.length ? modesHTML({ kind: 'review' }) : '<div class="zl-note" style="margin-top:12px">hãy học vài từ ở mục “chủ đề” — Zoomee sẽ lên lịch ôn lại cho bạn.</div>'}</section>
      <div class="zl-two" style="margin-top:14px"><section class="panel"><div class="panel-heading"><div><span class="section-kicker">BY TOPIC</span><h2>tiến độ theo chủ đề</h2></div></div><ul class="zl-list">${content.topics.map(t => { const s = topicStat(t); return `<li><div class="zl-grow"><b>${E(t.name)}</b><span>${s.learned}/${s.total} từ</span>${ZL.bar(s.pct)}</div><b style="color:#e8754c">${s.pct}%</b></li>`; }).join('')}</ul></section>
      <div class="zl-stack"><section class="panel"><div class="panel-heading"><div><span class="section-kicker">QUIZ SCORES</span><h2>điểm bài luyện tập</h2></div></div>${P.quizzes.length ? `<ul class="zl-list">${P.quizzes.slice(0, 8).map(q => `<li><div class="zl-grow"><b>${E(q.mode)} · ${E(q.scope)}</b><span>${ZL.when(q.t)}</span></div>${pill(`${q.score}/${q.total} · ${ZL.pct(q.score, q.total)}%`, ZL.pct(q.score, q.total) >= 70 ? 'ok' : 'bad')}</li>`).join('')}</ul>` : '<p class="zl-sub">chưa có bài luyện tập nào.</p>'}</section>
      <section class="panel"><div class="panel-heading"><div><span class="section-kicker">HISTORY</span><h2>lịch sử học tập</h2></div></div>${P.history.length ? `<ul class="zl-list">${P.history.slice(0, 10).map(h => `<li><div class="zl-grow"><b>${E(h.text)}</b><span>${ZL.when(h.t)}</span></div></li>`).join('')}</ul>` : '<p class="zl-sub">hoạt động học tập của bạn sẽ hiện ở đây.</p>'}</section></div></div>
      <div style="margin-top:14px"><button class="secondary-button" data-act="reset">xóa toàn bộ tiến độ từ vựng</button></div>`;
  }
  function hubView() {
    let body;
    if (S.tab === 'my') body = myTab(); else if (S.tab === 'review') body = reviewTab();
    else if (S.tab === 'manage' && api.manager) body = api.manager.render(); else body = topicsTab();
    return heroHTML() + tabsHTML() + body;
  }
  function setupView() {
    const s = S.setup, m = MODES[s.mode], words = scopeWords(s.scope);
    const seg = (key, items) => `<div class="zl-seg">${items.map(([v, l]) => `<button class="zl-chip ${String(s[key]) === String(v) ? 'on' : ''}" data-act="opt" data-key="${key}" data-val="${v}">${l}</button>`).join('')}</div>`;
    const subs = { mc: [['all', 'tất cả dạng'], ['vi', 'nghĩa tiếng Việt'], ['def', 'định nghĩa'], ['sentence', 'từ cho câu'], ['syn', 'từ đồng nghĩa'], ['pos', 'từ loại']], gap: [['bank', 'word bank'], ['mc', 'chọn đáp án'], ['form', 'dạng đúng của từ'], ['colloc', 'collocation']], spell: [['mix', 'hỗn hợp'], ['vi', 'xem nghĩa tiếng Việt'], ['def', 'xem định nghĩa']], match: [['envi', 'từ ↔ nghĩa Việt'], ['endef', 'từ ↔ định nghĩa'], ['exam', 'từ ↔ câu ví dụ'], ['syn', 'từ ↔ đồng nghĩa']] }[s.mode];
    const ns = s.mode === 'match' ? [5, 10, 15] : [5, 10, 15, 20];
    return `<button class="text-link zl-back" data-act="cancel-setup">← quay lại</button><section class="zl-session"><div class="zl-session-head"><h2>${m.t} · ${E(scopeLabel(s.scope))}</h2><span class="zl-count-label">${words.length} từ khả dụng</span></div>
      <p class="zl-sub">${m.d}</p><div class="zl-stage" style="margin-top:20px"><div class="zl-opt-group"><b>KIỂU BÀI</b>${seg('sub', subs)}</div>
      <div class="zl-opt-group"><b>${s.mode === 'match' ? 'SỐ CẶP' : 'SỐ CÂU HỎI'}</b>${seg('n', ns.map(n => [n, n]))}</div>
      <div class="zl-actions" style="justify-content:flex-start"><button class="primary-button" data-act="go">bắt đầu →</button></div></div></section>`;
  }

  /* ----- run: learn ----- */
  function learnView() {
    const R = S.R, w = R.words[R.i], st = status(w);
    if (R.done) return endCard('Hoàn thành lượt Learn!', `bạn đã xem ${R.words.length} từ và đánh dấu đã học ${R.learnedNow} từ.`, [['restart', 'học lại', 'secondary-button'], ['exit', 'xong', 'primary-button']]);
    touchOnce(R, w.id);
    return `${runHead(`${R.i + 1} / ${R.words.length}`)}${ZL.bar(Math.round(R.i / R.words.length * 100))}<div class="zl-stage">
      <div class="zl-bigword"><span class="zl-pill brand">${E(w.level)}</span> ${pill(STATUS_VI[st], st === 'learned' ? 'ok' : st === 'hard' ? 'bad' : '')}<h3>${E(w.word)}</h3><div class="zl-ipa">/${E(w.ipa)}/ · ${E(w.pos)}</div>
      <div class="zl-actions" style="margin-top:12px"><button class="secondary-button" data-act="speak" data-id="${E(w.id)}">♪ phát âm</button><button class="secondary-button" data-act="save" data-id="${E(w.id)}">${isSaved(w.id) ? '★ đã lưu' : '☆ lưu từ'}</button></div></div>
      ${R.show.vi ? `<div class="zl-reveal"><b>TIẾNG VIỆT</b>${E(w.vi)}</div>` : ''}${R.show.def ? `<div class="zl-reveal"><b>DEFINITION</b>${E(w.def)}</div>` : ''}
      ${R.show.ex ? `<div class="zl-reveal"><b>EXAMPLE</b><i>${E(w.ex)}</i>${w.col.length ? `<br><b style="margin-top:8px">COLLOCATIONS</b>${w.col.map(E).join(' · ')}` : ''}${w.syn.length ? `<br><b style="margin-top:8px">SYNONYMS</b>${w.syn.map(E).join(', ')}` : ''}${w.forms ? `<br><b style="margin-top:8px">WORD FORMS</b>${E(w.forms)}` : ''}</div>` : ''}
      <div class="zl-actions"><button class="secondary-button" data-act="reveal" data-k="vi">${R.show.vi ? '✓' : '＋'} nghĩa tiếng Việt</button><button class="secondary-button" data-act="reveal" data-k="def">${R.show.def ? '✓' : '＋'} định nghĩa</button><button class="secondary-button" data-act="reveal" data-k="ex">${R.show.ex ? '✓' : '＋'} ví dụ & từ liên quan</button></div>
      <div class="zl-actions"><button class="secondary-button" data-act="prev" ${R.i === 0 ? 'disabled' : ''}>← trước</button><button class="zl-ok-btn primary-button" style="box-shadow:none" data-act="learned">✓ đánh dấu đã học</button><button class="primary-button" data-act="next">${R.i === R.words.length - 1 ? 'hoàn thành' : 'tiếp →'}</button></div></div>`;
  }
  const touchOnce = (R, id) => { R.touched = R.touched || new Set(); if (!R.touched.has(id)) { R.touched.add(id); touch(id); saveP(); } };
  const runHead = right => `<div class="zl-session-head"><h2>${S.R.label} · ${E(scopeLabel(S.scope))}</h2><div class="zl-row"><span class="zl-count-label">${right}</span><button class="secondary-button" data-act="exit">thoát</button></div></div>`;
  const endCard = (title, text, btns) => `${runHead('')}<div class="zl-stage"><div class="zl-score"><strong style="font-size:34px">${E(title)}</strong><span>${E(text)}</span></div><div class="zl-actions">${btns.map(([a, l, c]) => `<button class="${c}" data-act="${a}">${l}</button>`).join('')}</div></div>`;

  /* ----- run: flashcards ----- */
  function flashView() {
    const R = S.R;
    if (R.i >= R.deck.length) {
      return endCard('Hoàn thành bộ thẻ!', `Known: ${R.known.size} · Need practice: ${R.practice.size} · đã xem ${R.seen.size}/${R.deck.length} thẻ.`, [...(R.practice.size ? [['review-hard', `ôn lại ${R.practice.size} từ khó`, 'primary-button']] : []), ['restart', 'học lại từ đầu', 'secondary-button'], ['exit', 'xong', 'secondary-button']]);
    }
    const w = R.deck[R.i];
    return `${runHead(`đã xong ${R.seen.size} / ${R.deck.length} thẻ`)}${ZL.bar(Math.round(R.seen.size / R.deck.length * 100))}<div class="zl-stage">
      <div class="zl-flip ${R.flipped ? 'flipped' : ''}" data-act="flip" tabindex="0" role="button" aria-label="Lật thẻ"><div class="zl-flip-in">
        <div class="zl-face"><span class="zl-pill brand">${E(w.level)}</span><h3>${E(w.word)}</h3><div class="zl-ipa">/${E(w.ipa)}/ · ${E(w.pos)}</div><div class="zl-hint">chạm để lật · phím Space</div></div>
        <div class="zl-face back"><h3 style="font-size:24px">${E(w.vi)}</h3><p>${E(w.def)}</p><p><i>${E(w.ex)}</i></p></div></div></div>
      <div class="zl-actions"><button class="secondary-button" data-act="speak" data-id="${E(w.id)}">♪ phát âm</button><button class="secondary-button" data-act="flip">↻ lật thẻ</button><button class="secondary-button" data-act="shuffle">⤮ xáo trộn</button></div>
      <div class="zl-actions"><button class="zl-bad-btn secondary-button" data-act="practice">✗ Need practice</button><button class="zl-ok-btn secondary-button" data-act="known">✓ Known</button></div>
      <div class="zl-actions"><button class="secondary-button" data-act="prev" ${R.i === 0 ? 'disabled' : ''}>← trước</button><button class="secondary-button" data-act="next">bỏ qua →</button></div></div>`;
  }

  /* ----- run: matching ----- */
  function matchView() {
    const R = S.R, round = R.rounds[R.ri], over = R.ri >= R.rounds.length;
    if (over) { const acc = ZL.pct(R.total, R.total + R.mistakes); return endCard('Hoàn thành Matching!', `${R.total} cặp · ${R.mistakes} lần nối sai · độ chính xác ${acc}%.`, [['restart', 'chơi lại', 'secondary-button'], ['exit', 'xong', 'primary-button']]); }
    const done = R.matched.size === round.length;
    return `${runHead(`vòng ${R.ri + 1}/${R.rounds.length}`)}${ZL.bar(Math.round((R.correctPairs) / R.total * 100))}<div class="zl-stage" style="max-width:760px"><p class="zl-sub" style="text-align:center">chọn một từ bên trái, rồi chọn đáp án tương ứng bên phải.</p>
      <div class="zl-mgame"><div class="col">${R.lOrder.map(i => `<button class="zl-mitem ${R.matched.has(i) ? 'done' : ''} ${R.selL === i ? 'sel' : ''}" data-act="mL" data-i="${i}" ${R.matched.has(i) ? 'disabled' : ''}><b>${E(round[i].left)}</b></button>`).join('')}</div>
      <div class="col">${R.rOrder.map(i => `<button class="zl-mitem ${R.matched.has(i) ? 'done' : ''} ${R.shake === i ? 'shake' : ''}" data-act="mR" data-i="${i}" ${R.matched.has(i) ? 'disabled' : ''}>${E(round[i].right)}</button>`).join('')}</div></div>
      ${R.msg ? `<div class="zl-feedback ${R.msgOk ? 'good' : 'bad'}">${E(R.msg)}</div>` : ''}
      ${done ? `<div class="zl-actions"><button class="primary-button" data-act="next-round">${R.ri === R.rounds.length - 1 ? 'xem kết quả →' : 'vòng tiếp theo →'}</button></div>` : ''}</div>`;
  }

  /* ----- run: quiz-based (mc, gap, spell, context) ----- */
  function quizView() {
    const R = S.R;
    if (R.i >= R.qs.length) return quizEnd();
    const q = R.qs[R.i], ans = R.answered;
    const passage = R.mode === 'context' ? `<div class="zl-passage"><b style="display:block;font-size:12px;margin-bottom:6px">${E(R.passage.title || '')}</b>${highlight(R.passage.text, R.qs.map(x => x.target))}</div>` : '';
    let inner = `<div class="zl-q"><small>${E(q.label)}</small>${E(q.prompt).replace(/___/g, '<span style="color:#e8754c">_____</span>')}${q.sub ? `<small style="margin-top:4px">${E(q.sub)}</small>` : ''}</div>`;
    if (q.type === 'choice') {
      inner += `<div class="zl-opts">${q.options.map((o, i) => `<button class="zl-opt ${R.sel === i && !ans ? 'selected' : ''} ${ans && i === q.correct ? 'correct' : ''} ${ans && R.sel === i && i !== q.correct ? 'wrong' : ''}" data-act="pick" data-i="${i}" ${ans ? 'disabled' : ''}><i>${'ABCDEF'[i]}</i>${E(o)}</button>`).join('')}</div>`;
    } else {
      inner += `${q.hint && R.hintOn !== false ? `<div class="zl-ins">${E(R.showHint || !q.spell ? q.hint : 'bấm “gợi ý” nếu cần')}</div>` : ''}<div class="zl-inputs"><input class="zl-input ${ans ? (R.last.ok ? 'ok' : 'bad') : ''}" id="zlTyped" data-enter="${ans ? 'next' : 'check'}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="gõ đáp án..." value="${E(R.typed)}" ${ans ? 'readonly' : ''} />${q.spell && !ans ? '<button class="secondary-button" data-act="hint">gợi ý</button><button class="secondary-button" data-act="speak-q">♪</button>' : ''}</div>`;
    }
    let fb = '';
    if (ans) fb = R.last.ok ? `<div class="zl-feedback good"><strong>✓ Chính xác!</strong>${E(q.explain)}</div>` : `<div class="zl-feedback bad"><strong>✗ Chưa đúng</strong>Đáp án đúng: <span class="ans">${E(q.type === 'choice' ? q.options[q.correct] : q.answer)}</span>${R.last.diff ? `<br>${R.last.diff}` : ''}<br>${E(q.explain)}</div>`;
    const btn = !ans ? `<button class="primary-button" data-act="check">kiểm tra</button>` : `<button class="primary-button" data-act="next">${R.i === R.qs.length - 1 ? 'xem kết quả →' : 'câu tiếp →'}</button>`;
    return `${runHead(`câu ${R.i + 1} / ${R.qs.length}`)}${ZL.bar(Math.round(R.i / R.qs.length * 100))}<div class="zl-stage">${passage}${inner}${fb}<div class="zl-actions" style="justify-content:flex-start">${btn}</div></div>`;
  }
  const highlight = (text, targets) => { let h = E(text); targets.forEach(t => { const re = new RegExp('(^|[^A-Za-z])(' + E(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])', 'gi'); h = h.replace(re, '$1<mark>$2</mark>'); }); return h; };
  function quizEnd() {
    const R = S.R, ok = R.results.filter(r => r.ok).length, total = R.results.length, wrong = R.results.filter(r => !r.ok);
    if (!R.saved) { R.saved = true; recordQuiz(ok, total, R.mode); }
    const p = ZL.pct(ok, total);
    return `${runHead('kết quả')}<div class="zl-stage"><div class="zl-score"><strong style="color:${p >= 70 ? '#2eaa8d' : '#e8754c'}">${ok}/${total}</strong><span>${p}% chính xác · ${p >= 80 ? 'rất tốt!' : p >= 60 ? 'khá ổn, luyện thêm nhé.' : 'đừng lo, từ sai sẽ được ôn lại sớm hơn.'}</span></div>
      <div style="margin-top:14px">${R.results.map(r => `<div class="zl-res ${r.ok ? 'ok' : 'no'}"><div class="q">${r.ok ? '✓' : '✗'} ${E(r.q.prompt)}</div>${r.ok ? '' : `Bạn chọn / gõ: <b>${E(r.given || '(bỏ trống)')}</b><br>`}Đáp án: <b>${E(r.q.type === 'choice' ? r.q.options[r.q.correct] : r.q.answer)}</b><br><span class="zl-muted">${E(r.q.explain)}</span></div>`).join('')}</div>
      <div class="zl-actions">${wrong.length ? `<button class="primary-button" data-act="retry-wrong">làm lại ${wrong.length} câu sai</button>` : ''}<button class="secondary-button" data-act="restart">làm bài mới</button><button class="secondary-button" data-act="exit">xong</button></div></div>`;
  }
  function diffHTML(user, correct) {
    const a = user.toLowerCase(), b = correct.toLowerCase(), m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    let i = m, j = n, out = [];
    while (i > 0 || j > 0) {
      if (i && j && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { out.unshift(a[i - 1] === b[j - 1] ? E(user[i - 1]) : `<span style="color:#d77b77;text-decoration:underline">${E(user[i - 1])}</span>`); i--; j--; }
      else if (i && d[i][j] === d[i - 1][j] + 1) { out.unshift(`<s style="color:#d77b77">${E(user[i - 1])}</s>`); i--; }
      else { out.unshift(`<span style="color:#d77b77">_</span>`); j--; }
    }
    return `Bài của bạn: <b>${out.join('')}</b> (gạch chân = sai, “_” = thiếu chữ, gạch ngang = thừa chữ)`;
  }
  function checkAnswer() {
    const R = S.R, q = R.qs[R.i]; let ok, given;
    if (q.type === 'choice') { if (R.sel == null) return ZL.toast('hãy chọn một đáp án trước.'); ok = R.sel === q.correct; given = q.options[R.sel]; }
    else {
      const el = document.getElementById('zlTyped'); R.typed = el ? el.value : R.typed; if (!R.typed.trim()) return ZL.toast('hãy gõ đáp án trước.');
      given = R.typed; const sq = s => ZL.norm(s).replace(/[-\s]/g, ''); ok = q.accept.some(a => sq(a) === sq(given));
      var diff = !ok && q.spell ? (ZL.lev(ZL.norm(given), ZL.norm(q.answer)) <= 2 ? 'Gần đúng rồi! ' : '') + diffHTML(given.trim(), q.answer) : '';
    }
    R.answered = true; R.last = { ok, diff: diff || '' }; R.results.push({ q, ok, given });
    if (q.wid) { mark(q.wid, ok); saveP(); }
    render();
  }

  /* ---------- render root ---------- */
  function render() {
    if (!root) return;
    let html;
    if (S.view === 'run' && S.R) html = `<section class="zl-session">${{ learn: learnView, flash: flashView, match: matchView }[S.R.mode] ? { learn: learnView, flash: flashView, match: matchView }[S.R.mode]() : quizView()}</section>`;
    else if (S.view === 'setup') html = setupView();
    else if (S.view === 'topic') html = topicView();
    else html = hubView();
    root.innerHTML = html;
    if (S.view === 'run' && S.R && S.R.mode === 'flash') root.querySelector('.zl-flip')?.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); S.R.flipped = !S.R.flipped; render(); root.querySelector('.zl-flip')?.focus(); } });
    const t = document.getElementById('zlTyped'); if (t && !S.R.answered) t.focus();
    else if (S.view === 'run' && S.R && S.R.answered) { const nb = root.querySelector('[data-act="next"]'); if (nb) nb.focus(); }
  }

  /* ---------- events ---------- */
  function onClick(ev) {
    const el = ev.target.closest('[data-act]'); if (!el || !root.contains(el)) return;
    if (el.closest('summary')) ev.preventDefault();
    const a = el.dataset.act, R = S.R;
    if (a.startsWith('t:')) return api.manager && api.manager.act(a.slice(2), el);
    switch (a) {
      case 'tab': S.view = 'hub'; S.tab = el.dataset.tab; return render();
      case 'home': S.view = 'hub'; S.tab = 'topics'; return render();
      case 'open-topic': S.topicId = el.dataset.id; S.view = 'topic'; window.scrollTo({ top: 0 }); return render();
      case 'speak': { const w = wordOf(el.dataset.id); return w && ZL.speak(w.word); }
      case 'speak-q': return ZL.speak(R.qs[R.i].answer);
      case 'save': { const id = el.dataset.id; P.saved = isSaved(id) ? P.saved.filter(x => x !== id) : [...P.saved, id]; if (isSaved(id)) log('save', `Lưu từ “${wordOf(id).word}”`); saveP(); ZL.toast(isSaved(id) ? 'đã lưu vào My Vocabulary.' : 'đã xóa khỏi My Vocabulary.'); const open = el.closest('details'); render(); return; }
      case 'mode': { const mode = el.dataset.mode; const sc = S.view === 'topic' ? { kind: 'topic', id: S.topicId } : S.tab === 'my' ? { kind: 'saved' } : { kind: 'review' }; return startMode(sc, mode, { go: false }); }
      case 'opt': S.setup[el.dataset.key] = el.dataset.key === 'n' ? +el.dataset.val : el.dataset.val; return render();
      case 'go': { const s = S.setup; S.setup = null; return startMode(s.scope, s.mode, { go: true, sub: s.sub, n: s.n }); }
      case 'cancel-setup': S.setup = null; S.view = (S.ret && S.ret.view) || 'hub'; return render();
      case 'exit': return exitRun();
      case 'restart': { const sc = S.scope, mode = R.mode, sub = R.sub, n = R.qs ? R.qs.length : (R.total || 10), ret = S.ret || {}; S.R = null; S.view = ret.view === 'run' || ret.view === 'setup' ? 'hub' : (ret.view || 'hub'); if (ret.tab) S.tab = ret.tab; if (ret.topicId) S.topicId = ret.topicId; return startMode(sc, mode, { go: true, sub, n }); }
      case 'reveal': R.show[el.dataset.k] = !R.show[el.dataset.k]; return render();
      case 'learned': { const w = R.words[R.i]; if (status(w) !== 'learned' || !rec(w.id).learned) R.learnedNow++; markLearned(w.id); log('learned', `Đã học “${w.word}”`); saveP(); ZL.toast(`đã đánh dấu “${w.word}” là đã học.`); return advance(); }
      case 'next': if (R.mode === 'learn' || R.mode === 'flash') return advance(); R.i++; R.answered = false; R.sel = null; R.typed = ''; R.showHint = false; return render();
      case 'prev': if (R.i > 0) { R.i--; R.show = {}; R.flipped = false; } return render();
      case 'flip': R.flipped = !R.flipped; return render();
      case 'shuffle': R.deck = ZL.shuffle(R.deck); R.i = 0; R.flipped = false; return render();
      case 'known': { const w = R.deck[R.i]; mark(w.id, true); R.known.add(w.id); R.practice.delete(w.id); R.seen.add(w.id); saveP(); return advance(); }
      case 'practice': { const w = R.deck[R.i]; markHard(w.id); R.practice.add(w.id); R.known.delete(w.id); R.seen.add(w.id); saveP(); return advance(); }
      case 'review-hard': { const ids = [...R.practice]; const deck = ids.map(wordOf).filter(Boolean); S.R = { ...R, deck, i: 0, flipped: false, known: new Set(), practice: new Set(), seen: new Set() }; return render(); }
      case 'pick': R.sel = +el.dataset.i; return render();
      case 'check': return checkAnswer();
      case 'hint': R.showHint = true; { const v = document.getElementById('zlTyped'); R.typed = v ? v.value : ''; } return render();
      case 'retry-wrong': { const qs = R.results.filter(r => !r.ok).map(r => r.q); S.R = { ...R, qs, i: 0, results: [], answered: false, sel: null, typed: '', saved: false }; return render(); }
      case 'mL': if (!R.matched.has(+el.dataset.i)) { R.selL = +el.dataset.i; R.msg = ''; R.shake = null; } return render();
      case 'mR': return pickRight(+el.dataset.i);
      case 'next-round': return nextRound();
      case 'reset': if (confirm('xóa toàn bộ tiến độ từ vựng (từ đã học, điểm, lịch sử, từ đã lưu)?')) { P = { w: {}, saved: [], quizzes: [], history: [] }; saveP(); ZL.toast('đã xóa tiến độ từ vựng.'); render(); } return;
    }
  }
  function advance() {
    const R = S.R;
    if (R.mode === 'learn') { if (R.i >= R.words.length - 1) { R.done = true; log('learn', `Hoàn thành lượt Learn · ${scopeLabel(S.scope)} (${R.words.length} từ)`); saveP(); } else { R.i++; R.show = {}; } }
    else { R.i++; R.flipped = false; if (R.i >= R.deck.length) { log('flash', `Flashcards · ${scopeLabel(S.scope)}: ${R.known.size} known, ${R.practice.size} need practice`); saveP(); } }
    render();
  }
  function pickRight(ri) {
    const R = S.R, round = R.rounds[R.ri];
    if (R.selL == null) { R.msg = 'hãy chọn một từ bên trái trước.'; R.msgOk = false; return render(); }
    if (R.selL === ri) { R.matched.add(ri); R.correctPairs++; R.msg = `✓ Đúng rồi! ${round[ri].left}`; R.msgOk = true; R.selL = null; R.shake = null; if (R.first[round[ri].wid] === undefined) R.first[round[ri].wid] = true; }
    else { R.mistakes++; R.first[round[R.selL].wid] = false; R.shake = ri; R.msg = '✗ Chưa đúng, hãy thử lại.'; R.msgOk = false; R.selL = null; }
    render();
  }
  function nextRound() {
    const R = S.R; R.rounds[R.ri].forEach(it => mark(it.wid, R.first[it.wid] !== false));
    R.ri++; if (R.ri >= R.rounds.length) { recordQuiz(R.total, R.total + R.mistakes, 'match'); P.quizzes[0].score = R.total; P.quizzes[0].total = R.total + R.mistakes; log('match', `Matching · ${scopeLabel(S.scope)} — ${R.mistakes} lần sai`); saveP(); } else { setRound(); saveP(); }
    render();
  }
  function onInput(ev) {
    const f = ev.target.dataset;
    if (f.filter) { S.F[f.filter] = ev.target.value; if (f.filter === 'q') { render(); const i = root.querySelector('[data-filter="q"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } else render(); }
    else if (f.my) { S.my[f.my] = ev.target.value.toLowerCase && f.my === 'q' ? ev.target.value.toLowerCase() : ev.target.value; render(); if (f.my === 'q') { const i = root.querySelector('[data-my="q"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }
    else if (ev.target.id === 'zlTyped' && S.R) S.R.typed = ev.target.value;
  }
  function onKey(ev) { if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.enter) { ev.preventDefault(); const b = root.querySelector(`[data-act="${ev.target.dataset.enter}"]`); if (b) b.click(); } }

  /* ---------- public ---------- */
  async function init() {
    root = document.getElementById('vocabRoot'); if (!root) return;
    loadP(); buildContent();
    root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onInput); root.addEventListener('keydown', onKey);
    document.addEventListener('zoomee:teacher', () => { if (!ZL.isTeacher() && S.tab === 'manage') S.tab = 'topics'; if (document.getElementById('page-vocab').classList.contains('active') && S.view === 'hub') render(); });
    const sh = await ZL.fetchJson('data/shared-vocabulary.json'); if (sh && typeof sh === 'object') { sharedLayer = sh; buildContent(); }
    if (document.getElementById('page-vocab').classList.contains('active')) render();
  }
  const open = () => { if (S.view === 'run' || S.view === 'setup') { /* keep the learner where they were */ } render(); };
  Object.assign(api, {
    init, open, render, debug: () => S, rebuild: () => { buildContent(); render(); }, content: () => content, topicOf, wordOf, posKey,
    getLocal: () => ZL.load(KC, {}), saveLocal: c => ZL.save(KC, c), progress: () => P, setTab: t => { S.tab = t; S.view = 'hub'; },
    exportShared: () => ({ ...ZL.load(KC, {}) }), parseRow: mkWord
  });
  return api;
})();
