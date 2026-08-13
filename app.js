/* ==========================================================================
   DIGITAL NOTICE BOARD - APPLICATION LOGIC (app.js)
   Backend-Connected Version — API calls to Node.js/Express/SQLite server
   ========================================================================== */

// --- API Configuration ---
const API_BASE = 'http://localhost:3001/api';

// --- State Management ---
class NoticeBoardState {
  constructor() {
    this.notices = [];
    this.currentRole = 'student';
    this.selectedCategory = 'All';
    this.selectedDepartment = 'All';
    this.selectedYear = 'All';
    this.searchQuery = '';
    this.onlyBookmarks = false;
    this.bookmarks = this.loadBookmarks();
    this.activeModalNoticeId = null;
    this.theme = localStorage.getItem('dnb_theme') || 'light';
    this.adminPasskey = null;
    this.isLoading = false;
  }

  loadBookmarks() {
    const saved = localStorage.getItem('dnb_bookmarks');
    return saved ? JSON.parse(saved) : [];
  }

  saveBookmarks() {
    localStorage.setItem('dnb_bookmarks', JSON.stringify(this.bookmarks));
  }

  toggleBookmark(noticeId) {
    if (this.bookmarks.includes(noticeId)) {
      this.bookmarks = this.bookmarks.filter(id => id !== noticeId);
    } else {
      this.bookmarks.push(noticeId);
    }
    this.saveBookmarks();
  }
}

const appState = new NoticeBoardState();

// --- API Helper Functions ---
async function apiFetch(endpoint, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };

  if (appState.adminPasskey) {
    headers['x-admin-passkey'] = appState.adminPasskey;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

async function fetchNotices() {
  const params = new URLSearchParams();
  if (appState.selectedCategory !== 'All') params.append('category', appState.selectedCategory);
  if (appState.selectedDepartment !== 'All') params.append('department', appState.selectedDepartment);
  if (appState.selectedYear !== 'All') params.append('year', appState.selectedYear);
  if (appState.searchQuery) params.append('search', appState.searchQuery);

  const query = params.toString() ? '?' + params.toString() : '';
  const data = await apiFetch(`/notices${query}`);
  return data.notices || [];
}

// --- DOM Elements ---
const el = {
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  roleStudentBtn: document.getElementById('roleStudentBtn'),
  roleAdminBtn: document.getElementById('roleAdminBtn'),
  adminPanelBar: document.getElementById('adminPanelBar'),
  createNoticeBtn: document.getElementById('createNoticeBtn'),
  statsContainer: document.getElementById('statsContainer'),

  tickerWrap: document.getElementById('tickerWrap'),
  tickerContent: document.getElementById('tickerContent'),

  searchInput: document.getElementById('searchInput'),
  departmentSelect: document.getElementById('departmentSelect'),
  yearSelect: document.getElementById('yearSelect'),
  categoryTabs: document.getElementById('categoryTabs'),
  bookmarkFilterBtn: document.getElementById('bookmarkFilterBtn'),

  noticeFeed: document.getElementById('noticeFeed'),
  noticeCountText: document.getElementById('noticeCountText'),

  formModalOverlay: document.getElementById('formModalOverlay'),
  noticeForm: document.getElementById('noticeForm'),
  formModalTitle: document.getElementById('formModalTitle'),
  closeFormModalBtn: document.getElementById('closeFormModalBtn'),
  cancelFormBtn: document.getElementById('cancelFormBtn'),

  viewModalOverlay: document.getElementById('viewModalOverlay'),
  closeViewModalBtn: document.getElementById('closeViewModalBtn'),
  viewModalContent: document.getElementById('viewModalContent'),
  printNoticeBtn: document.getElementById('printNoticeBtn'),
  shareNoticeBtn: document.getElementById('shareNoticeBtn'),

  authModalOverlay: document.getElementById('authModalOverlay'),
  authForm: document.getElementById('authForm'),
  passkeyInput: document.getElementById('passkeyInput'),
  closeAuthModalBtn: document.getElementById('closeAuthModalBtn'),
  authErrorMsg: document.getElementById('authErrorMsg')
};

// --- App Initialization ---
async function initApp() {
  document.documentElement.setAttribute('data-theme', appState.theme);
  updateThemeIcon();
  setupEventListeners();

  showFeedLoader();
  try {
    await renderAll();
  } catch (err) {
    showApiError();
  }
}

function showFeedLoader() {
  el.noticeFeed.innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-secondary);">
      <div style="font-size:2rem;margin-bottom:12px;animation:spin 1s linear infinite;display:inline-block;">⟳</div>
      <p>Connecting to server...</p>
    </div>
  `;
}

function showApiError() {
  el.noticeFeed.innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-secondary);background:var(--bg-surface);border-radius:var(--radius-lg);border:1px solid var(--border-color);">
      <div style="font-size:2.5rem;margin-bottom:12px;">⚠️</div>
      <h3 style="margin-bottom:8px;color:var(--priority-urgent-text);">Cannot Connect to Backend Server</h3>
      <p>Please start the server by running <strong>server/start.bat</strong> and then refresh this page.</p>
      <button onclick="location.reload()" style="margin-top:16px;padding:10px 20px;background:var(--accent-primary);color:#fff;border:none;border-radius:var(--radius-md);cursor:pointer;font-weight:600;">
        Retry Connection
      </button>
    </div>
  `;
  el.noticeCountText.textContent = 'Server offline';
}

