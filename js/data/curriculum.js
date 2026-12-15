/**
 * USIM FPBU ePanduan Curriculum — STRICTLY ONLY:
 * Program Ijazah Sarjana Muda Bahasa Arab dan Kesusasteraan Islam dengan Kepujian
 * Total Credits: 126 (Sem I=19, II=17, III=16, IV=16, V=17, VI=17, VII=18, VIII=6)
 * Category Breakdown: WU=18, WF+WP=75 (WF=32, WP=43), EP+ET=33 (EP=21, ET=12)
 */

export const BATCH_TO_INTAKE = {
  Ihtiyat: '2026/2027',
  Adraa: '2025/2026',
  Qaysar: '2024/2025',
  Mansoura: '2024/2025',
};

export const CREDIT_REQUIREMENTS = {
  total: 126,
  wu: 18,
  wf: 32,
  wp: 43,
  wf_wp: 75,
  ep: 21,
  et: 12,
  ep_et: 33,
};

const course = (id, code, name, name_ar, category, credits, opts = {}) => ({
  id,
  code,
  name,
  name_ar,
  category,
  credits: category === 'WH' || opts.counted === false ? 0 : credits,
  displayCredits: opts.displayCredits ?? (category === 'WH' ? '0*' : String(credits)),
  counted: opts.counted ?? category !== 'WH',
  ...(opts.note ? { note: opts.note } : {}),
});

function buildCurriculum({
  intake,
  batches,
  sem1,
  sem2,
  sem3,
  sem4,
  sem5,
  sem6,
  sem7,
  sem8,
}) {
  return {
    intake,
    batches,
    program_en: 'Bachelor of Arabic Language and Islamic Literature with Honours',
    program_ms: 'Ijazah Sarjana Muda Bahasa Arab dan Kesusasteraan Islam dengan Kepujian',
    program_ar: 'بكالوريوس اللغة العربية والأدب الإسلامي مع مرتبة الشرف',
    totalCredits: 126,
    breakdown: { WU: 18, WF: 32, WP: 43, EP: 21, ET: 12 },
    semesters: [
      { sem: 1, roman: 'I', label_en: 'Semester I', label_ar: 'الفصل الأول', year: 1, totalCredits: 19, courses: sem1 },
      { sem: 2, roman: 'II', label_en: 'Semester II', label_ar: 'الفصل الثاني', year: 1, totalCredits: 17, courses: sem2 },
      { sem: 3, roman: 'III', label_en: 'Semester III', label_ar: 'الفصل الثالث', year: 2, totalCredits: 16, courses: sem3 },
      { sem: 4, roman: 'IV', label_en: 'Semester IV', label_ar: 'الفصل الرابع', year: 2, totalCredits: 16, courses: sem4 },
      { sem: 5, roman: 'V', label_en: 'Semester V', label_ar: 'الفصل الخامس', year: 3, totalCredits: 17, courses: sem5 },
      { sem: 6, roman: 'VI', label_en: 'Semester VI', label_ar: 'الفصل السادس', year: 3, totalCredits: 17, courses: sem6 },
      { sem: 7, roman: 'VII', label_en: 'Semester VII', label_ar: 'الفصل السابع', year: 4, totalCredits: 18, courses: sem7 },
      { sem: 8, roman: 'VIII', label_en: 'Semester VIII', label_ar: 'الفصل الثامن', year: 4, totalCredits: 6, courses: sem8 },
    ],
  };
}

const SHARED_SEM_5_NEW = [
  course('s5-isi1012', 'ISI1012', 'Penghantar Sains Islam', 'مقدمة العلوم الإسلامية', 'WF', 2),
  course('s5-bap3173', 'BAP3173', 'Metodologi Penyelidikan', 'مناهج البحث العلمي', 'WP', 3),
  course('s5-bas3513', 'BAS3513', 'Fiqh Bahasa', 'فقه اللغة', 'WF', 3),
  course('s5-bas3623', 'BAS3623', 'Sastera Abbasi', 'الأدب العباسي', 'WP', 3),
  course('s5-bas3703', 'BAS3703', 'Metode Kesusasteraan Islam', 'مناهج الأدب الإسلامي', 'WP', 3),
  course('s5-ep1', 'EP-I', 'Elektif Program I (cth. Sastera Islam Era Andalus & Fatimi / Bahasa Asing)', 'المقرر الاختياري للبرنامج ١', 'EP', 3),
];

