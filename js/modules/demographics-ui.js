import { demographicsService } from '../supabase-client.js';

const BATCH_ORDER = ['Mansoura', 'Qaysar', 'Adraa', 'Ihtiyat'];

const BATCH_LABELS = {
  Mansoura: { en: 'Mansoura', ar: 'المنصورة' },
  Qaysar: { en: 'Qaysar', ar: 'قيصر' },
  Adraa: { en: 'Adraa', ar: 'عذراء' },
  Ihtiyat: { en: 'Ihtiyat', ar: 'احتياط' },
};

const COPY = {
  en: {
    title: 'Batch Gender Demographics',
    subtitle: 'Cohort distribution across Mansoura, Qaysar, Adraa, and Ihtiyat.',
    male: 'Male',
    female: 'Female',
    total: 'Total Students',
    allBatches: 'Combined All Batches',
    barTitle: 'Cohort Gender Breakdown',
    doughnutTitle: 'Gender Ratio',
    readOnlyBadge: 'Admin Excel Sync · Read-only View',
    lastUpdated: 'Last synced',
    adminPanelTitle: 'Admin Excel Sync',
    adminPanelDesc: 'Upload an .xlsx, .xls, or .csv sheet (Summary: Batch/Male/Female or Roster: Batch/Gender) to update all charts.',
    chooseFile: 'Upload Excel / CSV',
    downloadTemplate: 'Sample Template (.xlsx)',
    chartMissing: 'Chart.js is loading or unavailable.',
    xlsxMissing: 'SheetJS (XLSX) library is not loaded yet.',
    syncSuccess: 'Demographics updated from Excel!',
    templateSuccess: 'Downloaded NSI_Demographics_Template.xlsx',
    parseError: 'Could not find Batch + Male/Female or Batch + Gender columns in the uploaded sheet.',
    adminOnlyError: 'Only NSI Admin can sync demographics.',
  },
  ar: {
    title: 'إحصائيات الدفعات حسب الجنس',
    subtitle: 'توزيع الطلبة والطالبات عبر دفعات المنصورة وقيصر وعذراء واحتياط.',
    male: 'ذكور',
    female: 'إناث',
    total: 'إجمالي الطلبة',
    allBatches: 'جميع الدفعات مجتمعة',
    barTitle: 'التوزيع حسب الدفعة',
    doughnutTitle: 'نسبة الذكور والإناث',
    readOnlyBadge: 'مزامنة إكسل للمشرفين · عرض للقراءة فقط',
    lastUpdated: 'آخر تحديث',
    adminPanelTitle: 'مزامنة إكسل (للمشرفين فقط)',
    adminPanelDesc: 'ارفع ملف .xlsx أو .xls أو .csv (ملخص: Batch/Male/Female أو قائمة طلبة: Batch/Gender) لتحديث الرسوم البيانية.',
    chooseFile: 'رفع ملف Excel / CSV',
    downloadTemplate: 'نموذج Excel (.xlsx)',
    chartMissing: 'مكتبة Chart.js غير متوفرة حالياً.',
    xlsxMissing: 'مكتبة SheetJS (XLSX) غير محمّلة بعد.',
    syncSuccess: 'تم تحديث الإحصائيات من ملف Excel بنجاح!',
    templateSuccess: 'تم تنزيل ملف النموذج NSI_Demographics_Template.xlsx',
    parseError: 'تعذّر العثور على أعمدة الدفعة والذكور/الإناث أو الجنس في الملف المرفوع.',
    adminOnlyError: 'صلاحية المزامنة متاحة للمشرفين فقط.',
  },
};

let barChartInstance = null;
let doughnutChartInstance = null;
let renderGeneration = 0;

function defaultEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function destroyCharts() {
  if (barChartInstance) {
    barChartInstance.destroy();
    barChartInstance = null;
  }
  if (doughnutChartInstance) {
    doughnutChartInstance.destroy();
    doughnutChartInstance = null;
  }
}