function updateThemeIcon() {
  const icon = el.themeToggleBtn.querySelector('i');
  icon.className = appState.theme === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
}

function setupEventListeners() {
  el.themeToggleBtn.addEventListener('click', () => {
    appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('dnb_theme', appState.theme);
    document.documentElement.setAttribute('data-theme', appState.theme);
    updateThemeIcon();
  });

  el.roleStudentBtn.addEventListener('click', () => setRole('student'));
  el.roleAdminBtn.addEventListener('click', () => {
    if (appState.currentRole === 'admin') return;
    openAuthModal();
  });

  el.searchInput.addEventListener('input', (e) => {
    appState.searchQuery = e.target.value.toLowerCase().trim();
    renderNoticeFeed();
  });

  el.departmentSelect.addEventListener('change', (e) => {
    appState.selectedDepartment = e.target.value;
    renderNoticeFeed();
  });

  el.yearSelect.addEventListener('change', (e) => {
    appState.selectedYear = e.target.value;
    renderNoticeFeed();
  });

  el.bookmarkFilterBtn.addEventListener('click', () => {
    appState.onlyBookmarks = !appState.onlyBookmarks;
    el.bookmarkFilterBtn.classList.toggle('active', appState.onlyBookmarks);
    renderNoticeFeed();
  });

  el.categoryTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    el.categoryTabs.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    appState.selectedCategory = tab.dataset.cat;
    renderNoticeFeed();
  });

  el.closeFormModalBtn.addEventListener('click', closeFormModal);
  el.cancelFormBtn.addEventListener('click', closeFormModal);
  el.closeViewModalBtn.addEventListener('click', closeViewModal);
  el.closeAuthModalBtn.addEventListener('click', closeAuthModal);

  el.createNoticeBtn.addEventListener('click', () => openFormModal());

  el.noticeForm.addEventListener('submit', handleNoticeFormSubmit);
  el.authForm.addEventListener('submit', handleAuthFormSubmit);

  el.printNoticeBtn.addEventListener('click', () => window.print());
  el.shareNoticeBtn.addEventListener('click', handleShareNotice);
}

function setRole(role) {
  appState.currentRole = role;
  if (role === 'student') {
    el.roleStudentBtn.classList.add('active');
    el.roleAdminBtn.classList.remove('active');
    el.adminPanelBar.style.display = 'none';
    el.statsContainer.innerHTML = '';
  } else {
    el.roleAdminBtn.classList.add('active');
    el.roleStudentBtn.classList.remove('active');
    el.adminPanelBar.style.display = 'flex';
  }
  renderAll();
}

