import { BATCH_TO_INTAKE, CURRICULUM_BY_INTAKE, ELECTIVE_POOL } from '../data/curriculum.js';
import { EXAM_SESSION, EXAMS_BY_BATCH } from '../data/exams.js';

const STORAGE_KEY = 'nsi_credits_v1';
const TOTAL_REQUIRED_CREDITS = 126;
const ROMAN_SEMESTERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const CALC_BATCHES = [
  { batch: 'Ihtiyat', en: 'Ihtiyat', ar: 'احتياط', yearEn: 'Tahun 1', yearAr: 'السنة ١' },
  { batch: 'Adraa', en: 'Adraa', ar: 'عذراء', yearEn: 'Tahun 2', yearAr: 'السنة ٢' },
  { batch: 'Qaysar', en: 'Qaysar', ar: 'قيصر', yearEn: 'Tahun 3', yearAr: 'السنة ٣' },
  { batch: 'Mansoura', en: 'Mansoura', ar: 'منصورة', yearEn: 'Tahun 4', yearAr: 'السنة ٤' },
];

const COPY = {
  en: {
    calcTitle: '126-Credit Graduation Tracker',
    calcSub: 'Official USIM Sarjana Muda Bahasa Arab & Kesusasteraan Islam curriculum planner.',
    intakeLabel: 'Intake',
    earnedCredits: 'Selected Credits',
    requiredCredits: 'Required',
    markYear1: 'Mark Year 1',
    markYear12: 'Mark Year 1–2',
    markAll: 'Mark All (126)',
    resetBtn: 'Reset',
    semPrefix: 'Semester',
    crUnit: 'cr',
    electivePoolTitle: 'Program Electives (EP) & Language Pool',
    electivePoolSub: 'Reference pool of elective courses offered under FPBU USIM',
    coursesCount: 'courses',
    examTitle: 'Final Examination Schedule',
    allBatches: 'All Batches',
    examSearchPlaceholder: 'Search exam subject or course code...',
    noExams: 'No matching examination entries found.',
    noteLabel: 'Note',
    toastYear1: 'Marked Year 1 (Sem I–II) courses',
    toastYear12: 'Marked Year 1–2 (Sem I–IV) courses',
    toastAll: 'Marked all 126 required credits',
    toastReset: 'Cleared credit selections for this intake',
  },
  ar: {
    calcTitle: 'متتبع الساعات المعتمدة (١٢٦ ساعة)',
    calcSub: 'خطة التخرج الرسمية لبرنامج بكالوريوس اللغة العربية والأدب الإسلامي بجامعة العلوم الإسلامية الماليزية.',
    intakeLabel: 'الدفعة الدراسية',
    earnedCredits: 'الساعات المختارة',
    requiredCredits: 'المطلوب',
    markYear1: 'تحديد السنة ١',
    markYear12: 'تحديد السنة ١–٢',
    markAll: 'تحديد الكل (١٢٦)',
    resetBtn: 'إعادة ضبط',
    semPrefix: 'الفصل',
    crUnit: 'ساعة',
    electivePoolTitle: 'قائمة المواد الاختيارية واللغات (EP)',
    electivePoolSub: 'الرصيد المرجعي للمقررات الاختيارية المعتمدة في الكلية',
    coursesCount: 'مقررات',
    examTitle: 'جدول الاختبارات النهائية',
    allBatches: 'جميع الدفعات',
    examSearchPlaceholder: 'ابحث باسم المادة أو رمز المقرر...',
    noExams: 'لا توجد اختبارات مطابقة للبحث الحالي.',
    noteLabel: 'ملاحظة',
    toastYear1: 'تم تحديد مقررات السنة الأولى (الفصل ١–٢)',
    toastYear12: 'تم تحديد مقررات السنتين ١–٢ (الفصل ١–٤)',
    toastAll: 'تم تحديد جميع الساعات المطلوبة (١٢٦)',
    toastReset: 'تم مسح اختيارات هذه الدفعة',
  },
};

let activeCalcBatch = 'Ihtiyat';
let lastSyncedCalcBatch = 'all';