function normalizeBatchName(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return '';
  if (s.includes('mansoura') || s.includes('منصور')) return 'Mansoura';
  if (s.includes('qaysar') || s.includes('قيصر')) return 'Qaysar';
  if (s.includes('adraa') || s.includes('عذراء')) return 'Adraa';
  if (s.includes('ihtiyat') || s.includes('احتياط')) return 'Ihtiyat';
  return '';
}

function normalizeRows(rawRows) {
  const byBatch = new Map();
  BATCH_ORDER.forEach((b) => {
    byBatch.set(b, { batch: b, male: 0, female: 0, updated_at: null, updated_by: '' });
  });

  if (Array.isArray(rawRows)) {
    rawRows.forEach((r) => {
      const b = normalizeBatchName(r?.batch);
      if (!b) return;
      byBatch.set(b, {
        batch: b,
        male: Math.max(0, Number(r.male) || 0),
        female: Math.max(0, Number(r.female) || 0),
        updated_at: r.updated_at || null,
        updated_by: r.updated_by || '',
      });
    });
  }
  return BATCH_ORDER.map((b) => byBatch.get(b));
}

function normalizeHeader(h) {
  return String(h ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

function findColumnKey(keys, matchers) {
  return keys.find((k) => {
    const norm = normalizeHeader(k);
    return matchers.some((fn) => fn(norm));
  });
}

function parseGenderValue(val) {
  const s = String(val ?? '').trim().toLowerCase();
  if (!s) return null;
  if (['m', 'male', 'l', 'lelaki', 'boy', 'man', 'ذكر', 'ذكور'].includes(s)) return 'male';
  if (['f', 'female', 'p', 'perempuan', 'girl', 'woman', 'أنثى', 'انثى', 'إناث', 'اناث'].includes(s)) return 'female';
  if (s.startsWith('lelaki') || s.startsWith('male')) return 'male';
  if (s.startsWith('perempuan') || s.startsWith('female')) return 'female';
  return null;
}

function parseDemographicsWorkbook(workbook, existingRows, user) {
  const XLSX = window.XLSX;
  if (!XLSX || !workbook?.SheetNames?.length) return null;

  const baseMap = new Map();
  normalizeRows(existingRows).forEach((r) => baseMap.set(r.batch, { ...r }));
  const now = new Date().toISOString();
  const updater = user?.email || user?.name || 'Admin';

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const jsonRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    if (!jsonRows.length) continue;

    const keys = Object.keys(jsonRows[0] || {});
    const batchKey = findColumnKey(keys, [
      (n) => n === 'batch' || n === 'kohort' || n === 'cohort' || n === 'kumpulan' || n === 'الدفعة',
      (n) => n.includes('batch') || n.includes('kohort') || n.includes('cohort'),
    ]);
    if (!batchKey) continue;

    const maleKey = findColumnKey(keys, [
      (n) => n === 'male' || n === 'lelaki' || n === 'm' || n === 'ذكور',
      (n) => n.includes('male') || n.includes('lelaki'),
    ]);
    const femaleKey = findColumnKey(keys, [
      (n) => n === 'female' || n === 'perempuan' || n === 'f' || n === 'إناث' || n === 'اناث',
      (n) => n.includes('female') || n.includes('perempuan'),
    ]);
    const genderKey = findColumnKey(keys, [
      (n) => n === 'gender' || n === 'jantina' || n === 'sex' || n === 'الجنس',
      (n) => n.includes('gender') || n.includes('jantina'),
    ]);

    if (maleKey && femaleKey) {
      let matchedAny = false;
      jsonRows.forEach((row) => {
        const batch = normalizeBatchName(row[batchKey]);
        if (!batch) return;
        matchedAny = true;
        baseMap.set(batch, {
          batch,
          male: Math.max(0, Math.round(Number(row[maleKey]) || 0)),
          female: Math.max(0, Math.round(Number(row[femaleKey]) || 0)),
          updated_at: now,
          updated_by: updater,
        });
      });
      if (matchedAny) {
        return BATCH_ORDER.map((b) => baseMap.get(b));
      }
    }

    if (genderKey) {
      const tally = new Map();
      let matchedAny = false;
      jsonRows.forEach((row) => {
        const batch = normalizeBatchName(row[batchKey]);
        const gender = parseGenderValue(row[genderKey]);
        if (!batch || !gender) return;
        matchedAny = true;
        if (!tally.has(batch)) tally.set(batch, { male: 0, female: 0 });
        tally.get(batch)[gender] += 1;
      });
      if (matchedAny) {
        tally.forEach((counts, batch) => {
          baseMap.set(batch, {
            batch,
            male: counts.male,
            female: counts.female,
            updated_at: now,
            updated_by: updater,
          });
        });
        return BATCH_ORDER.map((b) => baseMap.get(b));
      }
    }
  }

  return null;
}

function downloadSampleTemplate(currentRows) {
  const XLSX = window.XLSX;
  if (!XLSX) return false;

  const summaryData = normalizeRows(currentRows).map((r) => ({
    Batch: r.batch,
    Male: r.male,
    Female: r.female,
  }));

  const rosterData = [
    { Name: 'Ahmad Daniel', Batch: 'Mansoura', Gender: 'Male' },
    { Name: 'Nurul Aisyah', Batch: 'Mansoura', Gender: 'Female' },
    { Name: 'Muhammad Haris', Batch: 'Qaysar', Gender: 'Lelaki' },
    { Name: 'Siti Khadijah', Batch: 'Adraa', Gender: 'Perempuan' },
    { Name: 'Amirul Hakim', Batch: 'Ihtiyat', Gender: 'M' },
  ];

  const wb = XLSX.utils.book_new();
  const wsSummary = XLSX.utils.json_to_sheet(summaryData);
  const wsRoster = XLSX.utils.json_to_sheet(rosterData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary_Format');
  XLSX.utils.book_append_sheet(wb, wsRoster, 'Roster_Example');
  XLSX.writeFile(wb, 'NSI_Demographics_Template.xlsx');
  return true;
}

function getChartThemePalette(theme) {
  const isLight = theme === 'light';
  return {
    text: isLight ? '#121826' : '#F8FAFC',
    secondary: isLight ? '#475569' : '#94a3b8',
    grid: isLight ? 'rgba(18, 24, 38, 0.09)' : 'rgba(148, 163, 184, 0.14)',
    tooltipBg: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 23, 42, 0.96)',
    tooltipBorder: isLight ? 'rgba(108, 99, 255, 0.28)' : 'rgba(46, 196, 182, 0.35)',
    doughnutBorder: isLight ? '#F8FAFC' : '#121826',
  };
}

function mountCharts(root, rows, ctx) {
  const ChartCtor = window.Chart;
  const barCanvas = root.querySelector('#demographics-bar-chart');
  const doughnutCanvas = root.querySelector('#demographics-doughnut-chart');

  if (!ChartCtor || !barCanvas || !doughnutCanvas) return;

  destroyCharts();
  ChartCtor.getChart?.(barCanvas)?.destroy();
  ChartCtor.getChart?.(doughnutCanvas)?.destroy();

  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const copy = COPY[lang];
  const palette = getChartThemePalette(ctx?.state?.theme);
  const selectedBatch = ctx?.state?.selectedBatch || 'all';

  const labels = rows.map((r) => BATCH_LABELS[r.batch]?.[lang] || r.batch);
  const maleCounts = rows.map((r) => r.male);
  const femaleCounts = rows.map((r) => r.female);

  barChartInstance = new ChartCtor(barCanvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: copy.male,
          data: maleCounts,
          backgroundColor: 'rgba(108, 99, 255, 0.85)',
          borderColor: '#6C63FF',
          borderWidth: 1.5,
          borderRadius: 8,
          barPercentage: 0.72,
          categoryPercentage: 0.68,
        },
        {
          label: copy.female,
          data: femaleCounts,
          backgroundColor: 'rgba(46, 196, 182, 0.85)',
          borderColor: '#2EC4B6',
          borderWidth: 1.5,
          borderRadius: 8,
          barPercentage: 0.72,
          categoryPercentage: 0.68,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: palette.text,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            font: { size: 12, weight: '600' },
          },
        },
        tooltip: {
          backgroundColor: palette.tooltipBg,
          titleColor: palette.text,
          bodyColor: palette.secondary,
          borderColor: palette.tooltipBorder,
          borderWidth: 1,
          padding: 10,
        },
      },
      scales: {
        x: {
          ticks: { color: palette.text, font: { size: 12, weight: '600' } },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: palette.secondary,
            precision: 0,
            font: { size: 11 },
          },
          grid: { color: palette.grid },
        },
      },
    },
  });

  const activeRow =
    selectedBatch !== 'all'
      ? rows.find((r) => r.batch === selectedBatch)
      : null;

  const focusMale = activeRow
    ? activeRow.male
    : rows.reduce((sum, r) => sum + r.male, 0);
  const focusFemale = activeRow
    ? activeRow.female
    : rows.reduce((sum, r) => sum + r.female, 0);

  doughnutChartInstance = new ChartCtor(doughnutCanvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: [copy.male, copy.female],
      datasets: [
        {
          data: [focusMale, focusFemale],
          backgroundColor: ['#6C63FF', '#2EC4B6'],
          borderColor: palette.doughnutBorder,
          borderWidth: 3,
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '64%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: palette.text,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            font: { size: 12, weight: '600' },
          },
        },
        tooltip: {
          backgroundColor: palette.tooltipBg,
          titleColor: palette.text,
          bodyColor: palette.secondary,
          borderColor: palette.tooltipBorder,
          borderWidth: 1,
          padding: 10,
        },
      },
    },
  });
}