const SHARED_SEM_6_NEW = [
  course('s6-bap3083', 'BAP3083', 'Penulisan Akademik & Seminar Kesusasteraan Islam', 'الكتابة الأكاديمية وندوة الأدب الإسلامي', 'WP', 3),
  course('s6-bas3652', 'BAS3652', 'Kemahiran Penulisan Kreatif & Wacana', 'مهارات الكتابة الإبداعية والخطاب', 'WP', 2),
  course('s6-ep2', 'EP-II', 'Elektif Program II', 'المقرر الاختياري للبرنامج ٢', 'EP', 3),
  course('s6-ep3', 'EP-III', 'Elektif Program III', 'المقرر الاختياري للبرنامج ٣', 'EP', 3),
  course('s6-ep4', 'EP-IV', 'Elektif Program IV', 'المقرر الاختياري للبرنامج ٤', 'EP', 3),
  course('s6-et4', 'XXX0000', 'Elektif Teras / Terbuka IV', 'المقرر الاختياري الأساسي ٤', 'ET', 3),
];

const SHARED_SEM_7_NEW = [
  course('s7-bap4263', 'BAP4263', 'Projek Ilmiah', 'مشروع البحث العلمي', 'WP', 3),
  course('s7-bas4813', 'BAS4813', 'Stilistik Hadis', 'الأسلوبية في الحديث النبوي', 'WP', 3),
  course('s7-bas4633', 'BAS4633', 'Sastera Melayu Islam', 'الأدب الملايوي الإسلامي', 'WP', 3),
  course('s7-ep5', 'BAS4653 / EP-V', 'Kesusasteraan Islam Masyarakat Dunia / Elektif Program V', 'الأدب الإسلامي العالمي / اختياري ٥', 'EP', 3),
  course('s7-ep6', 'EP-VI', 'Elektif Program VI', 'المقرر الاختياري للبرنامج ٦', 'EP', 3),
  course('s7-ep7', 'EP-VII', 'Elektif Program VII', 'المقرر الاختياري للبرنامج ٧', 'EP', 3),
];

const SHARED_SEM_8_NEW = [
  course('s8-baz4276', 'BAZ4276', 'Latihan Industri', 'التدريب الصناعي', 'WP', 6),
];

