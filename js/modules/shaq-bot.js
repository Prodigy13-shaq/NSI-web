import { LECTURERS } from '../data/lecturers.js';
import { CURRICULUM_BY_INTAKE, BATCH_TO_INTAKE } from '../data/curriculum.js';
import { EXAMS_BY_BATCH } from '../data/exams.js';

let isOpen = false;
let latestCtx = null;

// Stores conversation turns; bot turns keep both EN & AR + jump links so syncShaqBotLanguage updates instantly
const conversation = [
  {
    id: 'greeting',
    sender: 'bot',
    kind: 'greeting',
  },
];

const QUICK_CHIPS = [
  {
    id: 'exams',
    label_en: 'Exam Schedule',
    label_ar: 'جدول الامتحانات',
    query_en: 'When are the final exams for Ihtiyat, Adraa, Qaysar, and Mansoura?',
    query_ar: 'متى مواعيد الامتحانات النهائية للدفعات؟',
  },
  {
    id: 'credits',
    label_en: '126 Credits',
    label_ar: '١٢٦ ساعة معتمدة',
    query_en: 'Explain the 126-credit graduation breakdown in ePanduan.',
    query_ar: 'اشرح توزيع ١٢٦ ساعة معتمدة للتخرج في الدليل الأكاديمي.',
  },
  {
    id: 'lecturers',
    label_en: 'NSI Lecturers',
    label_ar: 'محاضرو القسم',
    query_en: 'Who are the FPBU USIM Arabic & Islamic Literature lecturers?',
    query_ar: 'من هم محاضرو قسم اللغة العربية والأدب الإسلامي؟',
  },
  {
    id: 'vault',
    label_en: 'Vault & Upload Rules',
    label_ar: 'خزنة المذكرات والرفع',
    query_en: 'How does the Obsidian Notes & Past Year Papers Drive vault work, and who can upload?',
    query_ar: 'كيف تعمل خزنة المذكرات والامتحانات السابقة ومن يحق له الرفع؟',
  },
  {
    id: 'roles',
    label_en: 'Login & Chat Roles',
    label_ar: 'الأدوار والدردشة',
    query_en: 'What are the Student, Lecturer, and Admin roles?',
    query_ar: 'ما هي صلاحيات الطالب والمحاضر والمشرف؟',
  },
];

function defaultEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBatchExamsList(batchName) {
  const src = EXAMS_BY_BATCH?.[batchName];
  if (Array.isArray(src)) return src;
  if (Array.isArray(src?.exams)) return src.exams;
  return [];
}

function normalizeIntakeSemesters(intakeData) {
  if (!intakeData) return [];
  if (Array.isArray(intakeData)) {
    return intakeData.map((s) => (Array.isArray(s.courses) ? s.courses : Array.isArray(s) ? s : []));
  }
  if (Array.isArray(intakeData.semesters)) {
    return intakeData.semesters.map((s) => (Array.isArray(s.courses) ? s.courses : []));
  }
  return Object.values(intakeData).filter(Array.isArray);
}

