import { isConfigured, isSupabaseConfigured } from './config.js';
import { TRANSLATIONS } from './i18n.js';
import { initWebGLScene } from './webgl-scene.js';
import { initGoogleAuth, getSavedSession, saveSession, clearSession, decodeJwtPayload } from './auth.js';
import { api } from './api.js';
import { authService, demographicsService } from './supabase-client.js';
import { initAuthUI, openAuthModal, renderAuthStatus } from './modules/auth-ui.js';
import { renderLecturers } from './modules/lecturers-ui.js';
import { renderDemographics } from './modules/demographics-ui.js';
import { renderCreditCalculator, renderExamSchedule } from './modules/credit-exam-ui.js';
import { renderVault, refreshVaultLayout } from './modules/vault-ui.js';
import { renderChat } from './modules/chat-ui.js';
import { initShaqBot, syncShaqBotLanguage } from './modules/shaq-bot.js';

const ALLOWED_PAGES = [
  'home',
  'batches',
  'lecturers',
  'programs',
  'students',
  'epanduan',
  'exams',
  'notes',
  'chat',
  'magazines',
  'admin',
];

const PAGE_TITLE_KEYS = {
  home: 'navHome',
  batches: 'navBatches',
  lecturers: 'navLecturers',
  programs: 'navPrograms',
  students: 'navStudents',
  epanduan: 'navEpanduan',
  exams: 'navExams',
  notes: 'navNotes',
  chat: 'navChat',
  magazines: 'navMagazines',
  admin: 'navAdmin',
};

const state = {
  lang: 'en',
  theme: localStorage.getItem('nsi_theme_v1') || 'dark',
  activePage: 'home',
  idToken: '',
  user: null,
  selectedBatch: 'all',
  programsTab: 'active',
  studentSearch: '',
  epanduanBatch: 'all',
  epanduanSem: 'all',
  data: {
    programs: [],
    epanduan: [],
    notes: [],
    magazines: [],
    cohortSummary: [],
    students: [],
    adminUsers: [],
    storage: { usedBytes: 0, maxBytes: 50 * 1024 * 1024 * 1024 },
  },
};

let loadDataSeq = 0;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function t(key) {
  return TRANSLATIONS[state.lang]?.[key] || TRANSLATIONS.en[key] || key;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3200);
}

function syncUserRoleWithApi(user) {
  if (!isConfigured()) {
    if (user) {
      api.setDemoRole(user.role, user.status);
    } else {
      api.setDemoRole('student', 'student');
    }
  }
}

function syncDemographicsToCohortSummary(rows) {
  if (!Array.isArray(rows) || !rows.length || !Array.isArray(state.data.cohortSummary)) return;
  const totalsByBatch = new Map(
    rows.map((r) => [r.batch, (Number(r.male) || 0) + (Number(r.female) || 0)])
  );
  state.data.cohortSummary = state.data.cohortSummary.map((c) => {
    const total = totalsByBatch.get(c.batch);
    return typeof total === 'number' && total > 0 ? { ...c, count: total } : c;
  });
}

const ctx = {
  state,
  t,
  esc,
  showToast,
  navigateToPage: (...args) => navigateToPage(...args),
  openLoginModal: (role = 'student') => openAuthModal(role),
  onDataChanged: async (detail) => {
    if (detail && 'user' in detail) {
      syncUserRoleWithApi(state.user);
      await loadAllData();
      return;
    }
    if (detail?.demographics) {
      syncDemographicsToCohortSummary(detail.demographics);
      renderStats();
      renderBatches();
      renderStudents();
    }
  },
};

function updateBreadcrumb(pageId = state.activePage) {
  const bc = document.getElementById('topbar-page-breadcrumb');
  if (!bc) return;
  const rootEl = bc.querySelector('.breadcrumb-root');
  const curEl = bc.querySelector('.breadcrumb-current');
  if (rootEl) rootEl.textContent = t('breadcrumbPortal');
  if (curEl) {
    const titleKey = PAGE_TITLE_KEYS[pageId] || 'navHome';
    curEl.textContent = t(titleKey);
  }
}