// --- Render All ---
async function renderAll() {
  try {
    const notices = await fetchNotices();

    // Apply bookmark filter locally
    appState.notices = appState.onlyBookmarks
      ? notices.filter(n => appState.bookmarks.includes(n.id))
      : notices;

    renderTicker(notices);
    renderStats(notices);
    renderNoticeFeed();
  } catch (err) {
    showApiError();
  }
}

// --- Ticker ---
function renderTicker(notices) {
  const urgent = notices.filter(n => n.priority === 'Urgent' || n.pinned);
  if (urgent.length === 0) { el.tickerWrap.style.display = 'none'; return; }
  el.tickerWrap.style.display = 'flex';
  el.tickerContent.textContent = `${urgent[0].title} — Published by ${urgent[0].author}`;
  el.tickerContent.onclick = () => openViewModal(urgent[0].id);
}

// --- Stats (Admin only) ---
function renderStats(notices) {
  if (appState.currentRole !== 'admin') return;
  const total = notices.length;
  const urgent = notices.filter(n => n.priority === 'Urgent').length;
  const pinned = notices.filter(n => n.pinned).length;
  const totalViews = notices.reduce((s, n) => s + (n.views || 0), 0);

  el.statsContainer.innerHTML = `
    <div class="stat-card">
      <div class="stat-icon"><i class="ri-article-line"></i></div>
      <div><div class="stat-val">${total}</div><div class="stat-lbl">Total Notices</div></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon" style="background:var(--priority-urgent-bg);color:var(--priority-urgent-text);"><i class="ri-alarm-warning-line"></i></div>
      <div><div class="stat-val">${urgent}</div><div class="stat-lbl">Urgent Alerts</div></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon"><i class="ri-pushpin-line"></i></div>
      <div><div class="stat-val">${pinned}</div><div class="stat-lbl">Pinned Notices</div></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon"><i class="ri-eye-line"></i></div>
      <div><div class="stat-val">${totalViews}</div><div class="stat-lbl">Total Views</div></div>
    </div>
  `;
}