let activeExamBatch = 'all';
let lastSyncedExamBatch = 'all';
let examSearchQuery = '';

function defaultEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readCheckedStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeCheckedStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function courseKey(intake, courseId) {
  return `${intake}::${courseId}`;
}

function isCourseChecked(store, intake, courseId) {
  return Boolean(store[courseKey(intake, courseId)] ?? store?.[intake]?.[courseId]);
}

function setCourseChecked(store, intake, courseId, checked) {
  const key = courseKey(intake, courseId);
  if (checked) {
    store[key] = true;
  } else {
    delete store[key];
    if (store[intake] && typeof store[intake] === 'object') {
      delete store[intake][courseId];
    }
  }
}

function normalizeSemesters(intakeData) {
  if (!intakeData) return [];

  if (Array.isArray(intakeData)) {
    return intakeData.slice(0, 8).map((semObj, idx) => ({
      index: idx,
      roman: semObj.roman || ROMAN_SEMESTERS[idx] || String(idx + 1),
      courses: Array.isArray(semObj.courses) ? semObj.courses : Array.isArray(semObj) ? semObj : [],
    }));
  }

  if (Array.isArray(intakeData.semesters)) {
    return intakeData.semesters.slice(0, 8).map((semObj, idx) => ({
      index: idx,
      roman: semObj.roman || ROMAN_SEMESTERS[idx] || String(idx + 1),
      courses: Array.isArray(semObj.courses) ? semObj.courses : [],
    }));
  }

  return ROMAN_SEMESTERS.map((roman, idx) => {
    const courses =
      intakeData[idx + 1] ||
      intakeData[`Sem ${roman}`] ||
      intakeData[`sem${idx + 1}`] ||
      intakeData[roman] ||
      [];
    return {
      index: idx,
      roman,
      courses: Array.isArray(courses) ? courses : [],
    };
  });
}

function getCountedCredits(course) {
  if (!course || course.counted === false || course.category === 'WH') return 0;
  return Number(course.credits) || 0;
}

function getCourseNote(course, lang) {
  if (!course?.note) return '';
  if (typeof course.note === 'string') return course.note;
  return lang === 'ar' ? course.note.ar || course.note.en || '' : course.note.en || course.note.ar || '';
}

function computeTotals(semesters, store, intake) {
  let earned = 0;
  let wu = 0;
  let wfp = 0;
  let epet = 0;

  semesters.forEach((sem) => {
    sem.courses.forEach((course) => {
      const cid = course.id || course.code;
      if (!isCourseChecked(store, intake, cid)) return;
      const cr = getCountedCredits(course);
      earned += cr;
      if (course.category === 'WU') wu += cr;
      else if (course.category === 'WF' || course.category === 'WP') wfp += cr;
      else if (course.category === 'EP' || course.category === 'ET') epet += cr;
    });
  });

  const pct = Math.min(100, Math.round((earned / TOTAL_REQUIRED_CREDITS) * 100));
  return { earned, wu, wfp, epet, pct };
}

function updateSummaryAndSemesters(root, semesters, store, intake, copy) {
  const { earned, wu, wfp, epet, pct } = computeTotals(semesters, store, intake);

  const earnedEl = root.querySelector('#calc-earned-credits');
  if (earnedEl) earnedEl.textContent = String(earned);

  const pctEl = root.querySelector('#calc-progress-pct');
  if (pctEl) pctEl.textContent = `${pct}%`;

  const barEl = root.querySelector('.credit-progress-fill');
  if (barEl) barEl.style.width = `${pct}%`;

  const wuEl = root.querySelector('#calc-pill-wu');
  if (wuEl) wuEl.textContent = `WU ${wu} / 18`;

  const wfpEl = root.querySelector('#calc-pill-wfp');
  if (wfpEl) wfpEl.textContent = `WF+WP ${wfp} / 75`;

  const epetEl = root.querySelector('#calc-pill-epet');
  if (epetEl) epetEl.textContent = `EP+ET ${epet} / 33`;

  semesters.forEach((sem) => {
    let semTotal = 0;
    let semChecked = 0;
    sem.courses.forEach((course) => {
      const cr = getCountedCredits(course);
      semTotal += cr;
      if (isCourseChecked(store, intake, course.id || course.code)) {
        semChecked += cr;
      }
    });
    const semStatsEl = root.querySelector(`[data-sem-stats="${sem.index}"]`);
    if (semStatsEl) {
      semStatsEl.textContent = `${semChecked} / ${semTotal} ${copy.crUnit}`;
    }
  });
}