function navigateToPage(pageId, { updateHash = true, animate = true } = {}) {
  let targetPage = String(pageId || '').replace(/^#/, '').trim().toLowerCase();
  if (!ALLOWED_PAGES.includes(targetPage)) {
    targetPage = 'home';
  }
  if (targetPage === 'admin' && state.user?.role !== 'admin') {
    showToast(t('adminAccessDenied'));
    targetPage = 'home';
  }

  state.activePage = targetPage;

  let targetSec = null;
  document.querySelectorAll('.spa-page').forEach((sec) => {
    const matches = sec.dataset.page === targetPage || sec.id === targetPage;
    sec.classList.toggle('active', matches);
    if (matches) targetSec = sec;
  });

  document.querySelectorAll('.sidebar-nav .nav-link').forEach((link) => {
    const linkPage =
      link.getAttribute('data-page-link') ||
      (link.getAttribute('href') || '').replace(/^#/, '');
    link.classList.toggle('active', linkPage === targetPage);
  });

  updateBreadcrumb(targetPage);

  if (updateHash) {
    history.replaceState(null, '', `#${targetPage}`);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  if (animate && targetSec && window.gsap) {
    window.gsap.fromTo(
      targetSec,
      { opacity: 0, y: 16, scale: 0.992 },
      { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'power3.out', clearProps: 'opacity,transform' }
    );
  }

  requestAnimationFrame(() => {
    if (targetPage === 'batches') {
      renderDemographics(ctx);
    }
    if (targetPage === 'notes') {
      refreshVaultLayout?.();
    }
  });
}

function updateThemeToggleLabel() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.textContent = state.theme === 'dark' ? t('themeLight') : t('themeDark');
}

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('nsi_theme_v1', state.theme);
  updateThemeToggleLabel();
  window.dispatchEvent(new CustomEvent('nsi-theme-change', { detail: { theme: state.theme } }));
  if (document.getElementById('batch-demographics-root')) {
    renderDemographics(ctx);
  }
  if (document.getElementById('vault-graph-canvas')) {
    renderVault(ctx);
  }
}

function applyLanguage(lang) {
  state.lang = lang === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  updateThemeToggleLabel();
  updateBreadcrumb(state.activePage);
  const searchInput = document.getElementById('student-search-input');
  if (searchInput) searchInput.placeholder = t('searchStudentPlaceholder');
  renderAll();
  syncShaqBotLanguage(ctx);
}

function syncDemoRibbonButtons() {
  const ribbon = document.getElementById('demo-ribbon');
  if (!ribbon) return;
  const userRole = state.user?.role || '';
  ribbon.querySelectorAll('[data-demo-role]').forEach((btn) => {
    const btnRole = btn.getAttribute('data-demo-role');
    btn.classList.toggle('active', Boolean(state.user) && btnRole === userRole);
  });
}

function renderStats() {
  const { cohortSummary, programs, notes, magazines } = state.data;
  const cohortsEl = document.getElementById('stat-cohorts');
  const programsEl = document.getElementById('stat-programs');
  const notesEl = document.getElementById('stat-notes');
  const magazinesEl = document.getElementById('stat-magazines');

  if (cohortsEl) cohortsEl.textContent = cohortSummary.length;
  if (programsEl) programsEl.textContent = programs.length;
  if (notesEl) notesEl.textContent = notes.length;
  if (magazinesEl) magazinesEl.textContent = magazines.length;
}

function renderBatches() {
  const grid = document.getElementById('batches-grid');
  const indicator = document.getElementById('active-batch-indicator');
  if (indicator) {
    indicator.textContent = state.selectedBatch === 'all' ? t('allBatches') : state.selectedBatch;
  }

  document.querySelectorAll('[data-nav-batch]').forEach((btn) => {
    const b = btn.getAttribute('data-nav-batch');
    btn.classList.toggle('active', state.selectedBatch === b);
  });

  if (!grid) return;

  grid.innerHTML = state.data.cohortSummary
    .map((b) => {
      const isActive = state.selectedBatch === b.batch;
      const tagline = state.lang === 'ar' ? (b.tagline_ar || '') : (b.tagline_en || '');
      return `
        <div class="batch-card ${isActive ? 'active' : ''}" data-select-batch="${esc(b.batch)}">
          <div class="card-meta">
            <span>COHORT</span>
            <span class="badge badge-gold">${esc(b.count)} Students</span>
          </div>
          <div class="batch-ar" style="margin-top:0.65rem;">${esc(b.ar || '')}</div>
          <div class="batch-en">${esc(b.batch)}</div>
          <p class="card-desc" style="margin-top:0.45rem;">${esc(tagline)}</p>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-select-batch]').forEach((card) => {
    card.addEventListener('click', () => {
      const batch = card.getAttribute('data-select-batch');
      state.selectedBatch = state.selectedBatch === batch ? 'all' : batch;
      state.epanduanBatch = state.selectedBatch;
      showToast(
        state.selectedBatch === 'all'
          ? t('showingAllBatches')
          : `${t('filteredToBatch')} ${state.selectedBatch}`
      );
      renderAll();
    });
  });
}

function renderPrograms() {
  const grid = document.getElementById('programs-grid');
  if (!grid) return;
  const items = state.data.programs.filter((p) => p.status === state.programsTab);
  if (!items.length) {
    grid.innerHTML = `<div class="glass-card"><p class="card-desc">${esc(t('noProgramsYet'))}</p></div>`;
    return;
  }
  grid.innerHTML = items
    .map((p) => {
      const title = state.lang === 'ar' && p.title_ar ? p.title_ar : p.title_en;
      const desc = state.lang === 'ar' && p.desc_ar ? p.desc_ar : p.desc_en;
      const badgeClass = p.status === 'active' ? 'badge-active' : 'badge-past';
      return `
        <article class="glass-card">
          <div>
            <div class="card-meta">
              <span>${esc(p.date)}</span>
              <span class="badge ${badgeClass}">${esc(p.status)}</span>
            </div>
            <h3 class="card-title" style="margin-top:0.75rem;">${esc(title)}</h3>
            <p class="card-desc" style="margin-top:0.5rem;">${esc(desc)}</p>
          </div>
          <div>
            <a href="${esc(p.media_folder_url || '#')}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">${t('viewMedia')} ↗</a>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderStudents() {
  const summaryGrid = document.getElementById('cohort-summary-grid');
  if (summaryGrid) {
    summaryGrid.innerHTML = state.data.cohortSummary
      .map(
        (c) => `
        <div class="stat-card">
          <div class="stat-num">${esc(c.count)}</div>
          <div class="stat-label">${esc(c.batch)}</div>
        </div>`
      )
      .join('');
  }

  const area = document.getElementById('students-protected-area');
  if (!area) return;
  const user = state.user;
  const isApproved =
    user &&
    (user.role === 'admin' || user.role === 'lecturer' || user.status === 'approved');

  if (!isApproved) {
    const isPending = user?.status === 'pending';
    area.innerHTML = `
      <div class="lock-panel">
        <span class="badge badge-gold">PROTECTED REGISTRY</span>
        <h3 class="card-title">${isPending ? t('pendingTitle') : t('lockedTitle')}</h3>
        <p class="card-desc" style="max-width:520px;">${isPending ? t('pendingDesc') : t('lockedDesc')}</p>
        ${
          !user
            ? `<button type="button" class="btn btn-primary btn-sm" id="students-open-login-btn">${t('portalLoginBtn')}</button>`
            : !isPending
              ? `<button type="button" class="btn btn-primary btn-sm" id="request-access-btn">${t('requestAccessBtn')}</button>`
              : ''
        }
      </div>
    `;
    document.getElementById('students-open-login-btn')?.addEventListener('click', () => {
      openAuthModal('student');
    });
    document.getElementById('request-access-btn')?.addEventListener('click', async () => {
      try {
        const res = await api.requestMemberAccess(state.idToken);
        state.user = { ...state.user, ...res.user };
        showToast(t('studentAccessSent'));
        renderAll();
      } catch (err) {
        showToast(err.message);
      }
    });
    return;
  }

  const q = state.studentSearch.toLowerCase();
  const filtered = state.data.students.filter(
    (s) =>
      (state.selectedBatch === 'all' || s.cohort_batch === state.selectedBatch) &&
      (s.name.toLowerCase().includes(q) ||
        s.matric_no.toLowerCase().includes(q) ||
        s.cohort_batch.toLowerCase().includes(q))
  );

  area.innerHTML = `
    <div class="filter-bar">
      <input class="input" id="student-search-input" style="min-width:280px;flex:1;" value="${esc(state.studentSearch)}" placeholder="${t('searchStudentPlaceholder')}" />
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${t('colBatch')}</th>
            <th>${t('colName')}</th>
            <th>${t('colMatric')}</th>
            <th>${t('colPhone')}</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map(
              (s) => `
            <tr>
              <td><span class="badge badge-gold">${esc(s.cohort_batch)}</span></td>
              <td>${esc(s.name)}</td>
              <td style="font-family:var(--font-mono);">${esc(s.matric_no)}</td>
              <td style="font-family:var(--font-mono);">${esc(s.phone_no)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('student-search-input')?.addEventListener('input', (e) => {
    state.studentSearch = e.target.value;
    renderStudents();
  });
}

function renderEpanduan() {
  const batchSelect = document.getElementById('epanduan-batch-filter');
  const semSelect = document.getElementById('epanduan-sem-filter');
  const grid = document.getElementById('epanduan-grid');
  if (!batchSelect || !semSelect || !grid) return;

  const batches = ['all', ...new Set(state.data.epanduan.map((x) => x.batch))];
  const sems = ['all', ...new Set(state.data.epanduan.map((x) => x.semester))];

  batchSelect.innerHTML = batches
    .map((b) => `<option value="${esc(b)}" ${b === state.epanduanBatch ? 'selected' : ''}>${b === 'all' ? t('allBatches') : esc(b)}</option>`)
    .join('');
  semSelect.innerHTML = sems
    .map((s) => `<option value="${esc(s)}" ${s === state.epanduanSem ? 'selected' : ''}>${s === 'all' ? t('allSemesters') : esc(s)}</option>`)
    .join('');

  const items = state.data.epanduan.filter(
    (item) =>
      (state.epanduanBatch === 'all' || item.batch === state.epanduanBatch) &&
      (state.epanduanSem === 'all' || item.semester === state.epanduanSem)
  );

  grid.innerHTML = items
    .map((item) => {
      const title = state.lang === 'ar' && item.title_ar ? item.title_ar : item.title_en;
      return `
        <article class="glass-card">
          <div>
            <div class="card-meta">
              <span>${esc(item.batch)} · ${esc(item.semester)}</span>
              <span class="badge badge-gold">${esc(item.subject_code)}</span>
            </div>
            <h3 class="card-title" style="margin-top:0.75rem;">${esc(title)}</h3>
            <p class="card-desc" style="margin-top:0.5rem;">${esc(item.description)}</p>
          </div>
          <div>
            <a href="${esc(item.drive_url || '#')}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">${t('openGuide')} ↗</a>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderMagazines() {
  const grid = document.getElementById('magazines-grid');
  if (!grid) return;
  const items = state.data.magazines.filter(
    (m) => state.selectedBatch === 'all' || m.batch === state.selectedBatch
  );
  grid.innerHTML = items
    .map((m) => {
      const title = state.lang === 'ar' && m.title_ar ? m.title_ar : m.title_en;
      return `
        <article class="glass-card">
          <div>
            <div class="card-meta">
              <span>${esc(m.batch)}</span>
              <span class="badge badge-gold">${esc(m.year)}</span>
            </div>
            <h3 class="card-title" style="margin-top:0.75rem;">${esc(title)}</h3>
            <p class="card-desc" style="margin-top:0.5rem;">${esc(m.description)}</p>
          </div>
          <div>
            <a href="${esc(m.drive_url || '#')}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">${t('readMagazine')} ↗</a>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderAdmin() {
  const adminSection = document.getElementById('admin');
  const adminNav = document.getElementById('nav-admin-link');
  const isAdmin = state.user?.role === 'admin';

  adminSection?.classList.toggle('hidden', !isAdmin);
  adminNav?.classList.toggle('hidden', !isAdmin);

  if (!isAdmin) {
    if (state.activePage === 'admin') {
      navigateToPage('home', { animate: false });
    }
    return;
  }

  const quotaEl = document.getElementById('storage-quota-text');
  if (quotaEl && state.data.storage) {
    const usedGb = (state.data.storage.usedBytes / (1024 ** 3)).toFixed(2);
    const maxGb = (state.data.storage.maxBytes / (1024 ** 3)).toFixed(2);
    quotaEl.textContent = `Drive Cap: ${usedGb} GB / ${maxGb} GB`;
  }

  const list = document.getElementById('admin-users-list');
  if (!list) return;
  list.innerHTML = state.data.adminUsers
    .map(
      (u) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;padding:0.65rem;border:1px solid var(--border-subtle);border-radius:12px;">
        <div>
          <div style="font-size:0.9rem;font-weight:600;">${esc(u.name)}</div>
          <div style="font-size:0.75rem;color:var(--text-secondary);font-family:var(--font-mono);">${esc(u.email)} · ${esc(u.role)} (${esc(u.status)})</div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          ${u.status !== 'approved' ? `<button type="button" class="btn btn-primary btn-sm" data-approve-email="${esc(u.email)}">${t('approveBtn')}</button>` : ''}
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('[data-approve-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-approve-email');
      await api.updateUserRoleStatus(state.idToken, { email, role: 'member', status: 'approved' });
      showToast(`Approved ${email}`);
      await loadAllData();
    });
  });
}

function renderAuthUI() {
  renderAuthStatus(ctx);
  const isAdmin = state.user?.role === 'admin';
  document.getElementById('sidebar-upload-btn')?.classList.toggle('hidden', !isAdmin);
  syncDemoRibbonButtons();
}

function renderAll() {
  renderAuthUI();
  renderStats();
  renderBatches();
  renderDemographics(ctx);
  renderLecturers(ctx);
  renderPrograms();
  renderStudents();
  renderCreditCalculator(ctx);
  renderEpanduan();
  renderExamSchedule(ctx);
  renderVault(ctx);
  renderChat(ctx);
  renderMagazines();
  renderAdmin();
  window.ScrollTrigger?.refresh?.();
}

async function loadAllData() {
  const seq = ++loadDataSeq;
  try {
    syncUserRoleWithApi(state.user);

    const [pub, demoRows] = await Promise.all([
      api.getPublicData(state.idToken),
      demographicsService.fetchDemographics().catch(() => null),
    ]);
    if (seq !== loadDataSeq) return;

    if (isConfigured() && pub.user) {
      state.user = pub.user;
    }
    state.data.programs = pub.programs || [];
    state.data.epanduan = pub.epanduan || [];
    state.data.notes = pub.notes || [];
    state.data.magazines = pub.magazines || [];
    state.data.cohortSummary = pub.cohortSummary || [];
    if (pub.storage) state.data.storage = pub.storage;
    if (demoRows) syncDemographicsToCohortSummary(demoRows);

    const canViewStudents =
      state.user &&
      (state.user.role === 'admin' ||
        state.user.role === 'lecturer' ||
        state.user.status === 'approved');

    if (canViewStudents) {
      const st = await api.getStudents(state.idToken);
      if (seq !== loadDataSeq) return;
      state.data.students = st.students || [];
    } else {
      state.data.students = [];
    }

    if (state.user?.role === 'admin') {
      const adm = await api.getAdminUsers(state.idToken);
      if (seq !== loadDataSeq) return;
      state.data.adminUsers = adm.users || [];
    } else {
      state.data.adminUsers = [];
    }

    renderAll();
  } catch (err) {
    showToast(err.message);
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function wireEvents() {
  // Cursor glow & click ripple
  const glow = document.getElementById('cursor-glow');
  window.addEventListener('pointermove', (e) => {
    if (glow) {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 680);
  });

  // 3D Interactive Hero Tilt
  const heroCard = document.getElementById('hero-interactive-card');
  if (heroCard) {
    heroCard.addEventListener('pointermove', (e) => {
      const rect = heroCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroCard.style.transform = `perspective(1200px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
    });
    heroCard.addEventListener('pointerleave', () => {
      heroCard.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
    });
  }

  // Collapsible / Shrinkable Sidebar (Desktop + Mobile Logo Rail)
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');

  const setSidebarCollapsed = (collapsed) => {
    if (!sidebar) return;
    sidebar.classList.toggle('collapsed', collapsed);
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    if (collapseBtn) {
      collapseBtn.textContent = collapsed ? '⟩' : '⟨';
    }
    const isMobile = window.innerWidth <= 960;
    backdrop?.classList.toggle('open', isMobile && !collapsed);
    if (!isMobile) {
      localStorage.setItem('nsi_sidebar_collapsed_v1', collapsed ? '1' : '0');
    }
  };

  const initialCollapsed = window.innerWidth <= 960
    ? true
    : localStorage.getItem('nsi_sidebar_collapsed_v1') === '1';
  setSidebarCollapsed(initialCollapsed);

  collapseBtn?.addEventListener('click', () => {
    setSidebarCollapsed(!sidebar?.classList.contains('collapsed'));
  });
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    setSidebarCollapsed(!sidebar?.classList.contains('collapsed'));
  });
  backdrop?.addEventListener('click', () => setSidebarCollapsed(true));

  // SPA navigation links (.sidebar-nav .nav-link, .sidebar-logo-card, .hero-cta-row, in-page #<page> links)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"], [data-page-link]');
    if (!link) return;
    if (link.closest('.shaq-bot-shell')) return;
    const rawTarget =
      link.getAttribute('data-page-link') ||
      (link.getAttribute('href') || '').replace(/^#/, '');
    const pageId = rawTarget.trim().toLowerCase();
    if (!ALLOWED_PAGES.includes(pageId)) return;
    e.preventDefault();
    navigateToPage(pageId);
    if (
      (link.classList.contains('nav-link') || link.classList.contains('sidebar-logo-card')) &&
      window.innerWidth <= 960
    ) {
      setSidebarCollapsed(true);
    }
  });

  window.addEventListener('hashchange', () => {
    const hashPage = window.location.hash.replace(/^#/, '');
    if (hashPage) {
      navigateToPage(hashPage, { updateHash: false });
    }
  });

  // Sidebar batch quick-filter links
  document.querySelectorAll('[data-nav-batch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const batch = btn.getAttribute('data-nav-batch');
      state.selectedBatch = state.selectedBatch === batch ? 'all' : batch;
      state.epanduanBatch = state.selectedBatch;
      showToast(
        state.selectedBatch === 'all'
          ? t('showingAllBatches')
          : `${t('filteredToBatch')} ${state.selectedBatch}`
      );
      renderAll();
      navigateToPage('batches');
      if (window.innerWidth <= 960) setSidebarCollapsed(true);
    });
  });

  // Reset batch filter
  document.getElementById('reset-batch-filter')?.addEventListener('click', () => {
    state.selectedBatch = 'all';
    state.epanduanBatch = 'all';
    renderAll();
  });

  // Sidebar quick upload button (Admin only)
  document.getElementById('sidebar-upload-btn')?.addEventListener('click', () => {
    document.getElementById('open-upload-modal')?.click();
  });

  // Theme toggle
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // Language toggle
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    applyLanguage(state.lang === 'en' ? 'ar' : 'en');
  });

  // Program tabs
  document.querySelectorAll('[data-program-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-program-tab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.programsTab = btn.getAttribute('data-program-tab');
      renderPrograms();
    });
  });

  // ePanduan filters
  document.getElementById('epanduan-batch-filter')?.addEventListener('change', (e) => {
    state.epanduanBatch = e.target.value;
    renderEpanduan();
  });
  document.getElementById('epanduan-sem-filter')?.addEventListener('change', (e) => {
    state.epanduanSem = e.target.value;
    renderEpanduan();
  });

  // Admin-only Upload Note / Past Paper Modal
  const modal = document.getElementById('upload-modal');
  document.getElementById('open-upload-modal')?.addEventListener('click', () => {
    if (state.user?.role !== 'admin') {
      showToast(t('adminOnlyUploadErr'));
      return;
    }
    modal?.classList.add('open');
  });
  document.getElementById('close-upload-modal')?.addEventListener('click', () => modal?.classList.remove('open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  document.getElementById('upload-note-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.user?.role !== 'admin') {
      showToast(t('adminOnlyUploadErr'));
      return;
    }
    const submitBtn = e.target.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const fd = new FormData(e.target);
      const file = fd.get('file');
      const targetFolder = String(fd.get('targetFolder') || 'NOTES');
      const payload = {
        targetFolder,
        subfolderName: String(fd.get('subfolderName') || '').trim(),
        title: String(fd.get('title') || '').trim(),
        category: String(
          fd.get('category') || (targetFolder === 'PAST_PAPERS' ? 'past_paper' : 'lecture')
        ),
        subject: String(fd.get('subject') || '').trim(),
        semester: String(fd.get('semester') || '').trim(),
        batch: String(fd.get('batch') || '').trim(),
        tags: String(fd.get('tags') || '').trim(),
        external_url: String(fd.get('external_url') || '').trim(),
      };
      if (file && file.size > 0) {
        payload.fileName = file.name;
        payload.mimeType = file.type;
        payload.fileBase64 = await fileToBase64(file);
      }
      await api.uploadVaultFile(state.idToken, payload);
      modal?.classList.remove('open');
      e.target.reset();
      showToast(t('uploadSuccessMsg'));
      await loadAllData();
    } catch (err) {
      showToast(err?.message || 'Upload failed.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  // Admin publish program
  document.getElementById('admin-program-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.user?.role !== 'admin') {
      showToast('Admin access required.');
      return;
    }
    try {
      const fd = new FormData(e.target);
      await api.addProgram(state.idToken, Object.fromEntries(fd.entries()));
      e.target.reset();
      showToast(t('programPublished'));
      await loadAllData();
    } catch (err) {
      showToast(err?.message || 'Failed to publish program.');
    }
  });

  // Sign out
  document.getElementById('signout-btn')?.addEventListener('click', async () => {
    try {
      await authService.signOut();
    } catch (err) {
      showToast(err?.message || 'Sign out failed.');
    }
    clearSession();
    state.idToken = '';
    state.user = null;
    syncUserRoleWithApi(null);
    renderAuthUI();
    await loadAllData();
  });

  // Demo role switcher (Preview Mode when neither GAS nor Supabase is configured)
  if (!isConfigured() && !isSupabaseConfigured()) {
    document.getElementById('demo-ribbon')?.classList.remove('hidden');
    document.querySelectorAll('[data-demo-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-demo-role') || 'student';
        const status = btn.getAttribute('data-demo-status') || 'approved';
        const user = authService.setDemoAccount(role, status);
        state.user = user;
        syncUserRoleWithApi(user);
        renderAuthUI();
        loadAllData();
      });
    });
  }
}

async function bootstrap() {
  applyTheme(state.theme);
  initWebGLScene(document.getElementById('webgl-canvas'));
  wireEvents();
  initAuthUI(ctx);
  initShaqBot(ctx);

  try {
    const sessionUser = await authService.getSession();
    if (sessionUser) {
      state.user = sessionUser;
      syncUserRoleWithApi(sessionUser);
    }
  } catch {
    // Continue gracefully if session check fails
  }

  if (isConfigured()) {
    const saved = getSavedSession();
    if (saved?.idToken) {
      state.idToken = saved.idToken;
      if (!state.user) {
        state.user = decodeJwtPayload(saved.idToken);
      }
    }

    initGoogleAuth(async (credential) => {
      state.idToken = credential;
      saveSession({ idToken: credential });
      if (!isSupabaseConfigured()) {
        state.user = decodeJwtPayload(credential);
      }
      await loadAllData();
    });
  }

  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash && initialHash !== 'admin') {
    navigateToPage(initialHash, { updateHash: false, animate: false });
  } else {
    updateBreadcrumb(state.activePage);
  }

  await loadAllData();
  const postLoadPage = window.location.hash.replace(/^#/, '') || state.activePage || 'home';
  navigateToPage(postLoadPage, { updateHash: Boolean(window.location.hash), animate: false });
  initAnimations();
}

function initAnimations() {
  const preloader = document.getElementById('entrance-preloader');
  const barFill = document.getElementById('entrance-bar-fill');

  if (!window.gsap) {
    if (barFill) barFill.style.width = '100%';
    setTimeout(() => preloader?.classList.add('done'), 450);
    return;
  }
  if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

  const tl = window.gsap.timeline({
    onComplete: () => {
      preloader?.classList.add('done');
    },
  });

  if (preloader && barFill) {
    tl.from('.entrance-logo-ring', {
      scale: 0.72,
      opacity: 0,
      duration: 0.5,
      ease: 'back.out(1.6)',
    })
      .from(
        ['.entrance-ar', '.entrance-sub'],
        { y: 14, opacity: 0, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
        '-=0.25'
      )
      .to(barFill, { width: '100%', duration: 0.65, ease: 'power2.inOut' }, '-=0.2')
      .to(preloader, {
        yPercent: -100,
        opacity: 0,
        duration: 0.7,
        ease: 'power4.inOut',
      });
  }

  tl.from(
    '.sidebar',
    { opacity: 0, duration: 0.55, ease: 'power3.out', clearProps: 'opacity,transform' },
    '-=0.35'
  )
    .from(
      '.topbar',
      { y: -20, opacity: 0, duration: 0.55, ease: 'power3.out', clearProps: 'opacity,transform' },
      '-=0.45'
    )
    .from(
      '.hero-dashboard > div',
      { y: 28, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', clearProps: 'opacity,transform' },
      '-=0.4'
    )
    .from(
      '.stats-grid .stat-card',
      { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out', clearProps: 'opacity,transform' },
      '-=0.45'
    );
}

bootstrap();