export const CURRICULUM_BY_INTAKE = {
  '2026/2027': buildCurriculum({
    intake: '2026/2027',
    batches: ['Ihtiyat'],
    sem1: [
      course('s1-bak1012', 'BAK1012', 'Bahasa Arab I (Pra-syarat)', 'اللغة العربية ١ (تمهيدي)', 'WH', 0, {
        note: 'WH (0*): Bergantung kepada keputusan IKLA / IKLA placement prerequisite.',
      }),
      course('s1-bik1012', 'BIK1012 / BIP2012', 'Bahasa Inggeris I / Kemahiran Am Bahasa Inggeris', 'اللغة الإنجليزية ١', 'WH', 0, {
        note: 'WH (0*): Bergantung kepada keputusan MUET / MUET-dependent prerequisite.',
      }),
      course('s1-bak1022', 'BAK1022 / BAK1032 / BAK2042', 'Bahasa Arab II / III / IV', 'اللغة العربية ٢ / ٣ / ٤', 'WU', 2, {
        note: 'Penempatan kursus mengikut keputusan IKLA.',
      }),
      course('s1-bik1032', 'BIK1032 / BIK2042', 'Bahasa Inggeris III / IV', 'اللغة الإنجليزية ٣ / ٤', 'WU', 2, {
        note: 'Penempatan kursus mengikut tahap MUET.',
      }),
      course('s1-kokurikulum', 'C######', 'Kokurikulum', 'الأنشطة اللاصفية', 'WU', 2),
      course('s1-qqq1081', 'QQQ1081', 'Hafazan Surah Pilihan I', 'حفظ السور المختارة ١', 'WP', 1),
      course('s1-sks1362', 'SKS1362', 'Teknologi Maklumat dan Komunikasi (ICT)', 'تكنولوجيا المعلومات والاتصالات', 'WF', 2),
      course('s1-uby1022', 'UBY1022 / UTC1032', 'Bahasa Melayu Komunikasi / Aspirasi Negara Bangsa', 'تطلعات الدولة والأمة', 'WU', 2),
      course('s1-bal1013', 'BAL1013', 'Saraf I', 'الصرف ١', 'WF', 3),
      course('s1-bal1043', 'BAL1043', 'Nahu I', 'النحو ١', 'WF', 3),
      course('s1-uti1022', 'UTI1022', 'Al-Dirasat al-Islamiyyah I', 'الدراسات الإسلامية ١', 'WU', 2),
    ],
    sem2: [
      course('s2-bak1032', 'BAK1032 / BAK2042', 'Bahasa Arab III / IV', 'اللغة العربية ٣ / ٤', 'WU', 2),
      course('s2-bik2042', 'BIK2042 / BIP2012', 'Bahasa Inggeris IV / Kemahiran Am', 'اللغة الإنجليزية ٤', 'WU', 2),
      course('s2-qqq1091', 'QQQ1091', 'Hafazan Surah Pilihan II', 'حفظ السور المختارة ٢', 'WP', 1),
      course('s2-bal1023', 'BAL1023', 'Saraf II', 'الصرف ٢', 'WF', 3),
      course('s2-bal1053', 'BAL1053', 'Nahu II', 'النحو ٢', 'WF', 3),
      course('s2-uti1032', 'UTI1032', 'Al-Dirasat al-Islamiyyah II', 'الدراسات الإسلامية ٢', 'WU', 2),
      course('s2-utc1022', 'UTC1022', 'Penghayatan Etika dan Peradaban / Falsafah & Isu Semasa', 'الأخلاق والحضارة', 'WU', 2),
      course('s2-utd1022', 'UTD1022', 'Akidah dan Tasawwuf (Elektif Teras)', 'العقيدة والتصوف', 'ET', 2),
    ],
    sem3: [
      course('s3-bam3032', 'BAM3032', 'Bahasa Arab Sains Sosial', 'اللغة العربية للعلوم الاجتماعية', 'WF', 2),
      course('s3-bal2063', 'BAL2063', 'Nahu III', 'النحو ٣', 'WF', 3),
      course('s3-bal2083', 'BAL2083', 'Perkamusan Arab', 'صناعة المعجم العربي', 'WF', 3),
      course('s3-bas2503', 'BAS2503', 'Balaghah I', 'البلاغة ١', 'WP', 3),
      course('s3-bas2603', 'BAS2603', 'Sastera Jahiliyyah', 'الأدب الجاهلي', 'WP', 3),
      course('s3-et1', 'XXX0000', 'Elektif Teras I', 'المقرر الاختياري الأساسي ١', 'ET', 2),
    ],
    sem4: [
      course('s4-bak2042', 'BAK2042 / BAM3032', 'Bahasa Arab Lanjutan', 'اللغة العربية المتقدمة', 'WF', 2),
      course('s4-et2', 'UTD2052 / UTF1032', 'Elektif Teras II', 'المقرر الاختياري الأساسي ٢', 'ET', 2),
      course('s4-bal4093', 'BAL4093', 'Nahu Gunaan II', 'النحو التطبيقي ٢', 'WF', 3),
      course('s4-bas2513', 'BAS2513', 'Balaghah II', 'البلاغة ٢', 'WP', 3),
      course('s4-bas2613', 'BAS2613', 'Sastera Awal Islam & Umawi', 'أدب صدر الإسلام والعصر الأموي', 'WP', 3),
      course('s4-et3', 'XXX0000', 'Elektif Teras III', 'المقرر الاختياري الأساسي ٣', 'ET', 3),
    ],
    sem5: SHARED_SEM_5_NEW,
    sem6: SHARED_SEM_6_NEW,
    sem7: SHARED_SEM_7_NEW,
    sem8: SHARED_SEM_8_NEW,
  }),

  '2025/2026': buildCurriculum({
    intake: '2025/2026',
    batches: ['Adraa'],
    sem1: [
      course('s1-bak1012', 'BAK1012', 'Bahasa Arab I (Pra-syarat)', 'اللغة العربية ١ (تمهيدي)', 'WH', 0, {
        note: 'WH (0*): Bergantung kepada keputusan IKLA.',
      }),
      course('s1-bik1012', 'BIK1012 / BIP2012', 'Bahasa Inggeris I / Kemahiran Am', 'اللغة الإنجليزية ١', 'WH', 0, {
        note: 'WH (0*): Bergantung kepada keputusan MUET.',
      }),
      course('s1-bak1022', 'BAK1022 / BAK1032 / BAK2042', 'Bahasa Arab II / III / IV', 'اللغة العربية ٢ / ٣ / ٤', 'WU', 2),
      course('s1-bik1032', 'BIK1032 / BIK2042', 'Bahasa Inggeris III / IV', 'اللغة الإنجليزية ٣ / ٤', 'WU', 2),
      course('s1-kokurikulum', 'C######', 'Kokurikulum', 'الأنشطة اللاصفية', 'WU', 2),
      course('s1-qqq1081', 'QQQ1081', 'Hafazan Surah Pilihan I', 'حفظ السور المختارة ١', 'WP', 1),
      course('s1-sks1362', 'SKS1362', 'Teknologi Maklumat dan Komunikasi (ICT)', 'تكنولوجيا المعلومات والاتصالات', 'WF', 2),
      course('s1-uby1022', 'UBY1022 / UTC1032', 'Bahasa Melayu Komunikasi / Aspirasi Negara Bangsa', 'تطلعات الدولة والأمة', 'WU', 2),
      course('s1-bal1013', 'BAL1013', 'Saraf I', 'الصرف ١', 'WF', 3),
      course('s1-bal1043', 'BAL1043', 'Nahu I', 'النحو ١', 'WF', 3),
      course('s1-uti1022', 'UTI1022', 'Al-Dirasat al-Islamiyyah I', 'الدراسات الإسلامية ١', 'WU', 2),
    ],
    sem2: [
      course('s2-bak1032', 'BAK1032 / BAK2042', 'Bahasa Arab III / IV', 'اللغة العربية ٣ / ٤', 'WU', 2),
      course('s2-bik2042', 'BIK2042 / BIP2012', 'Bahasa Inggeris IV / Kemahiran Am', 'اللغة الإنجليزية ٤', 'WU', 2),
      course('s2-qqq1091', 'QQQ1091', 'Hafazan Surah Pilihan II', 'حفظ السور المختارة ٢', 'WP', 1),
      course('s2-bal1023', 'BAL1023', 'Saraf II', 'الصرف ٢', 'WF', 3),
      course('s2-bal1053', 'BAL1053', 'Nahu II', 'النحو ٢', 'WF', 3),
      course('s2-uti1032', 'UTI1032', 'Al-Dirasat al-Islamiyyah II', 'الدراسات الإسلامية ٢', 'WU', 2),
      course('s2-utc1022', 'UTC1022', 'Penghayatan Etika dan Peradaban', 'الأخلاق والحضارة', 'WU', 2),
      course('s2-utd1022', 'UTD1022', 'Akidah dan Tasawwuf (Elektif Teras)', 'العقيدة والتصوف', 'ET', 2),
    ],
    sem3: [
      course('s3-english-muet', 'BIK1032 / BIK2042*', 'Bahasa Inggeris* (MUET-dependent)', 'اللغة الإنجليزية* (حسب اختبار MUET)', 'WH', 0, {
        counted: false,
        displayCredits: '0*',
        note: 'MUET-dependent conditional slot (*): counted within University English requirement.',
      }),
      course('s3-arabic', 'BAM3032 / BAK2042', 'Bahasa Arab Sains Sosial', 'اللغة العربية للعلوم الاجتماعية', 'WF', 2),
      course('s3-bal2063', 'BAL2063', 'Nahu III', 'النحو ٣', 'WF', 3),
      course('s3-bal2083', 'BAL2083', 'Perkamusan Arab', 'صناعة المعجم العربي', 'WF', 3),
      course('s3-bas2503', 'BAS2503', 'Balaghah I', 'البلاغة ١', 'WP', 3),
      course('s3-bas2603', 'BAS2603', 'Sastera Jahiliyyah', 'الأدب الجاهلي', 'WP', 3),
      course('s3-et1', 'XXX0000', 'Elektif I (Elektif Teras)', 'المقرر الاختياري الأساسي ١', 'ET', 2),
    ],
    sem4: [
      course('s4-bam3032', 'BAM3032**', 'Bahasa Arab Sains Sosial / Lanjutan**', 'اللغة العربية للعلوم الاجتماعية**', 'WF', 2, {
        note: 'IKLA-dependent (**): bergantung kepada pencapaian ujian penempatan IKLA.',
      }),
      course('s4-et2', 'UTD2052 / UTF1032', 'Elektif Teras II', 'المقرر الاختياري الأساسي ٢', 'ET', 2),
      course('s4-bal4093', 'BAL4093', 'Nahu Gunaan II', 'النحو التطبيقي ٢', 'WF', 3),
      course('s4-bas2513', 'BAS2513', 'Balaghah II', 'البلاغة ٢', 'WP', 3),
      course('s4-bas2613', 'BAS2613', 'Sastera Awal Islam & Umawi', 'أدب صدر الإسلام والعصر الأموي', 'WP', 3),
      course('s4-et3', 'XXX0000', 'Elektif Teras III', 'المقرر الاختياري الأساسي ٣', 'ET', 3),
    ],
    sem5: SHARED_SEM_5_NEW,
    sem6: SHARED_SEM_6_NEW,
    sem7: SHARED_SEM_7_NEW,
    sem8: SHARED_SEM_8_NEW,
  }),

  '2024/2025': buildCurriculum({
    intake: '2024/2025',
    batches: ['Qaysar', 'Mansoura'],
    sem1: [
      course('s1-bua1012', 'BUA1012', 'Bahasa Arab Asas (Pra-syarat)', 'اللغة العربية الأساسية (تمهيدي)', 'WH', 0, {
        note: 'WH (0*): Kursus pra-syarat mengikut keputusan IKLA.',
      }),
      course('s1-bip1012', 'BIP1012 / BIP2012', 'Kemahiran Am Bahasa Inggeris', 'المهارات العامة للغة الإنجليزية', 'WH', 0, {
        note: 'WH (0*): Bergantung kepada keputusan MUET.',
      }),
      course('s1-bak1022', 'BAK1022 / BAK1032 / BAK2042', 'Bahasa Arab II / III / IV', 'اللغة العربية ٢ / ٣ / ٤', 'WU', 2),
      course('s1-bik1032', 'BIK1032 / BIK2042', 'Bahasa Inggeris III / IV', 'اللغة الإنجليزية ٣ / ٤', 'WU', 2),
      course('s1-kokurikulum', 'C######', 'Kokurikulum', 'الأنشطة اللاصفية', 'WU', 2),
      course('s1-qqq1081', 'QQQ1081', 'Hafazan Surah Pilihan I', 'حفظ السور المختارة ١', 'WP', 1),
      course('s1-sks1362', 'SKS1362', 'Teknologi Maklumat dan Komunikasi (ICT)', 'تكنولوجيا المعلومات والاتصالات', 'WF', 2),
      course('s1-ute1012', 'UTE1012', 'Hubungan Etnik / Aspirasi Negara', 'العلاقات العرقية / تطلعات الأمة', 'WU', 2),
      course('s1-bal1013', 'BAL1013', 'Saraf I', 'الصرف ١', 'WF', 3),
      course('s1-bal1043', 'BAL1043', 'Nahu I', 'النحو ١', 'WF', 3),
      course('s1-uti1022', 'UTI1022', 'Al-Dirasat al-Islamiyyah I', 'الدراسات الإسلامية ١', 'WU', 2),
    ],
    sem2: [
      course('s2-bak1032', 'BAK1032 / BAK2042', 'Bahasa Arab III / IV', 'اللغة العربية ٣ / ٤', 'WU', 2),
      course('s2-bik2042', 'BIK2042 / BIP2012', 'Bahasa Inggeris IV / Kemahiran Am', 'اللغة الإنجليزية ٤', 'WU', 2),
      course('s2-qqq1091', 'QQQ1091', 'Hafazan Surah Pilihan II', 'حفظ السور المختارة ٢', 'WP', 1),
      course('s2-bal1023', 'BAL1023', 'Saraf II', 'الصرف ٢', 'WF', 3),
      course('s2-bal1053', 'BAL1053', 'Nahu II', 'النحو ٢', 'WF', 3),
      course('s2-uti1032', 'UTI1032', 'Al-Dirasat al-Islamiyyah II', 'الدراسات الإسلامية ٢', 'WU', 2),
      course('s2-utc1022', 'UTC1022', 'Penghayatan Etika dan Peradaban', 'الأخلاق والحضارة', 'WU', 2),
      course('s2-utd1022', 'UTD1022', 'Akidah dan Tasawwuf (Elektif Teras)', 'العقيدة والتصوف', 'ET', 2),
    ],
    sem3: [
      course('s3-bam3032', 'BAM3032 / BAK2042', 'Bahasa Arab Sains Sosial', 'اللغة العربية للعلوم الاجتماعية', 'WF', 2),
      course('s3-bal2063', 'BAL2063', 'Nahu III', 'النحو ٣', 'WF', 3),
      course('s3-bal2083', 'BAL2083', 'Perkamusan Arab', 'صناعة المعجم العربي', 'WF', 3),
      course('s3-bas2503', 'BAS2503', 'Balaghah I', 'البلاغة ١', 'WP', 3),
      course('s3-bas2603', 'BAS2603', 'Sastera Jahiliyyah', 'الأدب الجاهلي', 'WP', 3),
      course('s3-xxx-et2', 'XXX0000', 'Elektif Teras I', 'المقرر الاختياري الأساسي ١', 'ET', 2),
    ],
    sem4: [
      course('s4-bam3032', 'BAM3032 / BAK2042', 'Bahasa Arab Lanjutan', 'اللغة العربية المتقدمة', 'WF', 2),
      course('s4-et2', 'UTD2052 / UTF1032', 'Elektif Teras II', 'المقرر الاختياري الأساسي ٢', 'ET', 2),
      course('s4-bal4093', 'BAL4093', 'Nahu Gunaan II', 'النحو التطبيقي ٢', 'WF', 3),
      course('s4-bas2513', 'BAS2513', 'Balaghah II', 'البلاغة ٢', 'WP', 3),
      course('s4-bas2613', 'BAS2613', 'Sastera Awal Islam & Umawi', 'أدب صدر الإسلام والعصر الأموي', 'WP', 3),
      course('s4-xxx-et3', 'XXX0000', 'Elektif Teras III', 'المقرر الاختياري الأساسي ٣', 'ET', 3),
    ],
    sem5: [
      course('s5-isi1012', 'ISI1012', 'Penghantar Sains Islam', 'مقدمة العلوم الإسلامية', 'WF', 2),
      course('s5-bap3072', 'BAP3072', 'Metodologi Penyelidikan', 'مناهج البحث العلمي', 'WP', 3, {
        note: 'Kod ambilan 2024/2025 (3 jam kredit terkira dalam struktur kurikulum 126 kredit).',
      }),
      course('s5-bas3513', 'BAS3513', 'Fiqh Bahasa', 'فقه اللغة', 'WF', 3),
      course('s5-bas3623', 'BAS3623', 'Sastera Abbasi', 'الأدب العباسي', 'WP', 3),
      course('s5-bas3703', 'BAS3703', 'Metode Kesusasteraan Islam', 'مناهج الأدب الإسلامي', 'WP', 3),
      course('s5-ep1', 'EP-I', 'Elektif Program I (cth. Sastera Islam Era Andalus & Fatimi / Bahasa Asing)', 'المقرر الاختياري للبرنامج ١', 'EP', 3),
    ],
    sem6: [
      course('s6-bap3082', 'BAP3082', 'Penulisan Akademik & Seminar Kesusasteraan Islam', 'الكتابة الأكاديمية وندوة الأدب الإسلامي', 'WP', 3, {
        note: 'Kod ambilan 2024/2025 (3 jam kredit terkira).',
      }),
      course('s6-bas3652', 'BAS3652', 'Kemahiran Penulisan Kreatif & Wacana', 'مهارات الكتابة الإبداعية والخطاب', 'WP', 2),
      course('s6-ep2', 'EP-II', 'Elektif Program II', 'المقرر الاختياري للبرنامج ٢', 'EP', 3),
      course('s6-ep3', 'EP-III', 'Elektif Program III', 'المقرر الاختياري للبرنامج ٣', 'EP', 3),
      course('s6-ep4', 'EP-IV', 'Elektif Program IV', 'المقرر الاختياري للبرنامج ٤', 'EP', 3),
      course('s6-et4', 'XXX0000', 'Elektif Teras / Terbuka IV', 'المقرر الاختياري الأساسي ٤', 'ET', 3),
    ],
    sem7: [
      course('s7-bap4153', 'BAP4153', 'Projek Ilmiah', 'مشروع البحث العلمي', 'WP', 3),
      course('s7-bas4813', 'BAS4813', 'Stilistik Hadis', 'الأسلوبية في الحديث النبوي', 'WP', 3),
      course('s7-bas4633', 'BAS4633', 'Sastera Melayu Islam', 'الأدب الملايوي الإسلامي', 'WP', 3),
      course('s7-ep5', 'BAS4653 / EP-V', 'Kesusasteraan Islam Masyarakat Dunia / Elektif Program V', 'الأدب الإسلامي العالمي / اختياري ٥', 'EP', 3),
      course('s7-ep6', 'EP-VI', 'Elektif Program VI', 'المقرر الاختياري للبرنامج ٦', 'EP', 3),
      course('s7-ep7', 'EP-VII', 'Elektif Program VII', 'المقرر الاختياري للبرنامج ٧', 'EP', 3),
    ],
    sem8: [
      course('s8-baz4166', 'BAZ4166', 'Latihan Industri', 'التدريب الصناعي', 'WP', 6),
    ],
  }),
};

