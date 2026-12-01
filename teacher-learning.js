/* Zoomee — Teacher management for the Vocabulary and Grammar systems.
   Everything here is stored in this browser (localStorage). Export the JSON and place it in
   data/shared-vocabulary.json or data/shared-grammar.json in the repository to share it with all students. */
(() => {
  const E = ZL.esc, V = ZoomeeVocab, G = ZoomeeGrammar;
  const M = { vTopic: null, draft: null, qCtx: null };
  const modal = () => document.getElementById('learnModalBody');
  const showModal = html => { modal().innerHTML = html; ZL.openModal('learnModal'); };
  const closeM = () => ZL.closeModal('learnModal');
  const F = (label, inner, full) => `<label class="form-field ${full ? 'full-field' : ''}"><span>${label}</span>${inner}</label>`;
  const sel = (name, opts, cur) => `<select name="${name}">${opts.map(([v, l]) => `<option value="${E(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${E(l)}</option>`).join('')}</select>`;
  const head = (kicker, title, sub) => `<div class="modal-head"><div><span class="section-kicker">${kicker}</span><h2>${title}</h2><p>${sub || ''}</p></div><button class="icon-close" type="button" data-act="t:close" aria-label="Đóng">×</button></div>`;
  const val = (f, n) => (f.elements[n] ? f.elements[n].value : '').trim();
  const badge = o => !o || o.origin === 'builtin' ? '<span class="zl-badge">có sẵn</span>' : `<span class="zl-badge ${o.origin}">${o.origin === 'shared' ? 'dùng chung' : 'giáo viên · máy này'}${o.edited ? ' · đã sửa' : ''}</span>`;
  const strip = o => { const c = { ...o }; delete c.origin; delete c.edited; return c; };
  const notice = (title, key) => `<div class="teacher-notice show" style="margin-top:22px"><span>✦</span><div class="teacher-notice-copy"><strong>${title}</strong><p>nội dung <b>có sẵn</b> đi kèm website. nội dung bạn thêm hoặc sửa được lưu trong trình duyệt này (nhãn “giáo viên · máy này”) và không tự đồng bộ sang máy khác. để chia sẻ cho cả lớp: bấm xuất, rồi đặt file JSON vào <code>data/shared-${key}.json</code> trong repository GitHub.</p></div><div class="teacher-tools"><button class="teacher-tool" data-act="t:${key[0]}-export">↓ xuất nội dung</button><button class="teacher-tool" data-act="t:${key[0]}-import">↑ nhập nội dung</button><button class="teacher-tool" data-act="t:${key[0]}-restore">↺ khôi phục mục đã xóa</button></div></div>`;
  const lines = ZL.lines;

  /* ===================== VOCABULARY MANAGER ===================== */
  const POS = ['noun', 'verb', 'adjective', 'adverb', 'phrasal verb', 'phrase', 'preposition'];
  const vman = {
    render() {
      const c = V.content(); if (!c.topics.some(t => t.id === M.vTopic)) M.vTopic = c.topics[0] && c.topics[0].id;
      const t = c.topics.find(x => x.id === M.vTopic), words = c.words.filter(w => w.topic === M.vTopic);
      return `${notice('quản lý nội dung từ vựng', 'vocabulary')}
        <div class="materials-toolbar"><div><span class="section-kicker">TOPICS & WORDS</span><h2>chủ đề và từ vựng</h2></div><div class="toolbar-actions">
          <select data-t="vtopic" aria-label="chọn chủ đề">${c.topics.map(x => `<option value="${E(x.id)}" ${x.id === M.vTopic ? 'selected' : ''}>${E(x.name)} (${c.words.filter(w => w.topic === x.id).length})</option>`).join('')}</select>
          <button class="secondary-button" data-act="t:v-new-topic">＋ chủ đề</button>${t ? '<button class="secondary-button" data-act="t:v-edit-topic">sửa chủ đề</button><button class="secondary-button" data-act="t:v-del-topic">xóa chủ đề</button>' : ''}
          <button class="primary-button" data-act="t:v-new-word" ${t ? '' : 'disabled'}>＋ thêm từ</button></div></div>
        ${t ? `<section class="panel"><div class="zl-row" style="justify-content:space-between"><div><b>${E(t.name)}</b> ${badge(t)}<p class="zl-sub" style="margin:3px 0 0">${E(t.vi || '')} · ${words.length} từ${t.passage ? ' · có đoạn văn In context' : ' · chưa có đoạn văn In context'}</p></div></div>
        ${words.length ? words.map(w => `<div class="zl-q-edit"><div class="zl-grow"><b>${E(w.word)}</b> <span class="zl-muted">${E(w.pos)} · ${E(w.vi)}</span></div><span class="zl-pill brand">${E(w.level)}</span>${badge(w)}<button class="small-action" data-act="t:v-edit-word" data-id="${E(w.id)}">sửa</button>${w.edited ? `<button class="small-action neutral" data-act="t:v-reset-word" data-id="${E(w.id)}" title="Khôi phục bản gốc">↺</button>` : ''}<button class="small-action danger" data-act="t:v-del-word" data-id="${E(w.id)}">xóa</button></div>`).join('') : '<p class="zl-sub">chủ đề này chưa có từ nào. bấm “＋ thêm từ”.</p>'}</section>` : ZL.empty('chưa có chủ đề nào', 'bấm “＋ chủ đề” để tạo chủ đề đầu tiên.')}`;
    },
    act(a, el) {
      const c = V.content(), local = V.getLocal(); local.topics = local.topics || {}; local.words = local.words || {}; local.deletedTopics = local.deletedTopics || []; local.deletedWords = local.deletedWords || [];
      const done = msg => { V.saveLocal(local); V.rebuild(); ZL.toast(msg); };
      if (a === 'v-new-topic') return topicForm(null);
      if (a === 'v-edit-topic') return topicForm(V.topicOf(M.vTopic));
      if (a === 'v-new-word') return wordForm(null);
      if (a === 'v-edit-word') return wordForm(V.wordOf(el.dataset.id));
      if (a === 'v-reset-word') { delete local.words[el.dataset.id]; return done('đã khôi phục bản gốc của từ.'); }
      if (a === 'v-del-word') { const w = V.wordOf(el.dataset.id); if (!w || !confirm(`xóa từ “${w.word}”?`)) return; delete local.words[w.id]; if (w.origin !== 'local' || w.edited) local.deletedWords.push(w.id); return done('đã xóa từ.'); }
      if (a === 'v-del-topic') { const t = V.topicOf(M.vTopic); if (!t || !confirm(`xóa chủ đề “${t.name}” cùng toàn bộ từ trong chủ đề?`)) return; delete local.topics[t.id]; Object.values(local.words).forEach(w => w.topic === t.id && delete local.words[w.id]); if (t.origin !== 'local' || t.edited) local.deletedTopics.push(t.id); return done('đã xóa chủ đề.'); }
      if (a === 'v-restore') { if (!local.deletedTopics.length && !local.deletedWords.length) return ZL.toast('không có mục nào đã xóa để khôi phục.'); local.deletedTopics = []; local.deletedWords = []; return done('đã khôi phục các mục có sẵn đã xóa.'); }
      if (a === 'v-export') { const l = V.getLocal(); ZL.download('shared-vocabulary.json', { topics: Object.values(l.topics || {}), words: Object.values(l.words || {}), deletedTopics: l.deletedTopics || [], deletedWords: l.deletedWords || [] }); return ZL.toast('đã xuất nội dung từ vựng. đặt file vào thư mục data/ của repository.'); }
      if (a === 'v-import') return importFile(async data => {
        if (!data || (!data.topics && !data.words)) throw new Error('format');
        const arr = x => Array.isArray(x) ? x : Object.values(x || {}); let n = 0;
        arr(data.topics).forEach(t => { if (t && t.id && t.name) { local.topics[t.id] = strip(t); n++; } });
        arr(data.words).forEach(w => { if (w && w.id && w.word && w.topic) { local.words[w.id] = { ...strip(w), col: w.col || [], syn: w.syn || [] }; n++; } });
        (data.deletedTopics || []).forEach(id => !local.deletedTopics.includes(id) && local.deletedTopics.push(id)); (data.deletedWords || []).forEach(id => !local.deletedWords.includes(id) && local.deletedWords.push(id));
        done(`đã nhập ${n} mục.`);
      });
      if (a === 'close') return closeM();
    }
  };
  function topicForm(t) {
    const ps = t && t.passage;
    const qLines = ps ? ps.qs.map(q => [q[0], q[1][q[2]], ...q[1].filter((_, i) => i !== q[2])].join(' | ')).join('\n') : '';
    showModal(`${head('VOCABULARY', t ? 'sửa chủ đề' : 'thêm chủ đề mới', 'chủ đề giúp học sinh học từ theo nhóm quen thuộc.')}
      <form data-form="vtopic" data-id="${t ? E(t.id) : ''}"><div class="form-grid">
        ${F('tên chủ đề (English) <b>*</b>', `<input name="name" required maxlength="40" value="${E(t ? t.name : '')}" />`)}${F('tên tiếng Việt', `<input name="vi" maxlength="50" value="${E(t ? t.vi : '')}" />`)}
        ${F('mã 2–3 chữ cái', `<input name="code" maxlength="3" value="${E(t ? t.code : '')}" />`)}${F('mô tả ngắn', `<input name="desc" maxlength="90" value="${E(t ? t.desc : '')}" />`)}
        ${F('đoạn văn In context — tiêu đề (tùy chọn)', `<input name="ptitle" maxlength="60" value="${E(ps ? ps.title : '')}" />`, true)}
        ${F('đoạn văn (A2–B1, 40–80 từ; dùng các từ của chủ đề)', `<textarea name="ptext" rows="4">${E(ps ? ps.text : '')}</textarea>`, true)}
        ${F('câu hỏi theo ngữ cảnh — mỗi dòng: từ trong đoạn | nghĩa ĐÚNG | nghĩa sai 1 | nghĩa sai 2', `<textarea name="pqs" rows="4" placeholder="revises | studies something again | throws something away | forgets something">${E(qLines)}</textarea>`, true)}
      </div><div class="modal-actions"><button type="button" class="secondary-button" data-act="t:close">hủy</button><button class="primary-button" type="submit">lưu chủ đề →</button></div></form>`);
  }
  function wordForm(w) {
    const c = V.content();
    showModal(`${head('VOCABULARY', w ? 'sửa từ vựng' : 'thêm từ mới', w && w.origin === 'builtin' ? 'bản sửa được lưu trong trình duyệt này; bản gốc có sẵn vẫn được giữ lại.' : 'điền đầy đủ để các chế độ luyện tập hoạt động tốt.')}
      <form data-form="vword" data-id="${w ? E(w.id) : ''}"><div class="form-grid">
        ${F('chủ đề <b>*</b>', sel('topic', c.topics.map(t => [t.id, t.name]), w ? w.topic : M.vTopic))}${F('level <b>*</b>', sel('level', [['A2', 'A2'], ['B1', 'B1']], w ? w.level : 'A2'))}
        ${F('từ / cụm từ <b>*</b>', `<input name="word" required maxlength="40" value="${E(w ? w.word : '')}" />`)}${F('từ loại <b>*</b>', sel('pos', POS.map(p => [p, p]), w ? w.pos : 'noun'))}
        ${F('IPA (không cần dấu /)', `<input name="ipa" maxlength="50" value="${E(w ? w.ipa : '')}" />`)}${F('nghĩa tiếng Việt <b>*</b>', `<input name="vi" required maxlength="80" value="${E(w ? w.vi : '')}" />`)}
        ${F('định nghĩa tiếng Anh đơn giản <b>*</b>', `<input name="def" required maxlength="160" value="${E(w ? w.def : '')}" />`, true)}
        ${F('câu ví dụ (nên chứa đúng từ này) <b>*</b>', `<textarea name="ex" rows="2" required maxlength="200">${E(w ? w.ex : '')}</textarea>`, true)}
        ${F('collocations (mỗi dòng một cụm)', `<textarea name="col" rows="3">${E(w ? w.col.join('\n') : '')}</textarea>`)}${F('từ đồng nghĩa (mỗi dòng một từ)', `<textarea name="syn" rows="3">${E(w ? w.syn.join('\n') : '')}</textarea>`)}
        ${F('dạng từ liên quan (ví dụ: decide (v), decision (n))', `<input name="forms" maxlength="120" value="${E(w ? w.forms : '')}" />`, true)}
      </div><div class="modal-actions"><button type="button" class="secondary-button" data-act="t:close">hủy</button><button class="primary-button" type="submit">lưu từ →</button></div></form>`);
  }
  function saveTopic(f) {
    const name = val(f, 'name'); if (!name) return ZL.toast('hãy nhập tên chủ đề.');
    const local = V.getLocal(); local.topics = local.topics || {}; const c = V.content();
    let id = f.dataset.id; if (!id) { id = ZL.slug(name) || ZL.uid('topic'); while (c.topics.some(t => t.id === id)) id = ZL.slug(name) + '-' + Math.random().toString(36).slice(2, 5); }
    const t = { id, name, vi: val(f, 'vi'), code: (val(f, 'code') || name.slice(0, 2)).toUpperCase(), desc: val(f, 'desc'), passage: null };
    const text = val(f, 'ptext'), qs = lines(val(f, 'pqs')).map(l => l.split('|').map(x => x.trim()).filter(Boolean)).filter(p => p.length >= 3).map(p => [p[0], p.slice(1), 0]);
    if (text && qs.length) t.passage = { title: val(f, 'ptitle'), text, qs };
    else if (text || qs.length) ZL.toast('đoạn văn chỉ được lưu khi có cả nội dung và ít nhất 1 câu hỏi (mỗi câu cần ≥ 3 phần).');
    local.topics[id] = t; V.saveLocal(local); M.vTopic = id; closeM(); V.rebuild(); ZL.toast('đã lưu chủ đề.');
  }
  function saveWord(f) {
    const word = val(f, 'word'), vi = val(f, 'vi'), def = val(f, 'def'), ex = val(f, 'ex');
    if (!word || !vi || !def || !ex) return ZL.toast('hãy điền: từ, nghĩa tiếng Việt, định nghĩa và câu ví dụ.');
    const local = V.getLocal(); local.words = local.words || {};
    const id = f.dataset.id || `${val(f, 'topic')}-${ZL.slug(word)}-${Math.random().toString(36).slice(2, 5)}`;
    local.words[id] = { id, topic: val(f, 'topic'), word, pos: val(f, 'pos'), ipa: val(f, 'ipa').replace(/\//g, ''), vi, def, ex, col: lines(val(f, 'col')), syn: lines(val(f, 'syn')), forms: val(f, 'forms'), level: val(f, 'level') };
    V.saveLocal(local); M.vTopic = val(f, 'topic'); closeM(); V.rebuild();
    ZL.toast(ex.toLowerCase().includes(word.toLowerCase().slice(0, Math.max(3, word.length - 2))) ? 'đã lưu từ vựng.' : 'đã lưu — lưu ý: câu ví dụ chưa chứa từ này nên chế độ điền từ sẽ bỏ qua từ này.');
  }

  /* ===================== GRAMMAR MANAGER ===================== */
  const QTYPES = [['mc', 'Multiple choice'], ['fill', 'Fill in the blank'], ['comp', 'Sentence completion (2+ blanks)'], ['tr', 'Sentence transformation'], ['ord', 'Sentence ordering'], ['err', 'Error correction'], ['mat', 'Matching']];
  const gman = {
    render() {
      const ls = G.lessons();
      return `${notice('quản lý nội dung ngữ pháp', 'grammar')}
        <div class="materials-toolbar"><div><span class="section-kicker">LESSONS & EXERCISES</span><h2>bài học và bài tập</h2></div><div class="toolbar-actions"><button class="primary-button" data-act="t:g-new-lesson">＋ tạo bài học</button></div></div>
        <section class="panel">${G.cats.map(c => { const items = ls.filter(l => l.cat === c.id); return items.length ? `<div class="zl-muted" style="margin:12px 0 4px;font-weight:800">${E(c.name)}</div>${items.map(l => `<div class="zl-q-edit"><div class="zl-grow"><b>${E(l.title)}</b> <span class="zl-muted">${l.q.length} câu</span></div><span class="zl-pill brand">${E(String(l.level).replace('-', '–'))}</span>${badge(l)}<button class="small-action" data-act="t:g-edit-lesson" data-id="${E(l.id)}">sửa bài</button><button class="small-action" data-act="t:g-questions" data-id="${E(l.id)}">bài tập</button>${l.edited ? `<button class="small-action neutral" data-act="t:g-reset" data-id="${E(l.id)}" title="Khôi phục bản gốc">↺</button>` : ''}<button class="small-action danger" data-act="t:g-del-lesson" data-id="${E(l.id)}">xóa</button></div>`).join('')}` : ''; }).join('')}</section>`;
    },
    act(a, el) {
      const local = G.getLocal(); local.lessons = local.lessons || {}; local.deleted = local.deleted || [];
      const done = msg => { G.saveLocal(local); G.rebuild(); ZL.toast(msg); };
      if (a === 'close') return closeM();
      if (a === 'g-new-lesson') return lessonForm(null);
      if (a === 'g-edit-lesson') return lessonForm(G.lessonOf(el.dataset.id));
      if (a === 'g-questions') return questionList(el.dataset.id);
      if (a === 'g-reset') { delete local.lessons[el.dataset.id]; return done('đã khôi phục bản gốc của bài học.'); }
      if (a === 'g-del-lesson') { const l = G.lessonOf(el.dataset.id); if (!l || !confirm(`xóa bài học “${l.title}” và toàn bộ bài tập?`)) return; delete local.lessons[l.id]; if (l.origin !== 'local' || l.edited) local.deleted.push(l.id); return done('đã xóa bài học.'); }
      if (a === 'g-restore') { if (!local.deleted.length) return ZL.toast('không có bài học nào đã xóa để khôi phục.'); local.deleted = []; return done('đã khôi phục các bài học có sẵn đã xóa.'); }
      if (a === 'g-export') { const l = G.getLocal(); ZL.download('shared-grammar.json', { lessons: Object.values(l.lessons || {}), deleted: l.deleted || [] }); return ZL.toast('đã xuất nội dung ngữ pháp. đặt file vào thư mục data/ của repository.'); }
      if (a === 'g-import') return importFile(async data => {
        const arr = Array.isArray(data && data.lessons) ? data.lessons : Object.values((data && data.lessons) || {}); if (!arr.length && !(data && data.deleted)) throw new Error('format');
        let n = 0; arr.forEach(l => { if (l && l.id && l.title && Array.isArray(l.q)) { local.lessons[l.id] = strip(l); n++; } });
        (data.deleted || []).forEach(id => !local.deleted.includes(id) && local.deleted.push(id)); done(`đã nhập ${n} bài học.`);
      });
      if (a === 'q-new') return questionForm(M.qCtx.lid, -1);
      if (a === 'q-edit') return questionForm(M.qCtx.lid, +el.dataset.i);
      if (a === 'q-back') return questionList(M.qCtx.lid);
      if (a === 'q-del') { const l = G.lessonOf(M.qCtx.lid); if (!confirm('xóa câu hỏi này?')) return; const c = strip(l); c.q = c.q.filter((_, i) => i !== +el.dataset.i); local.lessons[c.id] = c; G.saveLocal(local); G.rebuild(); ZL.toast('đã xóa câu hỏi.'); return questionList(c.id); }
    }
  };
  function lessonForm(l) {
    const cur = l || { cat: 'tenses', level: 'A2', forms: [], rules: [], mistakes: [], examples: [], q: [] };
    showModal(`${head('GRAMMAR', l ? 'sửa bài học' : 'tạo bài học mới', 'sau khi lưu, hãy bấm “bài tập” để thêm câu hỏi tương tác và đáp án.')}
      <form data-form="glesson" data-id="${l ? E(l.id) : ''}"><div class="form-grid">
        ${F('tên bài học (English) <b>*</b>', `<input name="title" required maxlength="60" value="${E(cur.title || '')}" />`)}${F('tên tiếng Việt', `<input name="vi" maxlength="70" value="${E(cur.vi || '')}" />`)}
        ${F('nhóm ngữ pháp <b>*</b>', sel('cat', G.cats.map(c => [c.id, c.name]), cur.cat))}${F('level <b>*</b>', sel('level', [['A2', 'A2'], ['B1', 'B1'], ['A2-B1', 'A2–B1']], cur.level))}
        ${F('khi nào dùng? (English, đơn giản) <b>*</b>', `<textarea name="use" rows="2" required>${E(cur.use || '')}</textarea>`, true)}
        ${F('giải thích tiếng Việt', `<textarea name="viUse" rows="2">${E(cur.viUse || '')}</textarea>`, true)}
        ${F('công thức — mỗi dòng: dạng | cấu trúc | ví dụ', `<textarea name="forms" rows="4" placeholder="Affirmative | S + V(s/es) | She works in a bank.">${E((cur.forms || []).map(f => f.join(' | ')).join('\n'))}</textarea>`, true)}
        ${F('quy tắc sử dụng (mỗi dòng một quy tắc)', `<textarea name="rules" rows="3">${E((cur.rules || []).join('\n'))}</textarea>`, true)}
        ${F('lỗi thường gặp — mỗi dòng: câu sai | câu đúng | ghi chú', `<textarea name="mistakes" rows="3" placeholder="She go to school. | She goes to school. | Add -es with she.">${E((cur.mistakes || []).map(m => m.join(' | ')).join('\n'))}</textarea>`, true)}
        ${F('ví dụ (mỗi dòng một câu)', `<textarea name="examples" rows="3">${E((cur.examples || []).join('\n'))}</textarea>`, true)}
      </div><div class="modal-actions"><button type="button" class="secondary-button" data-act="t:close">hủy</button><button class="primary-button" type="submit">lưu bài học →</button></div></form>`);
  }
  function saveLesson(f) {
    const title = val(f, 'title'), use = val(f, 'use'); if (!title || !use) return ZL.toast('hãy nhập tên bài học và phần giải thích “khi nào dùng”.');
    const local = G.getLocal(); local.lessons = local.lessons || {}; const old = f.dataset.id ? G.lessonOf(f.dataset.id) : null;
    let id = f.dataset.id; if (!id) { id = ZL.slug(title) || ZL.uid('lesson'); while (G.lessonOf(id)) id += '-' + Math.random().toString(36).slice(2, 4); }
    const split = (s, min) => lines(s).map(l => l.split('|').map(x => x.trim())).filter(p => p.length >= min && p[0]);
    local.lessons[id] = { id, cat: val(f, 'cat'), title, vi: val(f, 'vi'), level: val(f, 'level'), use, viUse: val(f, 'viUse'), forms: split(val(f, 'forms'), 2).map(p => [p[0], p[1], p[2] || '']), rules: lines(val(f, 'rules')), mistakes: split(val(f, 'mistakes'), 2).map(p => [p[0], p[1], p[2] || '']), examples: lines(val(f, 'examples')), q: old ? old.q : [] };
    G.saveLocal(local); closeM(); G.rebuild(); ZL.toast(old ? 'đã lưu bài học.' : 'đã tạo bài học — hãy thêm bài tập cho bài này.');
    if (!old) questionList(id);
  }
  function questionList(lid) {
    const l = G.lessonOf(lid); if (!l) return; M.qCtx = { lid };
    showModal(`${head('GRAMMAR · BÀI TẬP', E(l.title), `${l.q.length} câu hỏi · ${badge(l)}`)}
      <div style="max-height:46vh;overflow:auto">${l.q.map((q, i) => `<div class="zl-q-edit"><span class="zl-pill brand">${i + 1}</span><span class="zl-pill">${q.t}</span><div class="zl-grow">${E(q.p || (q.w ? q.w.join(' ') : q.pairs ? q.pairs.map(p => p[0]).join(', ') : ''))}</div><button class="small-action" data-act="t:q-edit" data-i="${i}">sửa</button><button class="small-action danger" data-act="t:q-del" data-i="${i}">xóa</button></div>`).join('') || '<p class="zl-sub">bài học này chưa có câu hỏi.</p>'}</div>
      <div class="modal-actions"><button type="button" class="secondary-button" data-act="t:close">đóng</button><button class="primary-button" type="button" data-act="t:q-new">＋ thêm câu hỏi</button></div>`);
  }
  function draftFromQ(q) {
    if (!q) return { type: 'mc', p: '', x: '' };
    return { type: q.t, p: q.p || '', x: q.x || '', opts: q.o ? q.o.join('\n') : '', correct: q.t === 'mc' ? q.a + 1 : '', ans: q.t === 'comp' ? q.a.map(a => a.join('|')).join('\n') : (q.a || []).join ? (q.a || []).join('\n') : '', ins: q.ins || '', tokens: q.w ? q.w.join(' / ') : '', alt: (q.alt || []).join('\n'), pairs: q.pairs ? q.pairs.map(p => p.join(' | ')).join('\n') : '' };
  }
  function questionForm(lid, idx) {
    const l = G.lessonOf(lid); M.qCtx = { lid, idx }; if (!M.draft || M.draft.lid !== lid || M.draft.idx !== idx) M.draft = { lid, idx, ...draftFromQ(idx >= 0 ? l.q[idx] : null) };
    const d = M.draft, t = d.type, ta = (n, v, r = 3, ph = '') => `<textarea name="${n}" rows="${r}" placeholder="${E(ph)}">${E(v || '')}</textarea>`;
    let body = '';
    if (t === 'mc') body = F('câu hỏi <b>*</b>', `<input name="p" value="${E(d.p)}" />`, true) + F('các lựa chọn (mỗi dòng một lựa chọn, tối thiểu 2)', ta('opts', d.opts, 4), true) + F('số thứ tự của đáp án ĐÚNG (1, 2, 3...) <b>*</b>', `<input name="correct" type="number" min="1" value="${E(d.correct)}" />`);
    else if (t === 'fill') body = F('câu có chỗ trống ___ (ba dấu gạch dưới) <b>*</b>', `<input name="p" value="${E(d.p)}" placeholder="She ___ (work) in a bank." />`, true) + F('các đáp án được chấp nhận (mỗi dòng một đáp án) <b>*</b>', ta('ans', d.ans, 3), true);
    else if (t === 'comp') body = F('câu / đoạn hội thoại có từ 2 chỗ trống ___ <b>*</b>', `<input name="p" value="${E(d.p)}" placeholder="A: ___ you like pizza? B: Yes, I ___." />`, true) + F('đáp án cho từng chỗ trống — mỗi dòng một chỗ trống, các đáp án thay thế ngăn bởi |', ta('ans', d.ans, 3, 'Do\ndo'), true);
    else if (t === 'tr') body = F('câu gốc <b>*</b>', `<input name="p" value="${E(d.p)}" />`, true) + F('yêu cầu viết lại <b>*</b>', `<input name="ins" value="${E(d.ins)}" placeholder="Make the sentence negative." />`, true) + F('các đáp án được chấp nhận (mỗi dòng một đáp án) <b>*</b>', ta('ans', d.ans, 3), true);
    else if (t === 'ord') body = F('câu đúng, các từ / cụm từ ngăn bởi dấu / (theo đúng thứ tự) <b>*</b>', `<input name="tokens" value="${E(d.tokens)}" placeholder="She / plays / tennis / every day" />`, true) + F('các câu đúng khác (thứ tự khác; mỗi dòng một câu, tùy chọn)', ta('alt', d.alt, 2), true);
    else if (t === 'err') body = F('câu sai <b>*</b>', `<input name="p" value="${E(d.p)}" />`, true) + F('các câu đã sửa được chấp nhận (mỗi dòng một câu) <b>*</b>', ta('ans', d.ans, 3), true);
    else body = F('các cặp — mỗi dòng: vế trái | vế phải (tối thiểu 3 cặp) <b>*</b>', ta('pairs', d.pairs, 5, 'I / you / we | + base verb'), true);
    showModal(`${head('GRAMMAR · CÂU HỎI', idx >= 0 ? 'sửa câu hỏi' : 'thêm câu hỏi', 'hệ thống chấm tự động theo đáp án bạn nhập (không dùng AI). hãy liệt kê đủ các đáp án đúng có thể có.')}
      <form data-form="gquestion"><div class="form-grid">${F('dạng câu hỏi', `<select name="type" data-qtype="1">${QTYPES.map(([v, n]) => `<option value="${v}" ${v === t ? 'selected' : ''}>${n}</option>`).join('')}</select>`, true)}${body}
        ${F('giải thích cho đáp án đúng (hiển thị sau khi học sinh trả lời) <b>*</b>', `<textarea name="x" rows="2">${E(d.x)}</textarea>`, true)}</div>
        <div class="modal-actions"><button type="button" class="secondary-button" data-act="t:q-back">← danh sách</button><button class="primary-button" type="submit">lưu câu hỏi →</button></div></form>`);
  }
  function readDraft(f) { const d = M.draft; ['p', 'x', 'opts', 'correct', 'ans', 'ins', 'tokens', 'alt', 'pairs'].forEach(n => { if (f.elements[n]) d[n] = f.elements[n].value; }); d.type = f.elements.type.value; }
  function saveQuestion(f) {
    readDraft(f); const d = M.draft, t = d.type, fail = m => { ZL.toast(m); return null; };
    const L = x => lines(x), q = { t, x: d.x.trim() };
    if (!q.x) return fail('hãy nhập phần giải thích cho đáp án.');
    if (t === 'mc') { q.p = d.p.trim(); q.o = L(d.opts); q.a = (+d.correct) - 1; if (!q.p || q.o.length < 2 || new Set(q.o).size !== q.o.length) return fail('cần câu hỏi và ít nhất 2 lựa chọn khác nhau.'); if (!(q.a >= 0 && q.a < q.o.length)) return fail('số thứ tự đáp án đúng không hợp lệ.'); }
    else if (t === 'fill') { q.p = d.p.trim(); q.a = L(d.ans); if (!/___/.test(q.p) || (q.p.match(/___/g) || []).length !== 1 || !q.a.length) return fail('câu cần đúng 1 chỗ trống ___ và ít nhất 1 đáp án.'); }
    else if (t === 'comp') { q.p = d.p.trim(); q.a = L(d.ans).map(s => s.split('|').map(x => x.trim()).filter(Boolean)); const n = (q.p.match(/___/g) || []).length; if (n < 2 || n !== q.a.length || q.a.some(a => !a.length)) return fail(`câu có ${n} chỗ trống nhưng có ${q.a.length} dòng đáp án (cần bằng nhau và ≥ 2).`); }
    else if (t === 'tr') { q.p = d.p.trim(); q.ins = d.ins.trim(); q.a = L(d.ans); if (!q.p || !q.ins || !q.a.length) return fail('cần câu gốc, yêu cầu và ít nhất 1 đáp án.'); }
    else if (t === 'ord') { q.w = d.tokens.split('/').map(x => x.trim()).filter(Boolean); q.alt = L(d.alt); if (q.w.length < 3) return fail('cần ít nhất 3 từ / cụm từ, ngăn bởi dấu /.'); }
    else if (t === 'err') { q.p = d.p.trim(); q.a = L(d.ans); if (!q.p || !q.a.length) return fail('cần câu sai và ít nhất 1 câu đã sửa.'); }
    else { q.pairs = L(d.pairs).map(s => s.split('|').map(x => x.trim())).filter(p => p.length === 2 && p[0] && p[1]); if (q.pairs.length < 3 || new Set(q.pairs.map(p => p[1])).size !== q.pairs.length) return fail('cần ít nhất 3 cặp, và vế phải không được trùng nhau.'); }
    const local = G.getLocal(); local.lessons = local.lessons || {}; const l = G.lessonOf(d.lid), c = strip(l);
    if (d.idx >= 0) c.q[d.idx] = q; else c.q.push(q);
    local.lessons[c.id] = c; G.saveLocal(local); M.draft = null; G.rebuild(); ZL.toast('đã lưu câu hỏi.'); questionList(c.id);
  }

  /* ===================== shared plumbing ===================== */
  function importFile(handler) {
    const input = document.getElementById('learnImportInput');
    input.onchange = async e => { const file = e.target.files[0]; input.value = ''; if (!file) return; try { await handler(await ZL.readFile(file)); } catch (err) { console.error(err); ZL.toast('file không hợp lệ hoặc không đúng định dạng Zoomee.'); } };
    input.click();
  }
  V.manager = vman; G.manager = gman;
  const mm = document.getElementById('learnModalBody');
  mm.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || !el.dataset.act.startsWith('t:')) return; const a = el.dataset.act.slice(2); if (a === 'close') return closeM(); (a.startsWith('q-') || a.startsWith('g-') ? gman : vman).act(a, el); });
  mm.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, k = f.dataset.form;
    if (k === 'vtopic') saveTopic(f); else if (k === 'vword') saveWord(f); else if (k === 'glesson') saveLesson(f); else if (k === 'gquestion') saveQuestion(f);
  });
  mm.addEventListener('change', e => { if (e.target.dataset.qtype) { readDraft(e.target.form); questionForm(M.draft.lid, M.draft.idx); } });
  ['vocabRoot', 'grammarRoot'].forEach(id => document.getElementById(id).addEventListener('change', e => { if (e.target.dataset.t === 'vtopic') { M.vTopic = e.target.value; V.render(); } }));
  document.getElementById('learnModal').addEventListener('click', e => { if (e.target.id === 'learnModal') M.draft = null; });

  /* ---------- glue with the existing app ---------- */
  window.ZoomeeLearning = { open: page => (page === 'vocab' ? V : G).open() };
  V.init(); G.init();
})();
