const SKILLS = {
  listening: { name: 'Listening', title: 'Listening', desc: 'train your ears, catch every word.', eyebrow: 'SKILL 01', symbol: '♫', ext: 'AUDIO · VIDEO · PDF', color: 'listening' },
  speaking: { name: 'Speaking', title: 'Speaking', desc: 'find your voice, speak with confidence.', eyebrow: 'SKILL 02', symbol: '◉', ext: 'AUDIO · VIDEO · PDF', color: 'speaking' },
  reading: { name: 'Reading', title: 'Reading', desc: 'read smart, discover more.', eyebrow: 'SKILL 03', symbol: '▤', ext: 'PDF · DOCX · TEXT', color: 'reading' },
  writing: { name: 'Writing', title: 'Writing', desc: 'turn your thoughts into words.', eyebrow: 'SKILL 04', symbol: '✎', ext: 'PDF · DOCX · IMAGE', color: 'writing' }
};
const DB_NAME = 'zoomee-library';
const DB_VERSION = 1;
let db;
let publicMaterials = [];
let currentPage = 'home';
let activeSkill = 'listening';
let currentPreviewId = null;
let currentObjectUrl = null;
let teacherMode = false;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('materials')) {
        const store = database.createObjectStore('materials', { keyPath: 'id' });
        store.createIndex('skill', 'skill', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function storeRequest(mode, callback) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('materials', mode);
    const store = tx.objectStore('materials');
    const request = callback(store);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.onabort = () => reject(tx.error || new Error('Database transaction aborted'));
  });
}
const getAllMaterials = () => storeRequest('readonly', store => store.getAll());
const getAllLibraryItems = async () => [...await getAllMaterials(), ...publicMaterials];
const getMaterial = id => storeRequest('readonly', store => store.get(id));
const saveMaterial = material => storeRequest('readwrite', store => store.put(material));
const deleteMaterial = id => storeRequest('readwrite', store => store.delete(id));

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function formatDate(dateValue) {
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(dateValue));
}
function fileKind(fileName, type = '') {
  const ext = fileName.split('.').pop().toLowerCase();
  if (['mp3','wav','m4a','ogg'].includes(ext) || type.startsWith('audio/')) return { label: 'AUDIO', ext, type: 'audio' };
  if (['mp4','webm'].includes(ext) || type.startsWith('video/')) return { label: 'VIDEO', ext, type: 'video' };
  if (['png','jpg','jpeg','webp','gif'].includes(ext) || type.startsWith('image/')) return { label: 'IMAGE', ext, type: 'image' };
  if (ext === 'pdf' || type === 'application/pdf') return { label: 'PDF', ext, type: 'pdf' };
  if (ext === 'txt' || type.startsWith('text/')) return { label: 'TXT', ext, type: 'text' };
  if (['doc','docx'].includes(ext)) return { label: 'DOC', ext, type: 'document' };
  if (['ppt','pptx'].includes(ext)) return { label: 'PPT', ext, type: 'document' };
  return { label: ext.slice(0, 4).toUpperCase() || 'FILE', ext, type: 'document' };
}
function iconClass(skill) { return `file-icon ${skill}`; }
function safeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}
function openPage(page, skill = null) {
  if (page === 'vocab' || page === 'grammar') {
    // Vocabulary & Grammar learning systems (see vocab.js / grammar.js)
    currentPage = page;
    $$('.page').forEach(el => el.classList.remove('active'));
    $$('.nav-item').forEach(el => el.classList.remove('active'));
    $(`#page-${page}`).classList.add('active');
    $(`.nav-item[data-page="${page}"]`).classList.add('active');
    $('#breadcrumbCurrent').textContent = page;
    $('#sidebar').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.ZoomeeLearning) window.ZoomeeLearning.open(page);
    return;
  }
  currentPage = page;
  $$('.page').forEach(el => el.classList.remove('active'));
  $$('.nav-item').forEach(el => el.classList.remove('active'));
  if (page === 'home') {
    $('#page-home').classList.add('active');
    $('.nav-item[data-page="home"]').classList.add('active');
    $('#breadcrumbCurrent').textContent = 'tổng quan';
  } else {
    activeSkill = skill || page;
    const skillData = SKILLS[activeSkill];
    $('#page-skill').classList.add('active');
    const nav = $(`.nav-item[data-page="${activeSkill}"]`);
    if (nav) nav.classList.add('active');
    $('#breadcrumbCurrent').textContent = skillData.name;
    $('#skillTitle').textContent = skillData.title;
    $('#skillDescription').textContent = skillData.desc;
    $('#skillEyebrow').textContent = skillData.eyebrow;
    $('#skillHeroIcon').textContent = skillData.symbol;
    $('#skillHero').className = `skill-page-hero ${activeSkill}`;
    $('#fileSkill').value = activeSkill;
    renderMaterials();
  }
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  if (!$$('.modal-backdrop.open').length) document.body.style.overflow = '';
  if (id === 'previewModal' && currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
}
function setTeacherMode(enabled) {
  teacherMode = enabled;
  $('#teacherToggle').setAttribute('aria-pressed', String(enabled));
  $('#teacherToggleText').textContent = enabled ? 'đang ở chế độ giáo viên' : 'chế độ giáo viên';
  $('#teacherNotice').classList.toggle('show', enabled && currentPage !== 'home');
  $$('.add-material-btn').forEach(button => button.style.display = enabled ? '' : 'none');
  renderMaterials();
  document.dispatchEvent(new CustomEvent('zoomee:teacher', { detail: { enabled } }));
}
function materialCard(material) {
  const kind = fileKind(material.fileName, material.fileType);
  const description = material.description || 'chưa có mô tả cho tài liệu này.';
  const actions = teacherMode && !material.sourceUrl
    ? `<button class="small-action" data-preview="${material.id}">mở</button><button class="small-action danger" data-delete="${material.id}">xóa</button>`
    : `<button class="small-action" data-preview="${material.id}">mở tài liệu ↗</button>`;
  return `<article class="material-card">
    <div class="material-card-top"><span class="${iconClass(material.skill)}">${safeText(kind.label)}</span><span class="material-level">${safeText(material.level)}</span></div>
    <h3>${safeText(material.title)}</h3><p>${safeText(description)}</p>
    <div class="material-card-bottom"><span>${safeText(kind.ext.toUpperCase())} · ${formatDate(material.createdAt)}</span><div class="material-card-actions">${actions}</div></div>
  </article>`;
}
async function renderMaterials() {
  const all = await getAllMaterials();
  const libraryItems = [...all, ...publicMaterials];
  const skillItems = libraryItems.filter(item => item.skill === activeSkill).sort((a,b) => b.createdAt - a.createdAt);
  const search = ($('#materialSearch')?.value || '').trim().toLowerCase();
  const level = $('#levelFilter')?.value || 'all';
  const filtered = skillItems.filter(item => {
    const matchesSearch = !search || `${item.title} ${item.description} ${item.fileName}`.toLowerCase().includes(search);
    const matchesLevel = level === 'all' || item.level === level || item.level === 'A2-B1';
    return matchesSearch && matchesLevel;
  });
  $('#skillMaterialCount').textContent = `${skillItems.length} tài liệu`;
  const grid = $('#materialGrid');
  if (!filtered.length) {
    const text = skillItems.length ? 'không tìm thấy tài liệu phù hợp' : 'thư viện đang chờ tài liệu đầu tiên';
    const description = skillItems.length ? 'thử thay đổi từ khóa hoặc bộ lọc level nhé.' : (teacherMode ? 'thêm tài liệu để học sinh bắt đầu luyện tập kỹ năng này.' : 'giáo viên sẽ cập nhật tài liệu luyện tập tại đây.');
    grid.innerHTML = `<div class="empty-state"><div class="empty-big">✦</div><h3>${text}</h3><p>${description}</p>${teacherMode && !skillItems.length ? '<button class="primary-button" id="emptyAddBtn">＋ thêm tài liệu đầu tiên</button>' : ''}</div>`;
    $('#emptyAddBtn')?.addEventListener('click', showUploadModal);
  } else {
    grid.innerHTML = filtered.map(materialCard).join('');
  }
  grid.querySelectorAll('[data-preview]').forEach(button => button.addEventListener('click', () => previewMaterial(button.dataset.preview)));
  grid.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => removeMaterial(button.dataset.delete)));
  $('#teacherNotice').classList.toggle('show', teacherMode);
}
async function renderDashboard() {
  const materials = await getAllLibraryItems();
  const completed = JSON.parse(localStorage.getItem('zoomee-completed') || '[]');
  Object.keys(SKILLS).forEach(skill => {
    const count = materials.filter(m => m.skill === skill).length;
    $(`#count-${skill}`).textContent = count;
    $(`#home-count-${skill}`).textContent = count;
  });
  const completedCount = completed.filter(id => materials.some(m => m.id === id)).length;
  $('#completedTotal').textContent = completedCount;
  $('#materialTotal').textContent = materials.length;
  const percent = materials.length ? Math.round(completedCount / materials.length * 100) : 0;
  $('#progressPercent').textContent = `${percent}%`;
  $('#progressBar').style.width = `${percent}%`;
  const recent = materials.sort((a,b) => b.createdAt - a.createdAt).slice(0, 4);
  $('#recentMaterials').innerHTML = recent.length ? recent.map(item => {
    const kind = fileKind(item.fileName, item.fileType);
    return `<div class="recent-item"><span class="${iconClass(item.skill)}">${safeText(kind.label)}</span><div class="recent-item-main"><strong>${safeText(item.title)}</strong><span>${SKILLS[item.skill].name} · ${safeText(item.level)} · ${formatDate(item.createdAt)}</span></div><button class="recent-open" data-recent-preview="${item.id}" aria-label="Mở tài liệu">↗</button></div>`;
  }).join('') : '<div class="empty-inline"><span class="empty-icon">✦</span><div><strong>chưa có tài liệu nào</strong><p>tài liệu giáo viên thêm sẽ xuất hiện ở đây.</p></div></div>';
  $('#recentMaterials').querySelectorAll('[data-recent-preview]').forEach(button => button.addEventListener('click', () => previewMaterial(button.dataset.recentPreview)));
}
function showUploadModal() {
  if (!teacherMode) {
    showToast('hãy bật chế độ giáo viên để thêm tài liệu.');
    return;
  }
  $('#uploadForm').reset();
  $('#fileSkill').value = activeSkill;
  $('#selectedFileName').textContent = 'chưa chọn tệp';
  openModal('uploadModal');
}
async function handleUpload(event) {
  event.preventDefault();
  const file = $('#fileInput').files[0];
  if (!file) return showToast('hãy chọn một tệp tài liệu.');
  if (file.size > 30 * 1024 * 1024) return showToast('tệp lớn hơn 30 MB. hãy chọn tệp nhẹ hơn để tránh đầy bộ nhớ trình duyệt.');
  const title = $('#fileTitle').value.trim();
  if (!title) return showToast('hãy nhập tên tài liệu.');
  const material = {
    id: (crypto.randomUUID ? crypto.randomUUID() : `z-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    title,
    description: $('#fileDescription').value.trim(),
    skill: $('#fileSkill').value,
    level: $('#fileLevel').value,
    fileName: file.name,
    fileType: file.type || '',
    fileSize: file.size,
    blob: file,
    createdAt: Date.now()
  };
  try {
    $('#saveMaterialBtn').disabled = true;
    $('#saveMaterialBtn').textContent = 'đang lưu...';
    await saveMaterial(material);
    closeModal('uploadModal');
    activeSkill = material.skill;
    await renderDashboard();
    openPage('skill', material.skill);
    showToast('đã thêm tài liệu vào thư viện Zoomee!');
  } catch (error) {
    console.error(error);
    showToast('không thể lưu tệp. bộ nhớ trình duyệt có thể đã đầy.');
  } finally {
    $('#saveMaterialBtn').disabled = false;
    $('#saveMaterialBtn').innerHTML = 'lưu tài liệu <span>→</span>';
  }
}
async function previewMaterial(id) {
  const material = (await getMaterial(id)) || publicMaterials.find(item => item.id === id);
  if (!material) return showToast('không tìm thấy tài liệu.');
  currentPreviewId = id;
  const kind = fileKind(material.fileName, material.fileType);
  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
  currentObjectUrl = material.blob ? URL.createObjectURL(material.blob) : null;
  const previewUrl = currentObjectUrl || new URL(material.sourceUrl, document.baseURI).href;
  $('#previewSkillLabel').textContent = `${SKILLS[material.skill].name.toUpperCase()} · ${kind.label}`;
  $('#previewTitle').textContent = material.title;
  $('#previewDescription').textContent = material.description || 'không có mô tả.';
  $('#previewMeta').textContent = `${material.fileName} · ${formatBytes(material.fileSize)} · ${material.level}`;
  const content = $('#previewContent');
  if (kind.type === 'pdf') content.innerHTML = `<iframe title="xem trước ${safeText(material.title)}" src="${previewUrl}#toolbar=1&navpanes=0"></iframe>`;
  else if (kind.type === 'audio') content.innerHTML = `<audio controls preload="metadata" src="${previewUrl}">trình duyệt không hỗ trợ phát audio.</audio>`;
  else if (kind.type === 'video') content.innerHTML = `<video controls preload="metadata" src="${previewUrl}"></video>`;
  else if (kind.type === 'image') content.innerHTML = `<img src="${previewUrl}" alt="${safeText(material.title)}" />`;
  else if (kind.type === 'text') {
    const text = material.blob ? await material.blob.text() : await (await fetch(previewUrl)).text();
    content.innerHTML = `<pre class="preview-text"></pre>`;
    content.querySelector('pre').textContent = text;
  } else content.innerHTML = `<div class="preview-placeholder"><div style="font-size:32px;margin-bottom:8px">${kind.label === 'DOC' || kind.label === 'PPT' ? '▤' : '↧'}</div><strong>tệp này cần ứng dụng tương thích để mở.</strong><br/>hãy tải xuống để xem nội dung đầy đủ.</div>`;
  $('#downloadMaterial').onclick = () => downloadMaterial(material);
  const completed = JSON.parse(localStorage.getItem('zoomee-completed') || '[]');
  $('#completeMaterial').textContent = completed.includes(id) ? 'đã hoàn thành ✓' : 'đánh dấu hoàn thành ✓';
  $('#completeMaterial').disabled = completed.includes(id);
  openModal('previewModal');
}
function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B','KB','MB','GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 3);
  return `${(bytes / Math.pow(1024, index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}
function downloadMaterial(material) {
  const url = material.blob ? URL.createObjectURL(material.blob) : new URL(material.sourceUrl, document.baseURI).href;
  const link = document.createElement('a');
  link.href = url;
  link.download = material.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (material.blob) setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function removeMaterial(id) {
  const item = await getMaterial(id);
  if (!item) return;
  if (!confirm(`xóa tài liệu “${item.title}” khỏi thư viện trên trình duyệt này?`)) return;
  await deleteMaterial(id);
  const completed = JSON.parse(localStorage.getItem('zoomee-completed') || '[]').filter(x => x !== id);
  localStorage.setItem('zoomee-completed', JSON.stringify(completed));
  await renderMaterials();
  await renderDashboard();
  showToast('đã xóa tài liệu.');
}
async function markComplete() {
  if (!currentPreviewId) return;
  const completed = JSON.parse(localStorage.getItem('zoomee-completed') || '[]');
  if (!completed.includes(currentPreviewId)) completed.push(currentPreviewId);
  localStorage.setItem('zoomee-completed', JSON.stringify(completed));
  $('#completeMaterial').textContent = 'đã hoàn thành ✓';
  $('#completeMaterial').disabled = true;
  await renderDashboard();
  showToast('đã ghi nhận tiến độ học tập!');
}
async function exportLibrary() {
  const materials = await getAllMaterials();
  const rows = [];
  for (const item of materials) {
    rows.push({ ...item, blobData: await blobToDataURL(item.blob), blob: undefined });
  }
  const backup = { app: 'Zoomee', schemaVersion: 1, exportedAt: new Date().toISOString(), materials: rows, completed: JSON.parse(localStorage.getItem('zoomee-completed') || '[]') };
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  downloadMaterial({ blob, fileName: `zoomee-library-${new Date().toISOString().slice(0,10)}.json` });
  showToast('đã xuất bản sao thư viện.');
}
function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
function dataURLToBlob(dataURL) {
  const [header, data] = dataURL.split(',');
  const mime = (header.match(/data:(.*?);base64/) || [])[1] || 'application/octet-stream';
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
async function importLibrary(file) {
  try {
    const backup = JSON.parse(await file.text());
    if (backup.app !== 'Zoomee' || !Array.isArray(backup.materials)) throw new Error('invalid backup');
    let imported = 0;
    for (const item of backup.materials) {
      if (!item.blobData || !SKILLS[item.skill]) continue;
      const { blobData, ...meta } = item;
      const blob = dataURLToBlob(blobData);
      await saveMaterial({ ...meta, blob, fileSize: blob.size });
      imported++;
    }
    if (Array.isArray(backup.completed)) localStorage.setItem('zoomee-completed', JSON.stringify(backup.completed));
    await renderDashboard();
    if (currentPage !== 'home') await renderMaterials();
    showToast(`đã nhập ${imported} tài liệu vào Zoomee.`);
  } catch (error) {
    console.error(error);
    showToast('file sao lưu không hợp lệ hoặc bị lỗi.');
  }
}

async function loadPublicMaterials() {
  try {
    const response = await fetch(new URL('materials.json', document.baseURI), { cache: 'no-store' });
    if (!response.ok) return;
    const manifest = await response.json();
    if (!manifest || !Array.isArray(manifest.materials)) return;
    publicMaterials = manifest.materials.filter(item => item && item.id && item.title && SKILLS[item.skill] && item.fileUrl).map(item => ({
      ...item,
      sourceUrl: item.fileUrl,
      source: 'github',
      fileName: item.fileName || item.fileUrl.split('/').pop(),
      fileType: item.fileType || '',
      level: item.level || 'A2-B1',
      description: item.description || '',
      createdAt: typeof item.createdAt === 'number' ? item.createdAt : (Date.parse(item.createdAt || '') || Date.now()),
      fileSize: item.fileSize || 0
    }));
  } catch (error) {
    // The manifest is optional when testing locally or before the first publish.
    console.info('Zoomee: no published materials manifest found yet.');
  }
}

function bindEvents() {
  $$('.nav-item').forEach(button => button.addEventListener('click', () => openPage(button.dataset.page, button.dataset.page)));
  $$('[data-open-skill]').forEach(button => button.addEventListener('click', () => openPage('skill', button.dataset.openSkill)));
  $('#teacherToggle').addEventListener('click', () => setTeacherMode(!teacherMode));
  $('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#addMaterialBtn').addEventListener('click', showUploadModal);
  $('#uploadForm').addEventListener('submit', handleUpload);
  $('#fileInput').addEventListener('change', event => {
    const file = event.target.files[0];
    $('#selectedFileName').textContent = file ? `${file.name} · ${formatBytes(file.size)}` : 'chưa chọn tệp';
    if (file && !$('#fileTitle').value) $('#fileTitle').value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
  });
  const dropZone = $('#dropZone');
  ['dragenter','dragover'].forEach(type => dropZone.addEventListener(type, event => { event.preventDefault(); dropZone.classList.add('dragover'); }));
  ['dragleave','drop'].forEach(type => dropZone.addEventListener(type, event => { event.preventDefault(); dropZone.classList.remove('dragover'); }));
  dropZone.addEventListener('drop', event => {
    const file = event.dataTransfer.files[0];
    if (!file) return;
    const input = $('#fileInput');
    const transfer = new DataTransfer(); transfer.items.add(file); input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  $$('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(button.dataset.close)));
  $$('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(backdrop.id); }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') $$('.modal-backdrop.open').forEach(modal => closeModal(modal.id)); });
  $('#materialSearch').addEventListener('input', renderMaterials);
  $('#levelFilter').addEventListener('change', renderMaterials);
  $('#completeMaterial').addEventListener('click', markComplete);
  $('#viewAllMaterials').addEventListener('click', () => openPage('skill', 'listening'));
  $('#teacherExport').addEventListener('click', exportLibrary);
  $('#teacherImport').addEventListener('click', () => $('#importLibraryInput').click());
  $('#importLibraryInput').addEventListener('change', event => { if (event.target.files[0]) importLibrary(event.target.files[0]); event.target.value = ''; });
}

(async function init() {
  try {
    db = await openDatabase();
    bindEvents();
    await loadPublicMaterials();
    await renderDashboard();
    setTeacherMode(false);
  } catch (error) {
    console.error(error);
    document.body.innerHTML = '<div style="max-width:600px;margin:10vh auto;padding:24px;font:14px system-ui;color:#333"><h2>Zoomee không thể mở thư viện</h2><p>trình duyệt có thể đang chặn bộ nhớ cục bộ. hãy mở trang bằng phiên bản trình duyệt mới nhất và bật quyền lưu dữ liệu trang web.</p></div>';
  }
})();
