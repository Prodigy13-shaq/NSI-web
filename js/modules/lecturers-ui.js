import { LECTURERS } from '../data/lecturers.js';

const RANK_ORDER = ['all', 'head', 'professor', 'assoc_prof', 'senior_lecturer', 'lecturer'];

const RANK_LABELS = {
  all: { en: 'All Staff', ar: 'جميع المحاضرين' },
  head: { en: 'Head of Programme', ar: 'رئيس البرنامج' },
  professor: { en: 'Professor', ar: 'أستاذ' },
  assoc_prof: { en: 'Assoc. Professor', ar: 'أستاذ مشارك' },
  senior_lecturer: { en: 'Senior Lecturer', ar: 'محاضر أول' },
  lecturer: { en: 'Lecturer', ar: 'محاضر' },
};

const COPY = {
  en: {
    searchPlaceholder: 'Search lecturer, expertise, or qualification...',
    showing: 'Showing',
    of: 'of',
    staff: 'academic staff',
    directoryCta: 'FPBU Directory ↗',
    verifiedEmail: 'Verified USIM Email',
    noResults: 'No lecturers match your current filter.',
    resetFilter: 'Reset Filters',
  },
  ar: {
    searchPlaceholder: 'ابحث باسم المحاضر أو التخصص أو المؤهل...',
    showing: 'عرض',
    of: 'من',
    staff: 'عضو هيئة تدريس',
    directoryCta: 'دليل الكلية ↗',
    verifiedEmail: 'البريد الجامعي الموثق',
    noResults: 'لا يوجد محاضرون يطابقون البحث الحالي.',
    resetFilter: 'إعادة ضبط الفلتر',
  },
};

const filterState = {
  search: '',
  rank: 'all',
};

function defaultEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toTagList(val) {
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  if (!val) return [];
  return String(val)
    .split(/[,·•|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function toQualText(val) {
  if (Array.isArray(val)) return val.join(' · ');
  return String(val ?? '').trim();
}

function attachLiquidGlassHandlers(container) {
  const cards = container.querySelectorAll('.liquid-glass-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      card.style.setProperty('--mx', `${mx.toFixed(2)}%`);
      card.style.setProperty('--my', `${my.toFixed(2)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    });
  });
}

function matchesLecturer(lecturer, q, rank) {
  if (rank !== 'all' && lecturer.rank !== rank) return false;
  if (!q) return true;
  const haystack = [
    lecturer.name,
    lecturer.name_ar,
    lecturer.role_en,
    lecturer.role_ar,
    toQualText(lecturer.qualifications),
    toTagList(lecturer.expertise_en).join(' '),
    toTagList(lecturer.expertise_ar).join(' '),
    lecturer.email,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

function renderGridOnly(root, ctx) {
  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const copy = COPY[lang];
  const list = Array.isArray(LECTURERS) ? LECTURERS : [];
  const q = filterState.search.trim().toLowerCase();

  const filtered = list.filter((l) => matchesLecturer(l, q, filterState.rank));

  const countEl = root.querySelector('#lecturers-count-badge');
  if (countEl) {
    countEl.textContent = `${copy.showing} ${filtered.length} ${copy.of} ${list.length} ${copy.staff}`;
  }

  const grid = root.querySelector('.lecturers-grid');
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="liquid-glass-card lecturers-empty-card" style="--mx:50%;--my:50%;grid-column:1/-1;text-align:center;align-items:center;">
        <p class="card-desc">${esc(copy.noResults)}</p>
        <button type="button" class="btn btn-glass btn-sm" id="lecturers-reset-btn">${esc(copy.resetFilter)}</button>
      </div>
    `;
    grid.querySelector('#lecturers-reset-btn')?.addEventListener('click', () => {
      filterState.search = '';
      filterState.rank = 'all';
      renderLecturers(ctx);
    });
    attachLiquidGlassHandlers(grid);
    return;
  }

  grid.innerHTML = filtered
    .map((l) => {
      const rankMeta = RANK_LABELS[l.rank] || RANK_LABELS.lecturer;
      const rankText = lang === 'ar' ? `${rankMeta.ar}` : `${rankMeta.en}`;
      const primaryName = lang === 'ar' && l.name_ar ? l.name_ar : l.name;
      const secondaryName = lang === 'ar' ? l.name : l.name_ar;
      const roleText = lang === 'ar' ? l.role_ar || l.role_en : l.role_en || l.role_ar;
      const qualText = toQualText(l.qualifications);
      const expertiseRaw = lang === 'ar' ? l.expertise_ar || l.expertise_en : l.expertise_en || l.expertise_ar;
      const expertiseTags = toTagList(expertiseRaw);
      const email = String(l.email || '').trim();
      const phone = String(l.phone || '').trim();
      const photo = String(l.photo || '').trim();
      const profileUrl = String(l.profile_url || 'https://fpbu.usim.edu.my/arabic-language-and-islamic-literature/').trim();
      const initials = l.initials || String(l.name || 'DR').slice(0, 2).toUpperCase();
      const accent = l.accent || '#6C63FF';

      return `
        <article class="liquid-glass-card" data-lecturer-id="${esc(l.id || l.name)}" style="--mx:50%;--my:50%;--orb-accent:${esc(accent)};">
          <div class="liquid-glass-sheen" aria-hidden="true"></div>
          <div class="lecturer-card-top">
            <div class="lecturer-avatar-orb ${photo ? 'has-photo' : ''}" style="--orb-accent:${esc(accent)};">
              <span class="lecturer-avatar-fallback">${esc(initials)}</span>
              ${
                photo
                  ? `<img class="lecturer-avatar-img" src="${esc(photo)}" alt="${esc(primaryName)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />`
                  : ''
              }
            </div>
            <span class="badge lecturer-rank-badge rank-${esc(l.rank || 'lecturer')}">${esc(rankText)}</span>
          </div>

          <div class="lecturer-identity">
            <h3 class="lecturer-name">${esc(primaryName)}</h3>
            ${secondaryName ? `<div class="lecturer-name-sub" dir="${lang === 'ar' ? 'ltr' : 'rtl'}">${esc(secondaryName)}</div>` : ''}
            ${roleText ? `<p class="lecturer-role">${esc(roleText)}</p>` : ''}
            ${qualText ? `<p class="lecturer-qualifications">${esc(qualText)}</p>` : ''}
          </div>

          ${
            expertiseTags.length
              ? `<div class="lecturer-expertise-tags">
                  ${expertiseTags.map((tag) => `<span class="lecturer-expertise-pill">${esc(tag)}</span>`).join('')}
                </div>`
              : ''
          }

          <div class="lecturer-card-actions">
            ${
              email
                ? `<a href="mailto:${esc(email)}" class="btn btn-glass btn-sm lecturer-email-link" title="${esc(copy.verifiedEmail)}">✉ ${esc(email)}</a>`
                : ''
            }
            ${
              phone
                ? `<span class="lecturer-phone-pill">☎ ${esc(phone)}</span>`
                : ''
            }
            <a href="${esc(profileUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm lecturer-directory-link">
              ${esc(copy.directoryCta)}
            </a>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.lecturer-avatar-img').forEach((img) => {
    img.addEventListener('error', () => {
      img.closest('.lecturer-avatar-orb')?.classList.remove('has-photo');
      img.remove();
    });
  });

  attachLiquidGlassHandlers(grid);
}

export function renderLecturers(ctx) {
  const root = document.getElementById('lecturers-root');
  if (!root) return;

  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const copy = COPY[lang];
  const list = Array.isArray(LECTURERS) ? LECTURERS : [];

  const rankCounts = RANK_ORDER.reduce((acc, r) => {
    acc[r] = r === 'all' ? list.length : list.filter((l) => l.rank === r).length;
    return acc;
  }, {});

  root.innerHTML = `
    <div class="lecturers-toolbar">
      <div class="lecturers-search-wrap">
        <input
          type="search"
          id="lecturers-search-input"
          class="input lecturers-search-input"
          value="${esc(filterState.search)}"
          placeholder="${esc(copy.searchPlaceholder)}"
          aria-label="${esc(copy.searchPlaceholder)}"
        />
        <span class="badge badge-gold" id="lecturers-count-badge"></span>
      </div>
      <div class="lecturers-rank-tabs tabs" role="tablist">
        ${RANK_ORDER.map((rank) => {
          const label = RANK_LABELS[rank]?.[lang] || rank;
          const active = filterState.rank === rank ? 'active' : '';
          return `
            <button
              type="button"
              class="tab-btn ${active}"
              data-lecturer-rank="${esc(rank)}"
              role="tab"
              aria-selected="${filterState.rank === rank ? 'true' : 'false'}"
            >
              ${esc(label)} <span class="lecturer-rank-count">${rankCounts[rank]}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
    <div class="lecturers-grid"></div>
  `;

  root.querySelector('#lecturers-search-input')?.addEventListener('input', (e) => {
    filterState.search = e.target.value;
    renderGridOnly(root, ctx);
  });

  root.querySelectorAll('[data-lecturer-rank]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterState.rank = btn.getAttribute('data-lecturer-rank') || 'all';
      root.querySelectorAll('[data-lecturer-rank]').forEach((b) => {
        const isCurrent = b.getAttribute('data-lecturer-rank') === filterState.rank;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
      renderGridOnly(root, ctx);
    });
  });

  renderGridOnly(root, ctx);
}