export const ELECTIVE_POOL = [
  {
    id: 'ep-bas4713',
    code: 'BAS4713',
    name: 'Kritikan Sastera Islam',
    name_ar: 'النقد الأدبي الإسلامي',
    category: 'EP',
    credits: 3,
    track: 'Islamic Literature',
  },
  {
    id: 'ep-bas4523',
    code: 'BAS4523',
    name: 'Ilmu Arudh',
    name_ar: 'علم العروض والقوافي',
    category: 'EP',
    credits: 3,
    track: 'Arabic Prosody',
  },
  {
    id: 'ep-bas4723',
    code: 'BAS4723',
    name: 'Sastera Perbandingan',
    name_ar: 'الأدب المقارن',
    category: 'EP',
    credits: 3,
    track: 'Comparative Literature',
  },
  {
    id: 'ep-bas4833',
    code: 'BAS4833',
    name: 'Industri Karya Kreatif Baharu di Malaysia',
    name_ar: 'صناعة الأعمال الإبداعية الحديثة في ماليزيا',
    category: 'EP',
    credits: 3,
    track: 'Creative Industry',
  },
  {
    id: 'ep-bap4093',
    code: 'BAP4093',
    name: 'Kajian Manuskrip',
    name_ar: 'دراسة المخطوطات',
    category: 'EP',
    credits: 3,
    track: 'Manuscript Studies',
  },
  {
    id: 'ep-bal4073',
    code: 'BAL4073',
    name: 'Aliran Nahu',
    name_ar: 'المدارس النحوية',
    category: 'EP',
    credits: 3,
    track: 'Arabic Syntax',
  },
  {
    id: 'ep-bal4513',
    code: 'BAL4513 / BAL4523 / BAL4533',
    name: 'Rujukan Primer Arab / Pengkhususan Bahasa Arab I–III',
    name_ar: 'المصادر العربية الأساسية / تخصص اللغة العربية ١–٣',
    category: 'EP',
    credits: 3,
    track: 'Arabic Linguistics',
  },
  {
    id: 'ep-eal4173',
    code: 'EAL4173',
    name: 'Pendidikan Bahasa Arab',
    name_ar: 'تعليم اللغة العربية',
    category: 'EP',
    credits: 3,
    track: 'Arabic Pedagogy',
  },
  {
    id: 'ep-eai3053',
    code: 'EAI3053',
    name: 'Pendidikan Tilawah Al-Quran',
    name_ar: 'تعليم تلاوة القرآن الكريم',
    category: 'EP',
    credits: 3,
    track: 'Quranic Studies',
  },
  {
    id: 'et-utd1022',
    code: 'UTD1022',
    name: 'Akidah dan Tasawwuf',
    name_ar: 'العقيدة والتصوف',
    category: 'ET',
    credits: 2,
    track: 'University Core Elective',
  },
  {
    id: 'et-utd2052',
    code: 'UTD2052',
    name: "Da'wah dan Sirah Nabawiyah",
    name_ar: 'الدعوة والسيرة النبوية',
    category: 'ET',
    credits: 2,
    track: 'University Core Elective',
  },
  {
    id: 'et-utq1042',
    code: 'UTQ1042',
    name: 'Al-Asas fi al-Quran wa as-Sunnah',
    name_ar: 'الأساس في القرآن والسنة',
    category: 'ET',
    credits: 2,
    track: 'University Core Elective',
  },
  {
    id: 'et-utf1032',
    code: 'UTF1032',
    name: 'Al-Madkhal ila al-Fiqh al-Islami',
    name_ar: 'المدخل إلى الفقه الإسلامي',
    category: 'ET',
    credits: 2,
    track: 'University Core Elective',
  },
  {
    id: 'ep-bma',
    code: 'BMA2013 / BMA2023 / BMA3033',
    name: 'Bahasa Mandarin I / II / III',
    name_ar: 'اللغة الصينية (الماندرين) ١ / ٢ / ٣',
    category: 'EP',
    credits: 3,
    track: 'Foreign Language',
  },
  {
    id: 'ep-bja',
    code: 'BJA2013 / BJA2023 / BJA3033',
    name: 'Bahasa Jepun I / II / III',
    name_ar: 'اللغة اليابانية ١ / ٢ / ٣',
    category: 'EP',
    credits: 3,
    track: 'Foreign Language',
  },
  {
    id: 'ep-bpa',
    code: 'BPA3013 / BPA3023 / BPA3033',
    name: 'Bahasa Perancis I / II / III',
    name_ar: 'اللغة الفرنسية ١ / ٢ / ٣',
    category: 'EP',
    credits: 3,
    track: 'Foreign Language',
  },
];
