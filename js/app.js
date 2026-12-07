import { isConfigured } from './config.js';
import { TRANSLATIONS } from './i18n.js';
import { initWebGLScene } from './webgl-scene.js';
import { initGoogleAuth, getSavedSession, saveSession, clearSession, decodeJwtPayload } from './auth.js';
import { api } from './api.js';

const state = {
  lang: 'en',
  theme: localStorage.getItem('nsi_theme_v1') || 'dark',
  idToken: '',
  user: null,
  selectedBatch: 'all',
  programsTab: 'active',
  notesTab: 'all',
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
}

function applyLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  updateThemeToggleLabel();
  const searchInput = document.getElementById('student-search-input');
  if (searchInput) searchInput.placeholder = t('searchStudentPlaceholder');
  renderAll();
}

function renderStats() {
  const { cohortSummary, programs, notes, magazines } = state.data;
  document.getElementById('stat-cohorts').textContent = cohortSummary.length;
  document.getElementById('stat-programs').textContent = programs.length;
  document.getElementById('stat-notes').textContent = notes.length;
  document.getElementById('stat-magazines').textContent = magazines.length;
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
      showToast(state.selectedBatch === 'all' ? 'Showing all batches' : `Filtered to ${state.selectedBatch}`);
      renderAll();
    });
  });
}