function findMatchingLecturer(q) {
  const list = Array.isArray(LECTURERS) ? LECTURERS : [];
  const lower = q.toLowerCase();
  const terms = lower
    .replace(/[^\w\u0600-\u06ff\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['who', 'dr', 'prof', 'madya', 'lecturer', 'ustaz', 'the', 'and', 'for', 'are', 'about', 'من', 'هو', 'هي', 'محاضر', 'دكتور'].includes(w));

  if (!terms.length) return [];

  return list
    .map((l) => {
      const hay = [
        l.name,
        l.name_ar,
        l.role_en,
        l.role_ar,
        l.qualifications,
        Array.isArray(l.expertise_en) ? l.expertise_en.join(' ') : l.expertise_en,
        Array.isArray(l.expertise_ar) ? l.expertise_ar.join(' ') : l.expertise_ar,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      const score = terms.reduce((acc, term) => (hay.includes(term) ? acc + 1 : acc), 0);
      return { lecturer: l, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.lecturer);
}

function findCourseByCode(q) {
  const codeMatch = q.toUpperCase().match(/\b([A-Z]{3}\s?\d{4})\b/);
  if (!codeMatch) return null;
  const target = codeMatch[1].replace(/\s+/g, '');
  const intakes = Object.entries(CURRICULUM_BY_INTAKE || {});
  for (const [intake, data] of intakes) {
    const sems = normalizeIntakeSemesters(data);
    for (let i = 0; i < sems.length; i++) {
      for (const c of sems[i]) {
        if (String(c.code || '').replace(/\s+/g, '').toUpperCase() === target) {
          return { intake, semNum: i + 1, course: c };
        }
      }
    }
  }
  return null;
}

function detectBatch(q) {
  const lower = q.toLowerCase();
  if (/ihtiyat|tahun\s*1|year\s*1|احتياط|السنة الأولى|السنة 1/.test(lower)) return 'Ihtiyat';
  if (/adraa|tahun\s*2|year\s*2|عذراء|السنة الثانية|السنة 2/.test(lower)) return 'Adraa';
  if (/qaysar|tahun\s*3|year\s*3|قيصر|السنة الثالثة|السنة 3/.test(lower)) return 'Qaysar';
  if (/mansoura|tahun\s*4|year\s*4|منصورة|المنصورة|السنة الرابعة|السنة 4/.test(lower)) return 'Mansoura';
  return null;
}

function buildReply(query) {
  const q = String(query || '').trim();
  const lower = q.toLowerCase();

  // 1. Specific course code lookup
  const courseHit = findCourseByCode(q);
  if (courseHit) {
    const { intake, semNum, course } = courseHit;
    return {
      text_en: `Course ${course.code}: ${course.name} (${course.credits ?? 0} credits, category ${course.category}) — listed in Semester ${semNum} for Intake ${intake}. Check the interactive 126-credit planner in ePanduan.`,
      text_ar: `المقرر ${course.code}: ${course.name_ar || course.name} (${course.credits ?? 0} ساعات، الفئة ${course.category}) — ضمن الفصل ${semNum} لدفعة ${intake}. راجع حاسبة الساعات في الدليل الأكاديمي.`,
      links: [
        { href: '#epanduan', label_en: 'Open ePanduan', label_ar: 'فتح الدليل الأكاديمي' },
      ],
    };
  }

  // 2. Specific lecturer or general lecturer query
  const matchedLecturers = findMatchingLecturer(q);
  const asksLecturers =
    /lecturer|prof|staff|faculty|fpbu|expertise|supervisor|who|teach|specializ|adi|hishom|rosni|nurhasma|azura|khairul|amirah|norfarhana|aishah|farah|akmal|محاضر|أساتذة|دكتور|هيئة التدريس|كلية|من يدرس|تخصص|مشرف/.test(
      lower
    );
  if (matchedLecturers.length > 0 && asksLecturers) {
    const top = matchedLecturers.slice(0, 3);
    const linesEn = top
      .map(
        (l) =>
          `• ${l.name} (${l.role_en}) — ${Array.isArray(l.expertise_en) ? l.expertise_en.join(', ') : l.expertise_en || ''}${l.email ? ` · ${l.email}` : ''}`
      )
      .join('\n');
    const linesAr = top
      .map(
        (l) =>
          `• ${l.name_ar || l.name} (${l.role_ar || l.role_en}) — ${Array.isArray(l.expertise_ar) ? l.expertise_ar.join('، ') : l.expertise_ar || l.expertise_en || ''}${l.email ? ` · ${l.email}` : ''}`
      )
      .join('\n');
    return {
      text_en: `Found ${matchedLecturers.length} matching FPBU USIM lecturer(s):\n${linesEn}`,
      text_ar: `تم العثور على ${matchedLecturers.length} من محاضري الكلية:\n${linesAr}`,
      links: [
        { href: '#lecturers', label_en: 'View Lecturers Directory', label_ar: 'دليل المحاضرين' },
        { href: '#chat', label_en: 'Ask in #academic-qa', label_ar: 'اسأل في الدردشة' },
      ],
    };
  }
  if (asksLecturers) {
    const count = Array.isArray(LECTURERS) ? LECTURERS.length : 12;
    const head = (LECTURERS || []).find((l) => l.rank === 'head') || LECTURERS?.[0];
    return {
      text_en: `NSI showcases all ${count} verified FPBU USIM Arabic Language & Islamic Literature academic staff${head ? `, led by ${head.name} (${head.role_en})` : ''}. Search by name, rank, or expertise in the Lecturers section!`,
      text_ar: `يضم الدليل جميع أعضاء هيئة التدريس المعتمدين (${count} محاضراً) في برنامج اللغة العربية والأدب الإسلامي بجامعة USIM${head ? ` برئاسة ${head.name_ar || head.name}` : ''}. يمكنك البحث بالاسم أو الرتبة العلمية.`,
      links: [
        { href: '#lecturers', label_en: 'Browse All Lecturers', label_ar: 'تصفح المحاضرين' },
      ],
    };
  }

  // 3. Exam schedules (batch-specific or general)
  const batchHit = detectBatch(q);
  const asksExam = /exam|peperiksaan|jadual|final|test|januari|january|امتحان|اختبار|جدول|نهائي/.test(lower);
  if (asksExam) {
    if (batchHit) {
      const items = getBatchExamsList(batchHit);
      const summaryEn = items
        .map((ex) => `• ${ex.dateLabel || ex.date_ms || ex.date}: ${ex.subject || ex.name}`)
        .join('\n');
      const summaryAr = items
        .map((ex) => `• ${ex.date_ar || ex.dateLabel || ex.date}: ${ex.subject_ar || ex.subject || ex.name}`)
        .join('\n');
      return {
        text_en: `${batchHit} Final Exam Schedule (Sem 1 · 2026/2027):\n${summaryEn || 'Check the Exam Schedule section for live details.'}`,
        text_ar: `جدول الاختبارات النهائية لدفعة ${batchHit} (الفصل الأول ٢٠٢٦/٢٠٢٧):\n${summaryAr || 'راجع قسم جدول الامتحانات للتفاصيل.'}`,
        links: [
          { href: '#exams', label_en: 'Open Exam Schedule', label_ar: 'فتح جدول الامتحانات' },
          { href: '#notes', label_en: 'Past Year Papers Vault', label_ar: 'خزنة الامتحانات السابقة' },
        ],
      };
    }
    const counts = ['Ihtiyat', 'Adraa', 'Qaysar', 'Mansoura']
      .map((b) => `${b} (${getBatchExamsList(b).length} papers)`)
      .join(', ');
    return {
      text_en: `Semester 1 (2026/2027) final exams run from 11–27 January across all 4 cohorts: ${counts}. Mention a batch name (e.g. "Adraa exams") for exact paper dates!`,
      text_ar: `تُعقد الاختبارات النهائية للفصل الأول (٢٠٢٦/٢٠٢٧) من ١١ إلى ٢٧ يناير لجميع الدفعات الأربع (احتياط، عذراء، قيصر، المنصورة). اذكر اسم الدفعة لمعرفة مواعيد موادها بدقة!`,
      links: [
        { href: '#exams', label_en: 'View Exam Timetable', label_ar: 'عرض جدول الامتحانات' },
      ],
    };
  }

  // 4. 126-Credit / ePanduan / Curriculum
  const asksCredits = /credit|126|epanduan|panduan|graduation|curriculum|semester|wu|wf|wp|ep|et|wh|muet|ikla|ساعة|ساعات|معتمدة|١٢٦|تخرج|دليل|منهج|فصل/.test(
    lower
  );
  if (asksCredits) {
    const intake = batchHit ? BATCH_TO_INTAKE?.[batchHit] || '2026/2027' : '2026/2027';
    return {
      text_en: `USIM Bachelor of Arabic Language & Islamic Literature requires 126 counted credits across 8 semesters [19, 17, 16, 16, 17, 17, 18, 6]:\n• WU (University Compulsory): 18 credits\n• WF + WP (Faculty & Programme Core): 75 credits (32 + 43)\n• EP + ET (Electives): 33 credits (21 + 12)\n• WH courses carry 0* counted credits.\n${batchHit ? `${batchHit} follows Intake ${intake}.` : 'Supports Intakes 2026/2027 (Ihtiyat), 2025/2026 (Adraa), and 2024/2025 (Qaysar & Mansoura).'}`,
      text_ar: `يتطلب برنامج بكالوريوس اللغة العربية والأدب الإسلامي ١٢٦ ساعة معتمدة موزعة على ٨ فصول [١٩، ١٧، ١٦، ١٦، ١٧، ١٧، ١٨، ٦]:\n• متطلبات الجامعة (WU): ١٨ ساعة\n• متطلبات الكلية والبرنامج (WF+WP): ٧٥ ساعة (٣٢ + ٤٣)\n• الاختيارية (EP+ET): ٣٣ ساعة (٢١ + ١٢)\n• مقررات WH تحتسب ٠* ساعة.\n${batchHit ? `دفعة ${batchHit} تتبع خطة ${intake}.` : 'يدعم دفعات ٢٠٢٦/٢٠٢٧ و٢٠٢٥/٢٠٢٦ و٢٠٢٤/٢٠٢٥.'}`,
      links: [
        { href: '#epanduan', label_en: 'Open 126-Credit Calculator', label_ar: 'حاسبة ١٢٦ ساعة' },
      ],
    };
  }

  // 5. Obsidian Drive Vault & Admin-only Upload rules
  const asksVault = /vault|obsidian|note|past\s*year|paper|drive|upload|pdf|graph|backlink|مذكرة|مذكرات|خزنة|امتحان سابق|رفع|ملف|جوجل درايف/.test(
    lower
  );
  if (asksVault) {
    return {
      text_en: `The NSI Obsidian Vault mirrors Google Drive folders 03_Notes and 05_Past_Year_Papers with Reader View (Markdown + Backlinks + Drive PDF preview) and an interactive Graph View.\nUpload policy: Only NSI Admin accounts can upload Notes & Past Year Papers to Drive — Students and Lecturers have read-only access.`,
      text_ar: `تحاكي خزنة نادي الأدب الإسلامي نظام Obsidian وترتبط بمجلدي 03_Notes و05_Past_Year_Papers في Google Drive مع وضع القارئ (معاينة PDF وروابط خلفية) وعرض الشبكة المعرفية.\nسياسة الرفع: الرفع مقتصر على حسابات المشرفين (Admin) فقط، بينما يتمتع الطلبة والمحاضرون بصلاحية القراءة والتصفح.`,
      links: [
        { href: '#notes', label_en: 'Open Obsidian Drive Vault', label_ar: 'فتح خزنة المذكرات' },
      ],
    };
  }

  // 6. Roles, Login & Community Chat
  const asksRolesOrChat = /role|login|sign\s*in|student|lecturer|admin|chat|channel|forum|discuss|supabase|دمج|دخول|تسجيل|طالب|مشرف|دردشة|نقاش|قناة/.test(
    lower
  );
  if (asksRolesOrChat) {
    return {
      text_en: `NSI Portal supports 3 main roles:\n• Student: browse Batches, ePanduan, Exams, Vault (read-only), and join Discussion Chat.\n• Lecturer: academic discussions in #general & #academic-qa, and cohort directory access.\n• Admin: full management — upload Notes & Past Year Papers, sync Batch Demographics via Excel, approve users, and moderate chat.`,
      text_ar: `تدعم المنصة ٣ أدوار رئيسية:\n• الطالب (Student): تصفح الدفعات والدليل والامتحانات والخزنة (قراءة فقط) والمشاركة في الدردشة.\n• المحاضر (Lecturer): المشاركة في النقاشات الأكاديمية والوصول لسجل الطلبة.\n• المشرف (Admin): إدارة كاملة — رفع المذكرات والامتحانات، تحديث إحصائيات الدفعات عبر Excel، وإدارة الأعضاء والدردشة.`,
      links: [
        { href: '#chat', label_en: 'Open Discussion Room', label_ar: 'فتح غرفة النقاش' },
        { href: '#batches', label_en: 'View Batches', label_ar: 'عرض الدفعات' },
      ],
    };
  }

  // 7. Batch info fallback if user only named a batch
  if (batchHit) {
    const intake = BATCH_TO_INTAKE?.[batchHit] || '2026/2027';
    const examCount = getBatchExamsList(batchHit).length;
    return {
      text_en: `${batchHit} Cohort uses Intake ${intake} in the 126-credit ePanduan planner and currently has ${examCount} listed Semester 1 (2026/2027) final exams. You can filter the entire portal by ${batchHit} or chat in #${batchHit.toLowerCase()}!`,
      text_ar: `دفعة ${batchHit} تتبع خطة القبول ${intake} في حاسبة ١٢٦ ساعة ولديها ${examCount} اختبارات مسجلة في الفصل الأول (٢٠٢٦/٢٠٢٧). يمكنك تصفية المنصة أو النقاش في قناة #${batchHit.toLowerCase()}!`,
      links: [
        { href: '#batches', label_en: 'Batches & Demographics', label_ar: 'الدفعات والإحصائيات' },
        { href: '#exams', label_en: 'Batch Exams', label_ar: 'امتحانات الدفعة' },
        { href: '#epanduan', label_en: 'Credit Planner', label_ar: 'خطة الساعات' },
        { href: '#chat', label_en: `#${batchHit.toLowerCase()} Chat`, label_ar: 'غرفة النقاش' },
      ],
    };
  }

  // 8. Helpful default overview
  return {
    text_en: `I'm Shaq, your NSI Portal assistant! Ask me about:\n• FPBU USIM Lecturers & expertise\n• Final Exam dates (Ihtiyat, Adraa, Qaysar, Mansoura)\n• 126-credit ePanduan courses (or search a code like BAL1043)\n• Obsidian Notes & Past Year Papers Drive Vault (Admin-only upload)\n• Student, Lecturer & Admin roles and Discussion Channels`,
    text_ar: `أنا شاق، مساعدك في بوابة نادي الأدب الإسلامي! اسألني عن:\n• محاضري قسم اللغة العربية والأدب الإسلامي وتخصصاتهم\n• مواعيد الامتحانات النهائية للدفعات الأربع\n• توزيع ١٢٦ ساعة معتمدة في الدليل الأكاديمي\n• خزنة المذكرات والامتحانات السابقة (رفع المشرف فقط)\n• صلاحيات الدخول وغرف النقاش`,
    links: [
      { href: '#lecturers', label_en: 'Lecturers', label_ar: 'المحاضرون' },
      { href: '#epanduan', label_en: 'ePanduan', label_ar: 'الدليل الأكاديمي' },
      { href: '#exams', label_en: 'Exams', label_ar: 'الامتحانات' },
      { href: '#notes', label_en: 'Vault', label_ar: 'الخزنة' },
      { href: '#chat', label_en: 'Chat', label_ar: 'الدردشة' },
    ],
  };
}

function getBotStrings(lang) {
  const isAr = lang === 'ar';
  return {
    botName: isAr ? 'شاق' : 'Shaq',
    botSubtitle: isAr ? 'مساعد نادي الأدب الإسلامي الذكي' : 'NSI Academic & Vault Assistant',
    greetingText: isAr
      ? 'السلام عليكم! أنا شاق، مساعدك الذكي في بوابة نادي الأدب الإسلامي. اسألني عن المحاضرين، جدول الامتحانات، خطة ١٢٦ ساعة، أو خزنة المذكرات!'
      : 'Assalamualaikum! I am Shaq, your NSI Portal assistant. Ask me about FPBU lecturers, exam schedules, the 126-credit planner, or the Obsidian Drive Vault!',
    placeholder: isAr ? 'اسأل شاق عن أي مادة أو امتحان...' : 'Ask Shaq about lecturers, exams, credits...',
    sendLabel: isAr ? 'إرسال' : 'Send',
    toggleTitle: isAr ? 'تحدث مع شاق' : 'Ask Shaq',
  };
}

function renderBotMessages(ctx) {
  const logEl = document.getElementById('shaq-messages');
  if (!logEl) return;
  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const isAr = lang === 'ar';
  const esc = ctx?.esc || defaultEsc;
  const strings = getBotStrings(lang);

  logEl.innerHTML = conversation
    .map((entry) => {
      if (entry.sender === 'user') {
        return `<div class="shaq-msg shaq-msg-user"><div class="shaq-bubble">${esc(entry.text)}</div></div>`;
      }
      if (entry.kind === 'greeting') {
        return `
          <div class="shaq-msg shaq-msg-bot">
            <div class="shaq-bubble">
              <div class="shaq-sender-tag">${esc(strings.botName)}</div>
              <div class="shaq-text">${esc(strings.greetingText)}</div>
            </div>
          </div>
        `;
      }
      const text = isAr ? entry.text_ar : entry.text_en;
      const linksHtml = (entry.links || [])
        .map(
          (lnk) =>
            `<a href="${esc(lnk.href)}" class="shaq-jump-link" data-shaq-jump="${esc(lnk.href)}">${esc(
              isAr ? lnk.label_ar : lnk.label_en
            )} →</a>`
        )
        .join('');
      return `
        <div class="shaq-msg shaq-msg-bot">
          <div class="shaq-bubble">
            <div class="shaq-sender-tag">${esc(strings.botName)}</div>
            <div class="shaq-text">${esc(text).replace(/\n/g, '<br />')}</div>
            ${linksHtml ? `<div class="shaq-jump-row">${linksHtml}</div>` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  logEl.querySelectorAll('.shaq-jump-link, [data-shaq-jump]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('data-shaq-jump') || link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const targetId = href.slice(1);
      const activeCtx = ctx || latestCtx;
      if (typeof activeCtx?.navigateToPage === 'function') {
        e.preventDefault();
        activeCtx.navigateToPage(targetId);
        if (window.innerWidth <= 640) {
          isOpen = false;
          syncDrawerOpenState();
        }
        return;
      }
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (window.innerWidth <= 640) {
          isOpen = false;
          syncDrawerOpenState();
        }
      }
    });
  });

  requestAnimationFrame(() => {
    logEl.scrollTop = logEl.scrollHeight;
  });
}

function syncDrawerOpenState() {
  const drawer = document.getElementById('shaq-drawer');
  const fab = document.getElementById('shaq-fab');
  if (drawer) {
    drawer.classList.toggle('open', isOpen);
    drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }
  if (fab) {
    fab.classList.toggle('open', isOpen);
    fab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }
}

function submitQuery(rawQuery, ctx) {
  const q = String(rawQuery || '').trim();
  if (!q) return;
  conversation.push({
    id: 'u-' + Date.now(),
    sender: 'user',
    text: q,
  });
  const reply = buildReply(q);
  conversation.push({
    id: 'b-' + Date.now(),
    sender: 'bot',
    ...reply,
  });
  renderBotMessages(ctx);
}

export function syncShaqBotLanguage(ctx) {
  if (ctx) latestCtx = ctx;
  const activeCtx = ctx || latestCtx;
  const root = document.getElementById('shaq-bot-root');
  if (!root || !activeCtx) return;

  const lang = activeCtx.state?.lang === 'ar' ? 'ar' : 'en';
  const isAr = lang === 'ar';
  const esc = activeCtx.esc || defaultEsc;
  const strings = getBotStrings(lang);

  const fabLabel = root.querySelector('#shaq-fab-name');
  if (fabLabel) fabLabel.textContent = strings.botName;

  const fab = root.querySelector('#shaq-fab');
  if (fab) fab.setAttribute('aria-label', strings.toggleTitle);

  const titleEl = root.querySelector('#shaq-drawer-name');
  if (titleEl) titleEl.textContent = strings.botName;

  const subEl = root.querySelector('#shaq-drawer-sub');
  if (subEl) subEl.textContent = strings.botSubtitle;

  const inputEl = root.querySelector('#shaq-input');
  if (inputEl) inputEl.placeholder = strings.placeholder;

  const sendBtn = root.querySelector('#shaq-send-btn');
  if (sendBtn) sendBtn.textContent = strings.sendLabel;

  const chipsEl = root.querySelector('#shaq-quick-chips');
  if (chipsEl) {
    chipsEl.innerHTML = QUICK_CHIPS.map(
      (chip) => `
        <button type="button" class="shaq-chip" data-shaq-chip="${esc(chip.id)}">
          ${esc(isAr ? chip.label_ar : chip.label_en)}
        </button>
      `
    ).join('');

    chipsEl.querySelectorAll('[data-shaq-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chipId = btn.getAttribute('data-shaq-chip');
        const chip = QUICK_CHIPS.find((c) => c.id === chipId);
        if (!chip) return;
        const activeLang = latestCtx?.state?.lang === 'ar' ? 'ar' : 'en';
        submitQuery(activeLang === 'ar' ? chip.query_ar : chip.query_en, latestCtx);
      });
    });
  }

  renderBotMessages(activeCtx);
}

export function initShaqBot(ctx) {
  latestCtx = ctx;
  const root = document.getElementById('shaq-bot-root');
  if (!root) return;

  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  const esc = ctx?.esc || defaultEsc;
  const strings = getBotStrings(lang);

  root.innerHTML = `
    <div class="shaq-bot-shell">
      <div class="shaq-drawer" id="shaq-drawer" aria-hidden="true" role="dialog" aria-label="Shaq Assistant">
        <div class="shaq-drawer-header">
          <div class="shaq-brand">
            <span class="shaq-avatar-orb" aria-hidden="true">✦</span>
            <div>
              <div class="shaq-drawer-title" id="shaq-drawer-name">${esc(strings.botName)}</div>
              <div class="shaq-drawer-sub" id="shaq-drawer-sub">${esc(strings.botSubtitle)}</div>
            </div>
          </div>
          <button type="button" class="btn btn-glass btn-sm shaq-close-btn" id="shaq-close-btn" aria-label="Close">✕</button>
        </div>

        <div class="shaq-quick-chips" id="shaq-quick-chips"></div>

        <div class="shaq-messages" id="shaq-messages" role="log" aria-live="polite"></div>

        <form class="shaq-form" id="shaq-form">
          <input
            type="text"
            class="input shaq-input"
            id="shaq-input"
            autocomplete="off"
            maxlength="300"
            placeholder="${esc(strings.placeholder)}"
          />
          <button type="submit" class="btn btn-primary btn-sm" id="shaq-send-btn">${esc(strings.sendLabel)}</button>
        </form>
      </div>

      <button type="button" class="shaq-fab" id="shaq-fab" aria-expanded="false" aria-label="${esc(strings.toggleTitle)}">
        <span class="shaq-fab-icon" aria-hidden="true">✦</span>
        <span class="shaq-fab-name" id="shaq-fab-name">${esc(strings.botName)}</span>
      </button>
    </div>
  `;

  syncDrawerOpenState();
  syncShaqBotLanguage(ctx);

  document.getElementById('shaq-fab')?.addEventListener('click', () => {
    isOpen = !isOpen;
    syncDrawerOpenState();
    if (isOpen) {
      document.getElementById('shaq-input')?.focus();
    }
  });

  document.getElementById('shaq-close-btn')?.addEventListener('click', () => {
    isOpen = false;
    syncDrawerOpenState();
  });

  document.getElementById('shaq-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('shaq-input');
    const val = input?.value?.trim();
    if (!val) return;
    input.value = '';
    submitQuery(val, latestCtx);
  });
}
