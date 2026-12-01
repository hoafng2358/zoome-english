/* Zoomee — shared helpers for the Vocabulary & Grammar systems.
   Plain script (no modules) so it works on GitHub Pages and from file://. */
const ZL = (() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const load = (key, fallback) => {
    try { const raw = localStorage.getItem(key); if (!raw) return fallback; const v = JSON.parse(raw); return v && typeof v === 'object' ? v : fallback; }
    catch (e) { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { toast('không thể lưu dữ liệu — bộ nhớ trình duyệt có thể đã đầy.'); return false; }
  };
  const toast = msg => { if (typeof showToast === 'function') showToast(msg); };
  const isTeacher = () => typeof teacherMode !== 'undefined' && teacherMode === true;
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uid = p => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const when = t => new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(t));
  const DAY = 86400000;

  /* Answer normalisation: lower-case, unify apostrophes, expand common contractions,
     remove end punctuation and extra spaces, so "Don't" and "do not" are both accepted. */
  const norm = s => {
    let t = String(s ?? '').toLowerCase().replace(/[’‘`´]/g, "'").trim();
    t = t.replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/\bshan't\b/g, 'shall not')
      .replace(/n't\b/g, ' not').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have');
    return t.replace(/[.!?,;:]+(\s|$)/g, '$1').replace(/\s+/g, ' ').trim();
  };
  const matches = (input, accepted) => { const n = norm(input); return !!n && accepted.some(a => norm(a) === n); };
  const lev = (a, b) => {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[n];
  };

  /* Pronunciation: browser speechSynthesis only (no external service). */
  const canSpeak = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const speak = text => {
    if (!canSpeak()) return toast('trình duyệt này không hỗ trợ phát âm.');
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .85;
      const v = speechSynthesis.getVoices().find(x => /^en[-_]GB/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^en/i.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { toast('không thể phát âm lúc này.'); }
  };

  /* Content layers: built-in (bundled in code) → shared (data/shared-*.json in repo) → local (this browser). */
  const emptyLayer = () => ({ items: {}, deleted: [] });
  const download = (name, obj) => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const fetchJson = async path => { try { const r = await fetch(new URL(path, document.baseURI), { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const readFile = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { try { res(JSON.parse(r.result)); } catch (e) { rej(e); } }; r.onerror = () => rej(r.error); r.readAsText(file); });
  const openModal = id => { const m = document.getElementById(id); if (!m) return; m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; };
  const closeModal = id => { const m = document.getElementById(id); if (!m) return; m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); if (!document.querySelector('.modal-backdrop.open')) document.body.style.overflow = ''; };
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  const bar = p => `<div class="progress-track zl-bar"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
  const empty = (title, text, btn = '') => `<div class="empty-state"><div class="empty-big">✦</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${btn}</div>`;
  return { esc, load, save, toast, isTeacher, shuffle, uid, slug, pct, when, DAY, norm, matches, lev, speak, canSpeak, emptyLayer, download, fetchJson, readFile, openModal, closeModal, lines, bar, empty };
})();