export function renderCreditCalculator(ctx) {
  const root = document.getElementById('epanduan-calculator-root');
  if (!root) return;

  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const copy = COPY[lang];

  const globalBatch = ctx?.state?.selectedBatch || 'all';
  if (globalBatch !== 'all' && globalBatch !== lastSyncedCalcBatch && BATCH_TO_INTAKE?.[globalBatch]) {
    activeCalcBatch = globalBatch;
    lastSyncedCalcBatch = globalBatch;
  } else if (globalBatch === 'all') {
    lastSyncedCalcBatch = 'all';
  }

  const activeIntake = BATCH_TO_INTAKE?.[activeCalcBatch] || '2026/2027';
  const semesters = normalizeSemesters(CURRICULUM_BY_INTAKE?.[activeIntake]);
  const store = readCheckedStore();
  const electives = Array.isArray(ELECTIVE_POOL) ? ELECTIVE_POOL : [];

  root.innerHTML = `
    <div class="epanduan-calc-shell">
      <div class="credit-summary-glass">
        <div class="credit-summary-top">
          <div>
            <h3 class="card-title">${esc(copy.calcTitle)}</h3>
            <p class="card-desc">${esc(copy.calcSub)}</p>
          </div>
          <div class="calc-batch-tabs tabs" role="tablist">
            ${CALC_BATCHES.map((b) => {
              const intake = BATCH_TO_INTAKE?.[b.batch] || '';
              const label = lang === 'ar' ? b.ar : b.en;
              const isCurrent = activeCalcBatch === b.batch;
              return `
                <button
                  type="button"
                  class="tab-btn ${isCurrent ? 'active' : ''}"
                  data-calc-batch="${esc(b.batch)}"
                  role="tab"
                  aria-selected="${isCurrent ? 'true' : 'false'}"
                >
                  ${esc(label)} (${esc(intake)})
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="credit-meter-row">
          <div class="credit-score-readout">
            <span class="credit-earned-num" id="calc-earned-credits">0</span>
            <span class="credit-total-denom">/ ${TOTAL_REQUIRED_CREDITS} ${esc(copy.crUnit)}</span>
            <span class="badge badge-gold" id="calc-progress-pct">0%</span>
          </div>
          <div class="credit-breakdown-pills">
            <span class="badge cat-badge-wu" id="calc-pill-wu">WU 0 / 18</span>
            <span class="badge cat-badge-wp" id="calc-pill-wfp">WF+WP 0 / 75</span>
            <span class="badge cat-badge-ep" id="calc-pill-epet">EP+ET 0 / 33</span>
          </div>
        </div>

        <div class="credit-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${TOTAL_REQUIRED_CREDITS}">
          <div class="credit-progress-fill" style="width:0%"></div>
        </div>

        <div class="credit-quick-actions">
          <button type="button" class="btn btn-glass btn-sm" data-quick-mark="y1">${esc(copy.markYear1)}</button>
          <button type="button" class="btn btn-glass btn-sm" data-quick-mark="y12">${esc(copy.markYear12)}</button>
          <button type="button" class="btn btn-primary btn-sm" data-quick-mark="all">${esc(copy.markAll)}</button>
          <button type="button" class="btn btn-glass btn-sm" data-quick-mark="reset">${esc(copy.resetBtn)}</button>
        </div>
      </div>

      <div class="semester-glass-grid">
        ${semesters
          .map((sem) => {
            const semTotal = sem.courses.reduce((sum, c) => sum + getCountedCredits(c), 0);
            return `
              <section class="semester-glass-box" data-semester-index="${sem.index}">
                <div class="semester-box-header">
                  <div>
                    <span class="semester-roman-tag">${esc(copy.semPrefix)} ${esc(sem.roman)}</span>
                  </div>
                  <span class="badge badge-gold" data-sem-stats="${sem.index}">0 / ${semTotal} ${esc(copy.crUnit)}</span>
                </div>

                <ul class="semester-course-list">
                  ${sem.courses
                    .map((course) => {
                      const cid = course.id || course.code;
                      const checked = isCourseChecked(store, activeIntake, cid);
                      const cat = String(course.category || 'WP').toUpperCase();
                      const displayCr = course.displayCredits ?? String(course.credits ?? 0);
                      const primaryTitle = lang === 'ar' && course.name_ar ? course.name_ar : course.name;
                      const secondaryTitle = lang === 'ar' ? course.name : course.name_ar;
                      const note = getCourseNote(course, lang);
                      return `
                        <li class="semester-course-item ${checked ? 'is-checked' : ''} ${cat === 'WH' ? 'is-wh' : ''}">
                          <label class="course-check-label">
                            <input
                              type="checkbox"
                              class="course-checkbox"
                              data-course-id="${esc(cid)}"
                              ${checked ? 'checked' : ''}
                            />
                            <div class="course-info-block">
                              <div class="course-top-pills">
                                <span class="course-code-pill">${esc(course.code)}</span>
                                <span class="badge course-cat-badge cat-badge-${esc(cat.toLowerCase())}">${esc(cat)}</span>
                                <span class="course-credit-pill">${esc(displayCr)} ${esc(copy.crUnit)}</span>
                              </div>
                              <div class="course-title-main">${esc(primaryTitle)}</div>
                              ${
                                secondaryTitle && secondaryTitle !== primaryTitle
                                  ? `<div class="course-title-sub" dir="${lang === 'ar' ? 'ltr' : 'rtl'}">${esc(secondaryTitle)}</div>`
                                  : ''
                              }
                              ${
                                note
                                  ? `<div class="course-note-tag">${esc(copy.noteLabel)}: ${esc(note)}</div>`
                                  : ''
                              }
                            </div>
                          </label>
                        </li>
                      `;
                    })
                    .join('')}
                </ul>
              </section>
            `;
          })
          .join('')}
      </div>

      ${
        electives.length
          ? `
            <details class="elective-pool-glass">
              <summary class="elective-pool-summary">
                <div>
                  <span class="card-title" style="font-size:1.02rem;">${esc(copy.electivePoolTitle)}</span>
                  <span class="card-desc" style="display:block;font-size:0.82rem;">${esc(copy.electivePoolSub)}</span>
                </div>
                <span class="badge badge-gold">${esc(electives.length)} ${esc(copy.coursesCount)}</span>
              </summary>
              <div class="elective-pool-grid">
                ${electives
                  .map((el) => {
                    const cat = String(el.category || 'EP').toUpperCase();
                    const title = lang === 'ar' && el.name_ar ? el.name_ar : el.name;
                    const sub = lang === 'ar' ? el.name : el.name_ar;
                    const cr = el.displayCredits ?? String(el.credits ?? 3);
                    return `
                      <div class="elective-pool-item">
                        <div class="course-top-pills">
                          <span class="course-code-pill">${esc(el.code)}</span>
                          <span class="badge course-cat-badge cat-badge-${esc(cat.toLowerCase())}">${esc(cat)}</span>
                          <span class="course-credit-pill">${esc(cr)} ${esc(copy.crUnit)}</span>
                        </div>
                        <div class="course-title-main">${esc(title)}</div>
                        ${sub && sub !== title ? `<div class="course-title-sub" dir="${lang === 'ar' ? 'ltr' : 'rtl'}">${esc(sub)}</div>` : ''}
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </details>
          `
          : ''
      }
    </div>
  `;

  updateSummaryAndSemesters(root, semesters, store, activeIntake, copy);

  root.querySelectorAll('[data-calc-batch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCalcBatch = btn.getAttribute('data-calc-batch') || 'Ihtiyat';
      renderCreditCalculator(ctx);
    });
  });

  root.querySelectorAll('.course-checkbox').forEach((cb) => {
    cb.addEventListener('change', () => {
      const cid = cb.getAttribute('data-course-id');
      if (!cid) return;
      const currentStore = readCheckedStore();
      setCourseChecked(currentStore, activeIntake, cid, cb.checked);
      writeCheckedStore(currentStore);
      cb.closest('.semester-course-item')?.classList.toggle('is-checked', cb.checked);
      updateSummaryAndSemesters(root, semesters, currentStore, activeIntake, copy);
    });
  });

  root.querySelectorAll('[data-quick-mark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-quick-mark');
      const currentStore = readCheckedStore();
      let maxSemIdx = -1;
      let toastMsg = copy.toastReset;

      if (mode === 'y1') {
        maxSemIdx = 1;
        toastMsg = copy.toastYear1;
      } else if (mode === 'y12') {
        maxSemIdx = 3;
        toastMsg = copy.toastYear12;
      } else if (mode === 'all') {
        maxSemIdx = 7;
        toastMsg = copy.toastAll;
      }

      semesters.forEach((sem) => {
        const shouldCheck = maxSemIdx >= 0 && sem.index <= maxSemIdx;
        sem.courses.forEach((course) => {
          const cid = course.id || course.code;
          setCourseChecked(currentStore, activeIntake, cid, shouldCheck);
        });
      });

      writeCheckedStore(currentStore);
      ctx?.showToast?.(toastMsg);
      renderCreditCalculator(ctx);
    });
  });
}