export async function renderDemographics(ctx) {
  const root = document.getElementById('batch-demographics-root');
  if (!root) return;

  const myGen = ++renderGeneration;
  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const copy = COPY[lang];
  const isAdmin = ctx?.state?.user?.role === 'admin';
  const selectedBatch = ctx?.state?.selectedBatch || 'all';

  let rawRows = [];
  try {
    rawRows = await demographicsService.fetchDemographics();
  } catch (err) {
    rawRows = [];
  }
  if (myGen !== renderGeneration) return;

  const rows = normalizeRows(rawRows);
  const activeRow = selectedBatch !== 'all' ? rows.find((r) => r.batch === selectedBatch) : null;

  const totalMale = activeRow ? activeRow.male : rows.reduce((s, r) => s + r.male, 0);
  const totalFemale = activeRow ? activeRow.female : rows.reduce((s, r) => s + r.female, 0);
  const grandTotal = totalMale + totalFemale;
  const malePct = grandTotal ? Math.round((totalMale / grandTotal) * 100) : 0;
  const femalePct = grandTotal ? 100 - malePct : 0;

  const focusBatchLabel = activeRow
    ? BATCH_LABELS[activeRow.batch]?.[lang] || activeRow.batch
    : copy.allBatches;

  const latestSync = rows
    .map((r) => r.updated_at)
    .filter(Boolean)
    .sort()
    .pop();

  destroyCharts();

  root.innerHTML = `
    <div class="demographics-panel glass-card">
      <div class="demographics-header">
        <div>
          <h3 class="card-title">${esc(copy.title)}</h3>
          <p class="card-desc">${esc(copy.subtitle)}</p>
        </div>
        <div class="demographics-summary-pills">
          <span class="demo-stat-pill demo-stat-male">
            <span class="demo-dot" style="background:#6C63FF;"></span>
            <span>${esc(copy.male)}: <strong>${esc(totalMale)}</strong> (${esc(malePct)}%)</span>
          </span>
          <span class="demo-stat-pill demo-stat-female">
            <span class="demo-dot" style="background:#2EC4B6;"></span>
            <span>${esc(copy.female)}: <strong>${esc(totalFemale)}</strong> (${esc(femalePct)}%)</span>
          </span>
          <span class="demo-stat-pill demo-stat-total">
            <span>${esc(copy.total)} (${esc(focusBatchLabel)}): <strong>${esc(grandTotal)}</strong></span>
          </span>
        </div>
      </div>

      <div class="demographics-charts-grid">
        <div class="demographics-chart-card">
          <div class="demographics-chart-head">
            <span>${esc(copy.barTitle)}</span>
            <span class="badge badge-gold">${esc(BATCH_ORDER.length)} Cohorts</span>
          </div>
          <div class="demographics-canvas-wrap">
            ${
              window.Chart
                ? '<canvas id="demographics-bar-chart" aria-label="Grouped Bar Chart"></canvas>'
                : `<p class="card-desc">${esc(copy.chartMissing)}</p>`
            }
          </div>
        </div>

        <div class="demographics-chart-card">
          <div class="demographics-chart-head">
            <span>${esc(copy.doughnutTitle)}</span>
            <span class="badge badge-active">${esc(focusBatchLabel)}</span>
          </div>
          <div class="demographics-canvas-wrap">
            ${
              window.Chart
                ? '<canvas id="demographics-doughnut-chart" aria-label="Gender Ratio Doughnut Chart"></canvas>'
                : `<p class="card-desc">${esc(copy.chartMissing)}</p>`
            }
          </div>
        </div>
      </div>

      <div class="demographics-sync-footer">
        ${
          isAdmin
            ? `
              <div class="demographics-admin-upload">
                <div class="demographics-admin-copy">
                  <span class="badge badge-gold">${esc(copy.adminPanelTitle)}</span>
                  <span class="card-desc">${esc(copy.adminPanelDesc)}</span>
                </div>
                <div class="demographics-admin-actions">
                  <label class="btn btn-primary btn-sm demographics-upload-label" for="demographics-excel-input">
                    📊 ${esc(copy.chooseFile)}
                  </label>
                  <input
                    id="demographics-excel-input"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    class="hidden"
                  />
                  <button type="button" class="btn btn-glass btn-sm" id="demographics-template-btn">
                    ⬇ ${esc(copy.downloadTemplate)}
                  </button>
                </div>
              </div>
            `
            : `
              <div class="demographics-readonly-bar">
                <span class="badge demographics-readonly-badge">${esc(copy.readOnlyBadge)}</span>
                ${
                  latestSync
                    ? `<span class="card-desc" style="font-family:var(--font-mono);font-size:0.74rem;">${esc(copy.lastUpdated)}: ${esc(String(latestSync).slice(0, 10))}</span>`
                    : ''
                }
              </div>
            `
        }
      </div>
    </div>
  `;

  mountCharts(root, rows, ctx);

  if (isAdmin) {
    root.querySelector('#demographics-template-btn')?.addEventListener('click', () => {
      if (!window.XLSX) {
        ctx?.showToast?.(copy.xlsxMissing);
        return;
      }
      if (downloadSampleTemplate(rows)) {
        ctx?.showToast?.(copy.templateSuccess);
      }
    });

    root.querySelector('#demographics-excel-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!window.XLSX) {
        ctx?.showToast?.(copy.xlsxMissing);
        e.target.value = '';
        return;
      }
      if (ctx?.state?.user?.role !== 'admin') {
        ctx?.showToast?.(copy.adminOnlyError);
        e.target.value = '';
        return;
      }

      try {
        const buffer = await file.arrayBuffer();
        const workbook = window.XLSX.read(new Uint8Array(buffer), { type: 'array' });
        const parsedRows = parseDemographicsWorkbook(workbook, rows, ctx.state.user);

        if (!parsedRows) {
          ctx?.showToast?.(copy.parseError);
          e.target.value = '';
          return;
        }

        await demographicsService.saveDemographics(parsedRows, ctx.state.user);
        ctx?.showToast?.(copy.syncSuccess);
        ctx?.onDataChanged?.({ demographics: parsedRows });
        await renderDemographics(ctx);
      } catch (err) {
        ctx?.showToast?.(err?.message || copy.parseError);
      } finally {
        e.target.value = '';
      }
    });
  }
}