// --- Notice Feed ---
function renderNoticeFeed() {
  const notices = appState.notices;
  el.noticeCountText.textContent = `${notices.length} notices`;

  if (notices.length === 0) {
    el.noticeFeed.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;text-align:center;padding:60px 20px;background:var(--bg-surface);border:1px solid var(--border-color);border-radius:var(--radius-lg);">
        <i class="ri-inbox-archive-line" style="font-size:3rem;color:var(--text-muted);display:block;margin-bottom:12px;"></i>
        <h3>No Announcements Found</h3>
        <p style="color:var(--text-secondary);margin-top:4px;">Try adjusting your search or filters.</p>
      </div>
    `;
    return;
  }

  el.noticeFeed.innerHTML = notices.map((notice, index) => {
    const isBookmarked = appState.bookmarks.includes(notice.id);
    const dateFormatted = new Date(notice.datePublished).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const badgePriorityClass = notice.priority === 'Urgent' ? 'badge-urgent' : notice.priority === 'Important' ? 'badge-important' : 'badge-normal';
    const animDelay = Math.min(index * 0.05, 0.4);

    return `
      <div class="notice-card ${notice.pinned ? 'pinned' : ''} ${notice.priority === 'Urgent' ? 'urgent' : ''}" data-id="${notice.id}" style="animation-delay:${animDelay}s;">
        ${notice.pinned ? '<div class="pin-indicator" title="Pinned"><i class="ri-pushpin-fill"></i></div>' : ''}
        <div class="card-top">
          <div class="meta-badges">
            <span class="badge ${badgePriorityClass}">${notice.priority}</span>
            <span class="badge badge-category" data-cat="${notice.category}">${notice.category}</span>
            <span style="font-size:0.75rem;color:var(--text-muted);">${notice.department}</span>
          </div>
          <h3 class="notice-title" onclick="openViewModal('${notice.id}')" style="cursor:pointer;">${escapeHtml(notice.title)}</h3>
          <p class="notice-snippet" onclick="openViewModal('${notice.id}')" style="cursor:pointer;">${escapeHtml(notice.content)}</p>
        </div>
        <div class="card-footer">
          <div class="notice-date"><i class="ri-calendar-line"></i><span>${dateFormatted}</span></div>
          <div class="card-actions">
            ${appState.currentRole === 'admin' ? `
              <button class="action-icon-btn" onclick="togglePinNotice('${notice.id}')" title="${notice.pinned ? 'Unpin' : 'Pin'}">
                <i class="${notice.pinned ? 'ri-pushpin-fill' : 'ri-pushpin-line'}"></i>
              </button>
              <button class="action-icon-btn" onclick="openFormModal('${notice.id}')" title="Edit"><i class="ri-edit-line"></i></button>
              <button class="action-icon-btn" onclick="deleteNoticeConfirm('${notice.id}')" title="Delete" style="color:#dc2626;"><i class="ri-delete-bin-line"></i></button>
            ` : ''}
            <button class="action-icon-btn ${isBookmarked ? 'bookmarked' : ''}" onclick="toggleBookmarkNotice('${notice.id}')" title="Bookmark">
              <i class="${isBookmarked ? 'ri-bookmark-fill' : 'ri-bookmark-line'}"></i>
            </button>
            <button class="action-icon-btn" onclick="openViewModal('${notice.id}')" title="Read More"><i class="ri-arrow-right-line"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// --- View Modal ---
async function openViewModal(id) {
  const notice = appState.notices.find(n => n.id === id);
  if (!notice) return;

  appState.activeModalNoticeId = id;

  // Increment view count on server
  try { await apiFetch(`/notices/${id}/view`, { method: 'PATCH' }); } catch (e) {}

  const dateStr = new Date(notice.datePublished).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const priorityBadge = notice.priority === 'Urgent' ? 'badge-urgent' : notice.priority === 'Important' ? 'badge-important' : 'badge-normal';

  el.viewModalContent.innerHTML = `
    <div class="meta-badges" style="margin-bottom:12px;">
      <span class="badge ${priorityBadge}">${notice.priority}</span>
      <span class="badge badge-category" data-cat="${notice.category}">${notice.category}</span>
      <span class="badge" style="background:var(--bg-muted);color:var(--text-secondary);">Dept: ${notice.department}</span>
      <span class="badge" style="background:var(--bg-muted);color:var(--text-secondary);">Year: ${notice.targetYear}</span>
    </div>
    <h2 style="font-size:1.35rem;line-height:1.3;margin-bottom:12px;">${escapeHtml(notice.title)}</h2>
    <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:0.85rem;color:var(--text-secondary);border-bottom:1px solid var(--border-color);padding-bottom:14px;margin-bottom:16px;">
      <span><i class="ri-user-3-line"></i> ${escapeHtml(notice.author)}</span>
      <span><i class="ri-calendar-line"></i> ${dateStr}</span>
      <span><i class="ri-eye-line"></i> ${(notice.views || 0) + 1} views</span>
      ${notice.expiryDate ? `<span><i class="ri-timer-line"></i> Valid till: ${notice.expiryDate}</span>` : ''}
    </div>
    <div style="font-size:0.975rem;line-height:1.7;white-space:pre-wrap;">${escapeHtml(notice.content)}</div>
    ${notice.attachmentName ? `
      <div style="background:var(--bg-primary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <i class="ri-file-text-line" style="font-size:1.5rem;color:var(--accent-primary);"></i>
          <div>
            <div style="font-weight:600;font-size:0.9rem;">${escapeHtml(notice.attachmentName)}</div>
            <div style="font-size:0.75rem;color:var(--text-muted);">Official PDF Document</div>
          </div>
        </div>
        <button class="btn-secondary" style="font-size:0.8rem;" onclick="alert('Downloading: ${notice.attachmentName}')">
          <i class="ri-download-line"></i> Download
        </button>
      </div>
    ` : ''}
  `;

  el.viewModalOverlay.classList.add('active');
}

function closeViewModal() {
  el.viewModalOverlay.classList.remove('active');
  appState.activeModalNoticeId = null;
}

function handleShareNotice() {
  if (!appState.activeModalNoticeId) return;
  const notice = appState.notices.find(n => n.id === appState.activeModalNoticeId);
  if (!notice) return;
  const text = `[College Notice] ${notice.title}\nPublished by: ${notice.author}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
    alert('Notice details copied to clipboard!');
  }
}

// --- Form Modal (Create / Edit) ---
function openFormModal(editId = null) {
  el.noticeForm.reset();
  document.getElementById('noticeIdInput').value = '';

  if (editId) {
    const notice = appState.notices.find(n => n.id === editId);
    if (notice) {
      el.formModalTitle.textContent = 'Edit Announcement';
      document.getElementById('noticeIdInput').value = notice.id;
      document.getElementById('formTitle').value = notice.title;
      document.getElementById('formContent').value = notice.content;
      document.getElementById('formCategory').value = notice.category;
      document.getElementById('formDepartment').value = notice.department;
      document.getElementById('formTargetYear').value = notice.targetYear;
      document.getElementById('formPriority').value = notice.priority;
      document.getElementById('formAuthor').value = notice.author;
      document.getElementById('formExpiry').value = notice.expiryDate || '';
      document.getElementById('formAttachmentName').value = notice.attachmentName || '';
      document.getElementById('formPinned').checked = !!notice.pinned;
    }
  } else {
    el.formModalTitle.textContent = 'Publish New Announcement';
    document.getElementById('formAuthor').value = 'Office of Academic Affairs';
  }

  el.formModalOverlay.classList.add('active');
}

function closeFormModal() {
  el.formModalOverlay.classList.remove('active');
}

async function handleNoticeFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('noticeIdInput').value;
  const formData = {
    title: document.getElementById('formTitle').value.trim(),
    content: document.getElementById('formContent').value.trim(),
    category: document.getElementById('formCategory').value,
    department: document.getElementById('formDepartment').value,
    targetYear: document.getElementById('formTargetYear').value,
    priority: document.getElementById('formPriority').value,
    author: document.getElementById('formAuthor').value.trim() || 'College Administration',
    expiryDate: document.getElementById('formExpiry').value,
    attachmentName: document.getElementById('formAttachmentName').value.trim(),
    pinned: document.getElementById('formPinned').checked
  };

  if (!formData.title || !formData.content) {
    alert('Please fill in the Notice Title and Description.');
    return;
  }

  try {
    if (id) {
      await apiFetch(`/notices/${id}`, { method: 'PUT', body: JSON.stringify(formData) });
    } else {
      await apiFetch('/notices', { method: 'POST', body: JSON.stringify(formData) });
    }
    closeFormModal();
    await renderAll();
  } catch (err) {
    alert('Error saving notice: ' + err.message);
  }
}

// --- Admin Actions ---
async function togglePinNotice(id) {
  try {
    await apiFetch(`/notices/${id}/pin`, { method: 'PATCH' });
    await renderAll();
  } catch (err) { alert('Error toggling pin: ' + err.message); }
}

function toggleBookmarkNotice(id) {
  appState.toggleBookmark(id);
  renderNoticeFeed();
}

async function deleteNoticeConfirm(id) {
  if (!confirm('Are you sure you want to delete this announcement?')) return;
  try {
    await apiFetch(`/notices/${id}`, { method: 'DELETE' });
    await renderAll();
  } catch (err) { alert('Error deleting notice: ' + err.message); }
}

// --- Auth Modal ---
function openAuthModal() {
  el.passkeyInput.value = '';
  el.authErrorMsg.style.display = 'none';
  el.authModalOverlay.classList.add('active');
}

function closeAuthModal() {
  el.authModalOverlay.classList.remove('active');
}

async function handleAuthFormSubmit(e) {
  e.preventDefault();
  const passkey = el.passkeyInput.value.trim();

  try {
    await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ passkey })
    });
    // Auth successful — store passkey for subsequent admin API requests
    appState.adminPasskey = passkey;
    closeAuthModal();
    setRole('admin');
  } catch (err) {
    el.authErrorMsg.style.display = 'block';
  }
}

// --- Utility ---
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', initApp);