function renderPrograms() {
  const grid = document.getElementById('programs-grid');
  const items = state.data.programs.filter((p) => p.status === state.programsTab);
  if (!items.length) {
    grid.innerHTML = `<div class="glass-card"><p class="card-desc">No programs in this category yet.</p></div>`;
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
  summaryGrid.innerHTML = state.data.cohortSummary
    .map(
      (c) => `
      <div class="stat-card">
        <div class="stat-num">${esc(c.count)}</div>
        <div class="stat-label">${esc(c.batch)}</div>
      </div>`
    )
    .join('');

  const area = document.getElementById('students-protected-area');
  const user = state.user;
  const isApproved = user && (user.role === 'admin' || user.status === 'approved');

  if (!isApproved) {
    const isPending = user?.status === 'pending';
    area.innerHTML = `
      <div class="lock-panel">
        <span class="badge badge-gold">PROTECTED REGISTRY</span>
        <h3 class="card-title">${isPending ? t('pendingTitle') : t('lockedTitle')}</h3>
        <p class="card-desc" style="max-width:520px;">${isPending ? t('pendingDesc') : t('lockedDesc')}</p>
        ${!isPending ? `<button class="btn btn-primary btn-sm" id="request-access-btn">${t('requestAccessBtn')}</button>` : ''}
      </div>
    `;
    document.getElementById('request-access-btn')?.addEventListener('click', async () => {
      try {
        const res = await api.requestMemberAccess(state.idToken);
        state.user = res.user;
        showToast('Access request sent to NSI Admin!');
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

  document.getElementById('epanduan-grid').innerHTML = items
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

function renderNotes() {
  const items = state.data.notes.filter((n) => state.notesTab === 'all' || n.category === state.notesTab);
  document.getElementById('notes-grid').innerHTML = items
    .map(
      (n) => `
      <article class="glass-card">
        <div>
          <div class="card-meta">
            <span>${esc(n.subject)} · ${esc(n.semester)}</span>
            <span class="badge ${n.category === 'lecture' ? 'badge-active' : 'badge-gold'}">${esc(n.category)}</span>
          </div>
          <h3 class="card-title" style="margin-top:0.75rem;">${esc(n.title)}</h3>
          <p class="card-desc" style="margin-top:0.5rem;">${t('uploadedBy')}: ${esc(n.uploaded_by_name)} (${esc(n.uploaded_by_email)})</p>
        </div>
        <div class="card-meta">
          <span>${esc(n.uploaded_at)}</span>
          <a href="${esc(n.drive_url || '#')}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">Open PDF ↗</a>
        </div>
      </article>
    `
    )
    .join('');
}

function renderMagazines() {
  const items = state.data.magazines.filter(
    (m) => state.selectedBatch === 'all' || m.batch === state.selectedBatch
  );
  document.getElementById('magazines-grid').innerHTML = items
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

  adminSection.classList.toggle('hidden', !isAdmin);
  adminNav.classList.toggle('hidden', !isAdmin);

  if (!isAdmin) return;

  const quotaEl = document.getElementById('storage-quota-text');
  if (quotaEl && state.data.storage) {
    const usedGb = (state.data.storage.usedBytes / (1024 ** 3)).toFixed(2);
    const maxGb = (state.data.storage.maxBytes / (1024 ** 3)).toFixed(2);
    quotaEl.textContent = `Drive Cap: ${usedGb} GB / ${maxGb} GB`;
  }

  const list = document.getElementById('admin-users-list');
  list.innerHTML = state.data.adminUsers
    .map(
      (u) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;padding:0.65rem;border:1px solid var(--border-subtle);border-radius:12px;">
        <div>
          <div style="font-size:0.9rem;font-weight:600;">${esc(u.name)}</div>
          <div style="font-size:0.75rem;color:var(--text-secondary);font-family:var(--font-mono);">${esc(u.email)} · ${esc(u.role)} (${esc(u.status)})</div>
        </div>
        <div style="display:flex;gap:0.4rem;">
          ${u.status !== 'approved' ? `<button class="btn btn-primary btn-sm" data-approve-email="${esc(u.email)}">${t('approveBtn')}</button>` : ''}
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
  const userPill = document.getElementById('user-pill');
  const badge = document.getElementById('user-badge');
  const signInBox = document.getElementById('google-signin-container');

  if (state.user) {
    userPill.classList.remove('hidden');
    signInBox.classList.add('hidden');
    badge.textContent = `${state.user.name} · ${state.user.role.toUpperCase()}`;
  } else {
    userPill.classList.add('hidden');
    signInBox.classList.remove('hidden');
  }
}

function renderAll() {
  renderAuthUI();
  renderStats();
  renderBatches();
  renderPrograms();
  renderStudents();
  renderEpanduan();
  renderNotes();
  renderMagazines();
  renderAdmin();
}

async function loadAllData() {
  try {
    const pub = await api.getPublicData(state.idToken);
    state.user = pub.user || state.user;
    state.data.programs = pub.programs || [];
    state.data.epanduan = pub.epanduan || [];
    state.data.notes = pub.notes || [];
    state.data.magazines = pub.magazines || [];
    state.data.cohortSummary = pub.cohortSummary || [];
    if (pub.storage) state.data.storage = pub.storage;

    if (state.user && (state.user.role === 'admin' || state.user.status === 'approved')) {
      const st = await api.getStudents(state.idToken);
      state.data.students = st.students || [];
    } else {
      state.data.students = [];
    }

    if (state.user?.role === 'admin') {
      const adm = await api.getAdminUsers(state.idToken);
      state.data.adminUsers = adm.users || [];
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

  // 3D Interactive Hero Tilt (Nexa-inspired)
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

  // Start shrunk on mobile (showing logo + directory icons), or restore desktop preference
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

  document.querySelectorAll('.sidebar-nav .nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-nav .nav-link').forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
      if (window.innerWidth <= 960) setSidebarCollapsed(true);
    });
  });

  // Sidebar batch quick-filter links
  document.querySelectorAll('[data-nav-batch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const batch = btn.getAttribute('data-nav-batch');
      state.selectedBatch = state.selectedBatch === batch ? 'all' : batch;
      state.epanduanBatch = state.selectedBatch;
      showToast(state.selectedBatch === 'all' ? 'Showing all batches' : `Filtered to ${state.selectedBatch}`);
      renderAll();
      document.getElementById('batches')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.innerWidth <= 960) setSidebarCollapsed(true);
    });
  });

  // Reset batch filter
  document.getElementById('reset-batch-filter')?.addEventListener('click', () => {
    state.selectedBatch = 'all';
    state.epanduanBatch = 'all';
    renderAll();
  });

  // Sidebar quick upload button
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

  // Notes tabs
  document.querySelectorAll('[data-notes-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-notes-tab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.notesTab = btn.getAttribute('data-notes-tab');
      renderNotes();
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

  // Upload Note Modal
  const modal = document.getElementById('upload-modal');
  document.getElementById('open-upload-modal')?.addEventListener('click', () => {
    if (!state.user) {
      showToast('Please sign in with Google first to upload notes.');
      return;
    }
    modal.classList.add('open');
  });
  document.getElementById('close-upload-modal')?.addEventListener('click', () => modal.classList.remove('open'));

  document.getElementById('upload-note-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const file = fd.get('file');
    const payload = {
      title: fd.get('title'),
      category: fd.get('category'),
      subject: fd.get('subject'),
      semester: fd.get('semester'),
      external_url: fd.get('external_url'),
    };
    if (file && file.size > 0) {
      payload.fileName = file.name;
      payload.mimeType = file.type;
      payload.fileBase64 = await fileToBase64(file);
    }
    await api.uploadNote(state.idToken, payload);
    modal.classList.remove('open');
    e.target.reset();
    showToast('Note uploaded to Club Drive!');
    await loadAllData();
  });

  // Admin publish program
  document.getElementById('admin-program-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api.addProgram(state.idToken, Object.fromEntries(fd.entries()));
    e.target.reset();
    showToast('Program published!');
    await loadAllData();
  });

  // Sign out
  document.getElementById('signout-btn')?.addEventListener('click', () => {
    clearSession();
    state.idToken = '';
    state.user = null;
    renderAll();
  });

  // Demo role switcher
  if (!isConfigured()) {
    document.getElementById('demo-ribbon')?.classList.remove('hidden');
    document.querySelectorAll('[data-demo-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-demo-role]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        api.setDemoRole(btn.getAttribute('data-demo-role'), btn.getAttribute('data-demo-status'));
        loadAllData();
      });
    });
  }
}

async function bootstrap() {
  applyTheme(state.theme);
  initWebGLScene(document.getElementById('webgl-canvas'));
  wireEvents();

  const saved = getSavedSession();
  if (saved?.idToken) {
    state.idToken = saved.idToken;
    state.user = decodeJwtPayload(saved.idToken);
  }

  initGoogleAuth(async (credential) => {
    state.idToken = credential;
    saveSession({ idToken: credential });
    await loadAllData();
  });

  await loadAllData();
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
      { y: -20, opacity: 0, duration: 0.55, ease: 'power3.out' },
      '-=0.45'
    )
    .from(
      '.hero-dashboard > div',
      { y: 28, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' },
      '-=0.4'
    )
    .from(
      '.stats-grid .stat-card',
      { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' },
      '-=0.45'
    );

  document.querySelectorAll('.section').forEach((sec) => {
    window.gsap.from(sec, {
      y: 24,
      opacity: 0,
      duration: 0.75,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: sec,
        start: 'top 86%',
        once: true,
      },
    });
  });
}

bootstrap();