function normalizeExamBatches() {
  const src = EXAMS_BY_BATCH || {};
  return CALC_BATCHES.map((b) => {
    const raw = src[b.batch];
    const items = Array.isArray(raw) ? raw : Array.isArray(raw?.exams) ? raw.exams : [];
    return { ...b, items };
  });
}

function getExamSortValue(exam) {
  const iso = exam.isoDate || exam.iso_date || exam.iso || exam.sortDate || '';
  if (iso) {
    const ts = Date.parse(iso);
    if (!Number.isNaN(ts)) return ts;
  }
  const dateStr = String(exam.dateLabel || exam.date || exam.date_ms || '');
  const dayMatch = dateStr.match(/(\d{1,2})/);
  return dayMatch ? Number(dayMatch[1]) : 999;
}

function renderExamCards(root, ctx) {
  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const copy = COPY[lang];
  const grid = root.querySelector('.exams-grid');
  if (!grid) return;

  const q = examSearchQuery.trim().toLowerCase();
  const batches = normalizeExamBatches().filter(
    (b) => activeExamBatch === 'all' || b.batch === activeExamBatch
  );

  const cards = [];
  batches.forEach((batchMeta) => {
    const sorted = [...batchMeta.items].sort((a, b) => getExamSortValue(a) - getExamSortValue(b));
    sorted.forEach((exam) => {
      const subjectEn = exam.subject || exam.name || exam.title || '';
      const subjectAr = exam.subject_ar || exam.name_ar || exam.title_ar || '';
      const code = exam.code || exam.course_code || '';
      const dateBadge =
        lang === 'ar'
          ? exam.date_ar || exam.dateLabel || exam.date || exam.date_ms || ''
          : exam.dateLabel || exam.date_ms || exam.date || '';
      const timeText = exam.time || '';
      const venueText = exam.venue || '';

      const haystack = [batchMeta.batch, batchMeta.yearEn, subjectEn, subjectAr, code, dateBadge]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (q && !haystack.includes(q)) return;

      const batchBadgeText =
        lang === 'ar'
          ? `${batchMeta.ar} · ${batchMeta.yearAr}`
          : `${batchMeta.en} · ${batchMeta.yearEn}`;

      cards.push(`
        <article class="glass-card exam-card">
          <div class="exam-card-top">
            <span class="exam-date-pill">${esc(dateBadge)}</span>
            <span class="badge badge-gold exam-batch-badge">${esc(batchBadgeText)}</span>
          </div>
          <div class="exam-card-body">
            ${code ? `<span class="course-code-pill">${esc(code)}</span>` : ''}
            <h4 class="exam-subject-title">${esc(lang === 'ar' && subjectAr ? subjectAr : subjectEn)}</h4>
            ${
              subjectAr && subjectEn && subjectAr !== subjectEn
                ? `<div class="exam-subject-sub" dir="${lang === 'ar' ? 'ltr' : 'rtl'}">${esc(lang === 'ar' ? subjectEn : subjectAr)}</div>`
                : ''
            }
          </div>
          ${
            timeText || venueText
              ? `<div class="exam-card-meta">
                  ${timeText ? `<span>🕒 ${esc(timeText)}</span>` : ''}
                  ${venueText ? `<span>📍 ${esc(venueText)}</span>` : ''}
                </div>`
              : ''
          }
        </article>
      `);
    });
  });

  grid.innerHTML = cards.length
    ? cards.join('')
    : `<div class="glass-card" style="grid-column:1/-1;text-align:center;"><p class="card-desc">${esc(copy.noExams)}</p></div>`;
}

export function renderExamSchedule(ctx) {
  const root = document.getElementById('exams-root');
  if (!root) return;

  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const copy = COPY[lang];

  const globalBatch = ctx?.state?.selectedBatch || 'all';
  if (globalBatch !== 'all' && globalBatch !== lastSyncedExamBatch && EXAMS_BY_BATCH?.[globalBatch]) {
    activeExamBatch = globalBatch;
    lastSyncedExamBatch = globalBatch;
  } else if (globalBatch === 'all' && lastSyncedExamBatch !== 'all') {
    activeExamBatch = 'all';
    lastSyncedExamBatch = 'all';
  }

  const sessionText =
    lang === 'ar'
      ? EXAM_SESSION?.ar || EXAM_SESSION?.en || ''
      : EXAM_SESSION?.en || EXAM_SESSION?.ar || '';

  root.innerHTML = `
    <div class="exams-shell">
      <div class="exams-toolbar glass-card">
        <div class="exams-header-row">
          <div>
            <span class="badge badge-active">${esc(sessionText)}</span>
            <h3 class="card-title" style="margin-top:0.5rem;">${esc(copy.examTitle)}</h3>
          </div>
          <input
            type="search"
            id="exams-search-input"
            class="input exams-search-input"
            value="${esc(examSearchQuery)}"
            placeholder="${esc(copy.examSearchPlaceholder)}"
            aria-label="${esc(copy.examSearchPlaceholder)}"
          />
        </div>

        <div class="exams-batch-tabs tabs" role="tablist">
          <button
            type="button"
            class="tab-btn ${activeExamBatch === 'all' ? 'active' : ''}"
            data-exam-batch="all"
            role="tab"
            aria-selected="${activeExamBatch === 'all' ? 'true' : 'false'}"
          >
            ${esc(copy.allBatches)}
          </button>
          ${CALC_BATCHES.map((b) => {
            const label = lang === 'ar' ? `${b.ar} / ${b.yearAr}` : `${b.en} / ${b.yearEn}`;
            const isCurrent = activeExamBatch === b.batch;
            return `
              <button
                type="button"
                class="tab-btn ${isCurrent ? 'active' : ''}"
                data-exam-batch="${esc(b.batch)}"
                role="tab"
                aria-selected="${isCurrent ? 'true' : 'false'}"
              >
                ${esc(label)}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="exams-grid card-grid"></div>
    </div>
  `;

  root.querySelector('#exams-search-input')?.addEventListener('input', (e) => {
    examSearchQuery = e.target.value;
    renderExamCards(root, ctx);
  });

  root.querySelectorAll('[data-exam-batch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeExamBatch = btn.getAttribute('data-exam-batch') || 'all';
      root.querySelectorAll('[data-exam-batch]').forEach((b) => {
        const isCurrent = b.getAttribute('data-exam-batch') === activeExamBatch;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
      renderExamCards(root, ctx);
    });
  });

  renderExamCards(root, ctx);
}
