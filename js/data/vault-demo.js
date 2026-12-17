/**
 * Obsidian-Style Nested Drive Vault Seed Tree
 * Mirrors Google Drive folder structure under NSI Root:
 *   - 03_Notes/ (organized by Year / Batch -> Note files)
 *   - 05_Past_Year_Papers/ (organized by Year / Batch -> Exam Papers)
 */

const DRIVE_ROOT_URL =
  'https://drive.google.com/drive/folders/1ISmP-asO0Od14r2rWIyOcvjbw26L59tL?usp=sharing';
const DRIVE_PAST_PAPERS_URL =
  'https://drive.google.com/drive/folders/1yd_l4qRLdZAdLRad04Pj8zuGdFSfly7n?usp=sharing';

export const DEMO_VAULT_TREE = {
  id: 'vault-root',
  name: 'NSI_Academic_Vault',
  name_ar: 'خزنة_المعرفة_الأكاديمية',
  type: 'folder',
  drive_url: DRIVE_ROOT_URL,
  children: [
    {
      id: 'folder-03-notes',
      name: '03_Notes',
      name_ar: '٠٣_المذكرات_الدراسية',
      type: 'folder',
      folderKey: 'NOTES',
      drive_url: DRIVE_ROOT_URL,
      children: [
        {
          id: 'folder-notes-y1-ihtiyat',
          name: 'Year_1_Ihtiyat',
          name_ar: 'السنة_الأولى_احتياط',
          type: 'folder',
          batch: 'Ihtiyat',
          drive_url: DRIVE_ROOT_URL,
          children: [
            {
              id: 'note-nahu1-irab',
              name: 'BAL1043_Nahu_1_Irab_dan_Alamat.md',
              title: "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
              title_ar: 'النحو ١: إعراب الاسم وعلاماته الأصلية والفرعية',
              type: 'file',
              kind: 'note',
              batch: 'Ihtiyat',
              subject: 'BAL1043 · Nahu I',
              semester: 'Semester 1',
              tags: ['nahu', 'ihtiyat', 'sintaksis', 'usim'],
              links: ['note-saraf1-awzan', 'pdf-1DGOp4kwZY'],
              wikiLinks: [
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah",
                'BAL1043 - Nahu I',
              ],
              summary_md: [
                "# Nahu I — Alamat al-I'rab (علامات الإعراب)",
                '',
                "Ringkasan kuliah teras **BAL1043 Nahu I** merangkumi pembahagian *al-Mu'rab wa al-Mabni* serta tanda i'rab asli dan cabang.",
                '',
                "- **Al-Raf' (الرفع):** Dammah (asli), Waw (Jamak Muzakkar Salim / Asma' al-Khamsah), Alif (Muthanna).",
                "- **Al-Nasb (النصب):** Fathah, Alif, Kasrah (Jamak Mu'annath Salim), Ya'.",
                "- **Al-Jarr (الجر):** Kasrah, Ya', Fathah (*al-Mamnu' min al-Sarf*).",
                '',
                '## Pautan Berkaitan',
                "- Lihat morfologi kata kerja di [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]].",
                '- Latihan soalan tahun lepas: [[BAL1043 - Nahu I]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-11-12',
              drive_file_id: '',
              drive_url: '',
            },
            {
              id: 'note-saraf1-awzan',
              name: 'BAL1013_Saraf_1_Awzan_al_Afal.md',
              title: "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah",
              title_ar: 'الصرف ١: أوزان الأفعال الثلاثية وتصاريفها',
              type: 'file',
              kind: 'note',
              batch: 'Ihtiyat',
              subject: 'BAL1013 · Saraf I',
              semester: 'Semester 1',
              tags: ['saraf', 'morfologi', 'ihtiyat'],
              links: ['note-nahu1-irab', 'note-perkamusan-mujam'],
              wikiLinks: [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
              ],
              summary_md: [
                '# Saraf I — Al-Mizan al-Sarfi (الميزان الصرفي)',
                '',
                "Panduan asas **BAL1013 Saraf I** tentang timbangan kata *(ف ع ل)*, *mujarrad* dan *mazid*, serta *sahih* vs *mu'tal*.",
                '',
                '- **Thulathi Mujarrad (6 Bab):** `فَعَلَ يَفْعُلُ`, `فَعَلَ يَفْعِلُ`, `فَعَلَ يَفْعَلُ`, `فَعِلَ يَفْعَلُ`, `فَعُلَ يَفْعُلُ`, `فَعِلَ يَفْعِلُ`.',
                '- **Thulathi Mazid:** Penambahan 1, 2, dan 3 huruf (*أَفْعَلَ، فَعَّلَ، فَاعَلَ، اِنْفَعَلَ، اِسْتَفْعَلَ*).',
                '',
                '## Pautan Berkaitan',
                "- Kaitkan fungsi sintaksis dalam [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]].",
                "- Kaedah mencari akar kata di kamus: [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]].",
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-11-18',
              drive_file_id: '',
              drive_url: '',
            },
          ],
        },
        {
          id: 'folder-notes-y2-adraa',
          name: 'Year_2_Adraa',
          name_ar: 'السنة_الثانية_عذراء',
          type: 'folder',
          batch: 'Adraa',
          drive_url: DRIVE_ROOT_URL,
          children: [
            {
              id: 'note-balaghah1-bayan',
              name: 'BAS2503_Balaghah_1_Ilm_al_Bayan.md',
              title: 'Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)',
              title_ar: 'البلاغة ١: علم البيان — التشبيه والمجاز والكناية',
              type: 'file',
              kind: 'note',
              batch: 'Adraa',
              subject: 'BAS2503 · Balaghah I',
              semester: 'Semester 3',
              tags: ['balaghah', 'bayan', 'adraa', 'retorik'],
              links: ['note-jahiliyyah-muallaqat', 'note-stilistik-hadis', 'pdf-19IB4AwaR8'],
              wikiLinks: [
                "Sastera Jahiliyyah: Struktur Qasidah & al-Mu'allaqat",
                "Stilistik Hadis: Analisis Uslubiyyah dalam Jawami' al-Kalim",
                'UTK2012 - 20142015 CTPS JUN .pdf',
              ],
              summary_md: [
                '# Balaghah I — Ilm al-Bayan (علم البيان)',
                '',
                "Nota padat **BAS2503 Balaghah I** merangkumi rukun *Tashbih*, *Isti'arah Tasrihiyyah & Makniyyah*, *Majaz Mursal*, dan *Kinayah*.",
                '',
                '- **Rukun Tashbih:** *Mushabbah*, *Mushabbah Bih*, *Adat al-Tashbih*, *Wajh al-Shabah*.',
                "- **Isti'arah:** Tashbih yang digugurkan salah satu daripada dua rukun utamanya.",
                '- **Kinayah:** Lafaz yang dikehendaki makna lazimnya tanpa menghalang makna hakiki.',
                '',
                '## Pautan Berkaitan',
                "- Aplikasi imejan puitis dalam [[Sastera Jahiliyyah: Struktur Qasidah & al-Mu'allaqat]].",
                "- Analisis lanjutan gaya bahasa: [[Stilistik Hadis: Analisis Uslubiyyah dalam Jawami' al-Kalim]].",
                '- Latihan pemikiran kritis: [[UTK2012 - 20142015 CTPS JUN .pdf]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-11-24',
              drive_file_id: '',
              drive_url: '',
            },
            {
              id: 'note-perkamusan-mujam',
              name: 'BAL2083_Perkamusan_Arab_Manahij.md',
              title: "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
              title_ar: 'صناعة المعجم العربي: مناهج المعاجم العربية',
              type: 'file',
              kind: 'note',
              batch: 'Adraa',
              subject: 'BAL2083 · Perkamusan Arab',
              semester: 'Semester 3',
              tags: ['perkamusan', 'mujam', 'adraa', 'linguistik'],
              links: ['note-saraf1-awzan', 'note-fiqh-bahasa'],
              wikiLinks: [
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib",
              ],
              summary_md: [
                '# Perkamusan Arab — Aliran Penyusunan Kamus (المدارس المعجمية)',
                '',
                'Perbandingan metodologi kamus klasik Arab dalam **BAL2083 Perkamusan Arab**:',
                '',
                "1. **Madrasah al-Taqlibat al-Sawtiyyah:** *Kitab al-'Ayn* (al-Khalil ibn Ahmad).",
                "2. **Madrasah al-Qafiyah:** *Al-Sihah* (al-Jawhari) & *Lisan al-'Arab* (Ibn Manzur).",
                "3. **Madrasah al-Alifba'iyyah al-'Adiyyah:** *Asas al-Balaghah* (al-Zamakhshari) & *al-Mu'jam al-Wasit*.",
                '',
                '## Pautan Berkaitan',
                "- Penentuan akar kata (*tajrid*) rujuk [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]].",
                "- Perkembangan makna kata: [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]].",
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-11-29',
              drive_file_id: '',
              drive_url: '',
            },
            {
              id: 'note-jahiliyyah-muallaqat',
              name: 'BAS2603_Sastera_Jahiliyyah_Muallaqat.md',
              title: "Sastera Jahiliyyah: Struktur Qasidah & al-Mu'allaqat",
              title_ar: 'الأدب الجاهلي: بناء القصيدة والمعلقات',
              type: 'file',
              kind: 'note',
              batch: 'Adraa',
              subject: 'BAS2603 · Sastera Jahiliyyah',
              semester: 'Semester 3',
              tags: ['sastera-jahiliyyah', 'qasidah', 'adraa'],
              links: ['note-balaghah1-bayan', 'note-abbasi-tajdid'],
              wikiLinks: [
                'Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)',
                'Sastera Abbasi: Gerakan Tajdid Puisi & Prosa al-Jahiz',
              ],
              summary_md: [
                '# Sastera Jahiliyyah — Binaan Qasidah Tradisional',
                '',
                "Kerangka tema puisi Jahiliyyah (*al-Wuquf 'ala al-Atlal*, *al-Ghazal*, *al-Rahil*, *al-Gharad al-Asasi*) serta tokoh *Ashab al-Mu'allaqat* (Imru' al-Qays, Zuhayr, Antarah, Tarafah).",
                '',
                '## Pautan Berkaitan',
                "- Analisis tashbih dalam Mu'allaqat: [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]].",
                '- Evolusi qasidah ke zaman Abbasi: [[Sastera Abbasi: Gerakan Tajdid Puisi & Prosa al-Jahiz]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-12-01',
              drive_file_id: '',
              drive_url: '',
            },
          ],
        },
        {
          id: 'folder-notes-y3-qaysar',
          name: 'Year_3_Qaysar',
          name_ar: 'السنة_الثالثة_قيصر',
          type: 'folder',
          batch: 'Qaysar',
          drive_url: DRIVE_ROOT_URL,
          children: [
            {
              id: 'note-abbasi-tajdid',
              name: 'BAS3623_Sastera_Abbasi_Tajdid_Syair.md',
              title: 'Sastera Abbasi: Gerakan Tajdid Puisi & Prosa al-Jahiz',
              title_ar: 'الأدب العباسي: التجديد الشعري والنثر عند الجاحظ',
              type: 'file',
              kind: 'note',
              batch: 'Qaysar',
              subject: 'BAS3623 · Sastera Abbasi',
              semester: 'Semester 5',
              tags: ['sastera-abbasi', 'qaysar', 'prosa', 'puisi'],
              links: ['note-jahiliyyah-muallaqat', 'note-metode-sastera-islam'],
              wikiLinks: [
                "Sastera Jahiliyyah: Struktur Qasidah & al-Mu'allaqat",
                'Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik',
              ],
              summary_md: [
                '# Sastera Abbasi — Al-Muwalladun & Keemasan Prosa',
                '',
                "Pembaharuan gaya bahasa oleh Abu Tammam, al-Buhturi, dan al-Mutanabbi serta perkembangan prosa artistik Ibn al-Muqaffa' dan al-Jahiz (*al-Bayan wa al-Tabyin*).",
                '',
                '## Pautan Berkaitan',
                "- Bandingkan struktur klasik: [[Sastera Jahiliyyah: Struktur Qasidah & al-Mu'allaqat]].",
                '- Kerangka nilai Islam: [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-12-02',
              drive_file_id: '',
              drive_url: '',
            },
            {
              id: 'note-fiqh-bahasa',
              name: 'BAS3513_Fiqh_Bahasa_Isytiqaq_Taraduf.md',
              title: "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib",
              title_ar: 'فقه اللغة: الاشتقاق والترادف والمشترك اللفظي والتعريب',
              type: 'file',
              kind: 'note',
              batch: 'Qaysar',
              subject: 'BAS3513 · Fiqh Bahasa',
              semester: 'Semester 5',
              tags: ['fiqh-bahasa', 'semantik', 'qaysar'],
              links: ['note-perkamusan-mujam', 'note-stilistik-hadis'],
              wikiLinks: [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Stilistik Hadis: Analisis Uslubiyyah dalam Jawami' al-Kalim",
              ],
              summary_md: [
                '# Fiqh al-Lughah — Fenomena Perkembangan Kosa Kata Arab',
                '',
                "Kajian klasik Ibn Jinni (*al-Khasa'is*) dan al-Tha'alibi (*Fiqh al-Lughah*) meliputi *al-Isytiqaq al-Saghir/al-Kabir/al-Akbar*, *al-Taraduf* (sinonim), *al-Isytirak al-Lafzi*, dan *al-Ta'rib*.",
                '',
                '## Pautan Berkaitan',
                "- Asas leksikografi: [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]].",
                "- Impak pilihan kata dalam hadis: [[Stilistik Hadis: Analisis Uslubiyyah dalam Jawami' al-Kalim]].",
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-12-04',
              drive_file_id: '',
              drive_url: '',
            },
            {
              id: 'note-metode-sastera-islam',
              name: 'BAS3703_Metode_Kesusasteraan_Islam.md',
              title: 'Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik',
              title_ar: 'مناهج الأدب الإسلامي: النظرية التكاملية والتوحيدية',
              type: 'file',
              kind: 'note',
              batch: 'Qaysar',
              subject: 'BAS3703 · Metode Kesusasteraan Islam',
              semester: 'Semester 5',
              tags: ['sastera-islam', 'takmilah', 'kritikan', 'qaysar'],
              links: ['note-abbasi-tajdid', 'note-melayu-islam'],
              wikiLinks: [
                'Sastera Abbasi: Gerakan Tajdid Puisi & Prosa al-Jahiz',
                'Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi',
              ],
              summary_md: [
                '# Metode Kesusasteraan Islam — Teori & Kritikan',
                '',
                'Sintesis pandangan Najib al-Kilani, Sayyid Qutb, dan Teori **Takmilah** (Shafie Abu Bakar) dalam menilai karya sastera berteraskan Ketuhanan, Kerasulan, Keislaman, dan Kemasyarakatan.',
                '',
                '## Pautan Berkaitan',
                '- Penerapan dalam persuratan Nusantara: [[Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-12-06',
              drive_file_id: '',
              drive_url: '',
            },
          ],
        },
        {
          id: 'folder-notes-y4-mansoura',
          name: 'Year_4_Mansoura',
          name_ar: 'السنة_الرابعة_المنصورة',
          type: 'folder',
          batch: 'Mansoura',
          drive_url: DRIVE_ROOT_URL,
          children: [
            {
              id: 'note-stilistik-hadis',
              name: 'BAS4813_Stilistik_Hadis_Uslubiyyah.md',
              title: "Stilistik Hadis: Analisis Uslubiyyah dalam Jawami' al-Kalim",
              title_ar: 'الأسلوبية في الحديث النبوي: تحليل جوامع الكلم',
              type: 'file',
              kind: 'note',
              batch: 'Mansoura',
              subject: 'BAS4813 · Stilistik Hadis',
              semester: 'Semester 7',
              tags: ['stilistik', 'hadis', 'uslubiyyah', 'mansoura'],
              links: ['note-balaghah1-bayan', 'note-fiqh-bahasa'],
              wikiLinks: [
                'Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)',
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib",
              ],
              summary_md: [
                '# Stilistik Hadis — Al-Mustawayat al-Uslubiyyah',
                '',
                'Analisis stilistik teks Hadis Nabawi melalui empat aras utama: *al-Mustawa al-Sawti* (fonologi/rima), *al-Sarfi* (morfologi), *al-Tarkibi* (sintaksis), dan *al-Dalali/al-Taswiri* (semantik & imejan).',
                '',
                '## Pautan Berkaitan',
                '- Asas imejan retorik: [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-12-08',
              drive_file_id: '',
              drive_url: '',
            },
            {
              id: 'note-melayu-islam',
              name: 'BAS4633_Sastera_Melayu_Islam_Nusantara.md',
              title: 'Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi',
              title_ar: 'الأدب الملايوي الإسلامي: حمزة الفنصوري والحكايات الإسلامية',
              type: 'file',
              kind: 'note',
              batch: 'Mansoura',
              subject: 'BAS4633 · Sastera Melayu Islam',
              semester: 'Semester 7',
              tags: ['sastera-melayu-islam', 'mansoura', 'nusantara'],
              links: ['note-metode-sastera-islam', 'pdf-1Pql1mTMiI'],
              wikiLinks: [
                'Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik',
                'Hubungan Etnik - UTE1012',
              ],
              summary_md: [
                '# Sastera Melayu Islam — Warisan Persuratan Jawi & Sufi',
                '',
                'Menelusuri pengaruh al-Quran dan bahasa Arab dalam pembentukan genre syair sufi (Hamzah Fansuri), kitab ketatanegaraan (*Taj al-Salatin*, *Bustan al-Salatin*), dan sastera hikayat Islam.',
                '',
                '## Pautan Berkaitan',
                '- Pendekatan kritikan: [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]].',
                '- Rujukan silang kenegaraan: [[Hubungan Etnik - UTE1012]].',
              ].join('\n'),
              uploaded_by_name: 'NSI Academic Bureau',
              updated_at: '2026-12-10',
              drive_file_id: '',
              drive_url: '',
            },
          ],
        },
      ],
    },
    {
      id: 'folder-05-past-papers',
      name: '05_Past_Year_Papers',
      name_ar: '٠٥_أسئلة_السنوات_الماضية',
      type: 'folder',
      folderKey: 'PAST_PAPERS',
      drive_url: DRIVE_PAST_PAPERS_URL,
      children: [
        {
          "id": "folder-papers-bal1043",
          "name": "BAL1043",
          "name_ar": "BAL1043 · النحو ١",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BAL1043",
          "batch": "Ihtiyat",
          "drive_file_id": "17fqxqiEZHQfUgbeMni7BZarP7l0bp5MX",
          "drive_url": "https://drive.google.com/drive/folders/17fqxqiEZHQfUgbeMni7BZarP7l0bp5MX",
          "children": [
            {
              "id": "pdf-1DGOp4kwZY",
              "drive_file_id": "1DGOp4kwZYgqWkfftW0Mx3shKx8KpWDJW",
              "drive_url": "https://drive.google.com/file/d/1DGOp4kwZYgqWkfftW0Mx3shKx8KpWDJW/view",
              "preview_url": "https://drive.google.com/file/d/1DGOp4kwZYgqWkfftW0Mx3shKx8KpWDJW/preview",
              "name": "BAL1043 - Nahu I.pdf",
              "title": "BAL1043 - Nahu I",
              "title_ar": "امتحان سابق: BAL1043 · النحو ١",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL1043 · Nahu I",
              "subjectCode": "BAL1043",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 784786,
              "tags": [
                "past-paper",
                "bal1043",
                "nahu",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL1043 - Nahu I\n\nKertas soalan peperiksaan akhir terdahulu bagi kursus **BAL1043 Nahu I** (sintaksis bahasa Arab asas & alamat i'rab).\n\n- **Kod Kursus:** BAL1043 · Nahu I\n- **Saiz Fail PDF:** 766 KB (`784,786 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL1043`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-bal4093",
          "name": "BAL4093",
          "name_ar": "BAL4093 · النحو التطبيقي ٢",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BAL4093",
          "batch": "Qaysar / Mansoura",
          "drive_file_id": "1g_ihaDzbKp7nnt4IPYguFAfH36HGZUId",
          "drive_url": "https://drive.google.com/drive/folders/1g_ihaDzbKp7nnt4IPYguFAfH36HGZUId",
          "children": [
            {
              "id": "pdf-1XXQyHmD6P",
              "drive_file_id": "1XXQyHmD6PWrH-uVhZdaWquyilwga0CbU",
              "drive_url": "https://drive.google.com/file/d/1XXQyHmD6PWrH-uVhZdaWquyilwga0CbU/view",
              "preview_url": "https://drive.google.com/file/d/1XXQyHmD6PWrH-uVhZdaWquyilwga0CbU/preview",
              "name": "BAL4093 - Nahu Gunaan 2 (1).pdf",
              "title": "BAL4093 - Nahu Gunaan 2 (1)",
              "title_ar": "امتحان سابق: BAL4093 · النحو التطبيقي ٢ — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL4093 · Nahu Gunaan II",
              "subjectCode": "BAL4093",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 4",
              "sizeBytes": 1733683,
              "tags": [
                "past-paper",
                "bal4093",
                "nahu-gunaan",
                "sintaksis",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL4093 - Nahu Gunaan 2 (1)\n\nKoleksi kertas soalan peperiksaan **BAL4093 Nahu Gunaan II** (al-Nahu al-Tatbiqi II) merangkumi latihan analisis teks dan aplikasi qawaid nahu.\n\n- **Kod Kursus:** BAL4093 · Nahu Gunaan II\n- **Saiz Fail PDF:** 1.65 MB (`1,733,683 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL4093`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1uzjp_aUt9",
              "drive_file_id": "1uzjp_aUt99856tV-OsPl-NCL4WuMymne",
              "drive_url": "https://drive.google.com/file/d/1uzjp_aUt99856tV-OsPl-NCL4WuMymne/view",
              "preview_url": "https://drive.google.com/file/d/1uzjp_aUt99856tV-OsPl-NCL4WuMymne/preview",
              "name": "BAL4093 - Nahu Gunaan 2.pdf",
              "title": "BAL4093 - Nahu Gunaan 2",
              "title_ar": "امتحان سابق: BAL4093 · النحو التطبيقي ٢ — نسخة ٢",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL4093 · Nahu Gunaan II",
              "subjectCode": "BAL4093",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 4",
              "sizeBytes": 105051,
              "tags": [
                "past-paper",
                "bal4093",
                "nahu-gunaan",
                "sintaksis",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL4093 - Nahu Gunaan 2\n\nKoleksi kertas soalan peperiksaan **BAL4093 Nahu Gunaan II** (al-Nahu al-Tatbiqi II) merangkumi latihan analisis teks dan aplikasi qawaid nahu.\n\n- **Kod Kursus:** BAL4093 · Nahu Gunaan II\n- **Saiz Fail PDF:** 103 KB (`105,051 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL4093`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1dOJtEtsdG",
              "drive_file_id": "1dOJtEtsdGVyxD977zWLujPVWJ8fnKaXJ",
              "drive_url": "https://drive.google.com/file/d/1dOJtEtsdGVyxD977zWLujPVWJ8fnKaXJ/view",
              "preview_url": "https://drive.google.com/file/d/1dOJtEtsdGVyxD977zWLujPVWJ8fnKaXJ/preview",
              "name": "BAL4093 - Nahu Gunaan II (1).pdf",
              "title": "BAL4093 - Nahu Gunaan II (1)",
              "title_ar": "امتحان سابق: BAL4093 · النحو التطبيقي ٢ — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL4093 · Nahu Gunaan II",
              "subjectCode": "BAL4093",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 4",
              "sizeBytes": 1778236,
              "tags": [
                "past-paper",
                "bal4093",
                "nahu-gunaan",
                "sintaksis",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL4093 - Nahu Gunaan II (1)\n\nKoleksi kertas soalan peperiksaan **BAL4093 Nahu Gunaan II** (al-Nahu al-Tatbiqi II) merangkumi latihan analisis teks dan aplikasi qawaid nahu.\n\n- **Kod Kursus:** BAL4093 · Nahu Gunaan II\n- **Saiz Fail PDF:** 1.70 MB (`1,778,236 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL4093`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1P7sFRB-I4",
              "drive_file_id": "1P7sFRB-I4unP6ef3QHKHBJInplkPjar9",
              "drive_url": "https://drive.google.com/file/d/1P7sFRB-I4unP6ef3QHKHBJInplkPjar9/view",
              "preview_url": "https://drive.google.com/file/d/1P7sFRB-I4unP6ef3QHKHBJInplkPjar9/preview",
              "name": "BAL4093 - Nahu Gunaan II.pdf",
              "title": "BAL4093 - Nahu Gunaan II",
              "title_ar": "امتحان سابق: BAL4093 · النحو التطبيقي ٢",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL4093 · Nahu Gunaan II",
              "subjectCode": "BAL4093",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 4",
              "sizeBytes": 189777,
              "tags": [
                "past-paper",
                "bal4093",
                "nahu-gunaan",
                "sintaksis",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL4093 - Nahu Gunaan II\n\nKoleksi kertas soalan peperiksaan **BAL4093 Nahu Gunaan II** (al-Nahu al-Tatbiqi II) merangkumi latihan analisis teks dan aplikasi qawaid nahu.\n\n- **Kod Kursus:** BAL4093 · Nahu Gunaan II\n- **Saiz Fail PDF:** 185 KB (`189,777 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL4093`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1uHHA2C3i8",
              "drive_file_id": "1uHHA2C3i8vvQzkaF8amyl88RFa-nR1Cl",
              "drive_url": "https://drive.google.com/file/d/1uHHA2C3i8vvQzkaF8amyl88RFa-nR1Cl/view",
              "preview_url": "https://drive.google.com/file/d/1uHHA2C3i8vvQzkaF8amyl88RFa-nR1Cl/preview",
              "name": "BAL4093 - Nahu Gunaan ii (2).pdf",
              "title": "BAL4093 - Nahu Gunaan ii (2)",
              "title_ar": "امتحان سابق: BAL4093 · النحو التطبيقي ٢ — (2)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL4093 · Nahu Gunaan II",
              "subjectCode": "BAL4093",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 4",
              "sizeBytes": 88794,
              "tags": [
                "past-paper",
                "bal4093",
                "nahu-gunaan",
                "sintaksis",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL4093 - Nahu Gunaan ii (2)\n\nKoleksi kertas soalan peperiksaan **BAL4093 Nahu Gunaan II** (al-Nahu al-Tatbiqi II) merangkumi latihan analisis teks dan aplikasi qawaid nahu.\n\n- **Kod Kursus:** BAL4093 · Nahu Gunaan II\n- **Saiz Fail PDF:** 87 KB (`88,794 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL4093`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1VYG4CDiNL",
              "drive_file_id": "1VYG4CDiNLDmHG5zAyVh4u7spx-PvpHj0",
              "drive_url": "https://drive.google.com/file/d/1VYG4CDiNLDmHG5zAyVh4u7spx-PvpHj0/view",
              "preview_url": "https://drive.google.com/file/d/1VYG4CDiNLDmHG5zAyVh4u7spx-PvpHj0/preview",
              "name": "BAL4093 al-Nahu al-tatbiqi II.pdf",
              "title": "BAL4093 al-Nahu al-tatbiqi II",
              "title_ar": "امتحان سابق: BAL4093 · النحو التطبيقي ٢ — النحو التطبيقي",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAL4093 · Nahu Gunaan II",
              "subjectCode": "BAL4093",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 4",
              "sizeBytes": 2355001,
              "tags": [
                "past-paper",
                "bal4093",
                "nahu-gunaan",
                "sintaksis",
                "usim"
              ],
              "links": [
                "note-nahu1-irab",
                "note-saraf1-awzan"
              ],
              "wikiLinks": [
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah",
                "Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah"
              ],
              "summary_md": "# BAL4093 al-Nahu al-tatbiqi II\n\nKoleksi kertas soalan peperiksaan **BAL4093 Nahu Gunaan II** (al-Nahu al-Tatbiqi II) merangkumi latihan analisis teks dan aplikasi qawaid nahu.\n\n- **Kod Kursus:** BAL4093 · Nahu Gunaan II\n- **Saiz Fail PDF:** 2.25 MB (`2,355,001 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAL4093`)\n\n## Pautan Nota Berkaitan\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]\n- [[Saraf I: Wazan & Tasrif al-Af'al al-Thulathiyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-bap3072",
          "name": "BAP3072",
          "name_ar": "BAP3072 · مناهج البحث العلمي",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BAP3072",
          "batch": "Qaysar / Mansoura",
          "drive_file_id": "1sT2CpA-3OaJLGbunwZqVktZnoWiL2vMw",
          "drive_url": "https://drive.google.com/drive/folders/1sT2CpA-3OaJLGbunwZqVktZnoWiL2vMw",
          "children": [
            {
              "id": "pdf-1_Mr9F828N",
              "drive_file_id": "1_Mr9F828Ntk168DYT2O2i7o5TyitEIDZ",
              "drive_url": "https://drive.google.com/file/d/1_Mr9F828Ntk168DYT2O2i7o5TyitEIDZ/view",
              "preview_url": "https://drive.google.com/file/d/1_Mr9F828Ntk168DYT2O2i7o5TyitEIDZ/preview",
              "name": "BAP3072 - Methodologi Penyelidikan 2015.pdf",
              "title": "BAP3072 - Methodologi Penyelidikan 2015",
              "title_ar": "امتحان سابق: BAP3072 · مناهج البحث العلمي — 2015",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAP3072 · Metodologi Penyelidikan",
              "subjectCode": "BAP3072",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 5",
              "sizeBytes": 39342,
              "tags": [
                "past-paper",
                "bap3072",
                "metodologi",
                "penyelidikan",
                "usim"
              ],
              "links": [
                "note-metode-sastera-islam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BAP3072 - Methodologi Penyelidikan 2015\n\nKertas peperiksaan **BAP3072 Metodologi Penyelidikan** untuk persiapan kertas cadangan kajian ilmiah dan penulisan akademik.\n\n- **Kod Kursus:** BAP3072 · Metodologi Penyelidikan\n- **Saiz Fail PDF:** 38 KB (`39,342 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAP3072`)\n\n## Pautan Nota Berkaitan\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1klEuvqvMQ",
              "drive_file_id": "1klEuvqvMQyB8OWSDjpT_B3BY93Lu_QaJ",
              "drive_url": "https://drive.google.com/file/d/1klEuvqvMQyB8OWSDjpT_B3BY93Lu_QaJ/view",
              "preview_url": "https://drive.google.com/file/d/1klEuvqvMQyB8OWSDjpT_B3BY93Lu_QaJ/preview",
              "name": "BAP3072 - Metodologi Penyelidikan 2014.pdf",
              "title": "BAP3072 - Metodologi Penyelidikan 2014",
              "title_ar": "امتحان سابق: BAP3072 · مناهج البحث العلمي — 2014",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAP3072 · Metodologi Penyelidikan",
              "subjectCode": "BAP3072",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 5",
              "sizeBytes": 24467,
              "tags": [
                "past-paper",
                "bap3072",
                "metodologi",
                "penyelidikan",
                "usim"
              ],
              "links": [
                "note-metode-sastera-islam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BAP3072 - Metodologi Penyelidikan 2014\n\nKertas peperiksaan **BAP3072 Metodologi Penyelidikan** untuk persiapan kertas cadangan kajian ilmiah dan penulisan akademik.\n\n- **Kod Kursus:** BAP3072 · Metodologi Penyelidikan\n- **Saiz Fail PDF:** 24 KB (`24,467 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAP3072`)\n\n## Pautan Nota Berkaitan\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1E7R_Ujzax",
              "drive_file_id": "1E7R_UjzaxLvByQMzgq8ywQN0Xh-D4__v",
              "drive_url": "https://drive.google.com/file/d/1E7R_UjzaxLvByQMzgq8ywQN0Xh-D4__v/view",
              "preview_url": "https://drive.google.com/file/d/1E7R_UjzaxLvByQMzgq8ywQN0Xh-D4__v/preview",
              "name": "BAP3072 - Metodologi Penyelidikan 2016.pdf",
              "title": "BAP3072 - Metodologi Penyelidikan 2016",
              "title_ar": "امتحان سابق: BAP3072 · مناهج البحث العلمي — 2016",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BAP3072 · Metodologi Penyelidikan",
              "subjectCode": "BAP3072",
              "batch": "Qaysar / Mansoura",
              "semester": "Semester 5",
              "sizeBytes": 208545,
              "tags": [
                "past-paper",
                "bap3072",
                "metodologi",
                "penyelidikan",
                "usim"
              ],
              "links": [
                "note-metode-sastera-islam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BAP3072 - Metodologi Penyelidikan 2016\n\nKertas peperiksaan **BAP3072 Metodologi Penyelidikan** untuk persiapan kertas cadangan kajian ilmiah dan penulisan akademik.\n\n- **Kod Kursus:** BAP3072 · Metodologi Penyelidikan\n- **Saiz Fail PDF:** 204 KB (`208,545 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BAP3072`)\n\n## Pautan Nota Berkaitan\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-bja2013",
          "name": "BJA2013",
          "name_ar": "BJA2013 · اللغة اليابانية ١",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BJA2013",
          "batch": "Qaysar / Mansoura",
          "drive_file_id": "1Erkn40-rEnTDDf1_21jJ7E9tszUGswcR",
          "drive_url": "https://drive.google.com/drive/folders/1Erkn40-rEnTDDf1_21jJ7E9tszUGswcR",
          "children": [
            {
              "id": "pdf-10sVTx1WLW",
              "drive_file_id": "10sVTx1WLWzI_0OgMF64KVqVg2dCWfsVa",
              "drive_url": "https://drive.google.com/file/d/10sVTx1WLWzI_0OgMF64KVqVg2dCWfsVa/view",
              "preview_url": "https://drive.google.com/file/d/10sVTx1WLWzI_0OgMF64KVqVg2dCWfsVa/preview",
              "name": "BJA2013 - Japanese Language I (1).pdf",
              "title": "BJA2013 - Japanese Language I (1)",
              "title_ar": "امتحان سابق: BJA2013 · اللغة اليابانية ١ — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BJA2013 · Bahasa Jepun I",
              "subjectCode": "BJA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1468200,
              "tags": [
                "past-paper",
                "bja2013",
                "japanese",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BJA2013 - Japanese Language I (1)\n\nKertas soalan peperiksaan **BJA2013 Bahasa Jepun I** (Japanese Language I) bagi trek elektif bahasa asing.\n\n- **Kod Kursus:** BJA2013 · Bahasa Jepun I\n- **Saiz Fail PDF:** 1.40 MB (`1,468,200 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BJA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1HnBOhnCME",
              "drive_file_id": "1HnBOhnCMEmnw5aUb4Rg1j6Dp7H-guTNm",
              "drive_url": "https://drive.google.com/file/d/1HnBOhnCMEmnw5aUb4Rg1j6Dp7H-guTNm/view",
              "preview_url": "https://drive.google.com/file/d/1HnBOhnCMEmnw5aUb4Rg1j6Dp7H-guTNm/preview",
              "name": "BJA2013 - Japanese Language I.pdf",
              "title": "BJA2013 - Japanese Language I",
              "title_ar": "امتحان سابق: BJA2013 · اللغة اليابانية ١",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BJA2013 · Bahasa Jepun I",
              "subjectCode": "BJA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1382602,
              "tags": [
                "past-paper",
                "bja2013",
                "japanese",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BJA2013 - Japanese Language I\n\nKertas soalan peperiksaan **BJA2013 Bahasa Jepun I** (Japanese Language I) bagi trek elektif bahasa asing.\n\n- **Kod Kursus:** BJA2013 · Bahasa Jepun I\n- **Saiz Fail PDF:** 1.32 MB (`1,382,602 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BJA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1xmebVAg6m",
              "drive_file_id": "1xmebVAg6myItXGfqsIosTqcvAYgflC5T",
              "drive_url": "https://drive.google.com/file/d/1xmebVAg6myItXGfqsIosTqcvAYgflC5T/view",
              "preview_url": "https://drive.google.com/file/d/1xmebVAg6myItXGfqsIosTqcvAYgflC5T/preview",
              "name": "BJA2013 Japanese Language I.pdf",
              "title": "BJA2013 Japanese Language I",
              "title_ar": "امتحان سابق: BJA2013 · اللغة اليابانية ١ — نسخة أ",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BJA2013 · Bahasa Jepun I",
              "subjectCode": "BJA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1747988,
              "tags": [
                "past-paper",
                "bja2013",
                "japanese",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BJA2013 Japanese Language I\n\nKertas soalan peperiksaan **BJA2013 Bahasa Jepun I** (Japanese Language I) bagi trek elektif bahasa asing.\n\n- **Kod Kursus:** BJA2013 · Bahasa Jepun I\n- **Saiz Fail PDF:** 1.67 MB (`1,747,988 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BJA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-bja2023",
          "name": "BJA2023",
          "name_ar": "BJA2023 · اللغة اليابانية ٢",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BJA2023",
          "batch": "Qaysar / Mansoura",
          "drive_file_id": "1MTTXEgByrX3tL5_vGUk-EtkraznaxIlB",
          "drive_url": "https://drive.google.com/drive/folders/1MTTXEgByrX3tL5_vGUk-EtkraznaxIlB",
          "children": [
            {
              "id": "pdf-1NM--CYOYt",
              "drive_file_id": "1NM--CYOYtgE6O8fDIft0zOUnDWGJ1Cpb",
              "drive_url": "https://drive.google.com/file/d/1NM--CYOYtgE6O8fDIft0zOUnDWGJ1Cpb/view",
              "preview_url": "https://drive.google.com/file/d/1NM--CYOYtgE6O8fDIft0zOUnDWGJ1Cpb/preview",
              "name": "BJA2023 - Bahasa Jepun II.pdf",
              "title": "BJA2023 - Bahasa Jepun II",
              "title_ar": "امتحان سابق: BJA2023 · اللغة اليابانية ٢",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BJA2023 · Bahasa Jepun II",
              "subjectCode": "BJA2023",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1627770,
              "tags": [
                "past-paper",
                "bja2023",
                "japanese",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BJA2023 - Bahasa Jepun II\n\nKertas soalan peperiksaan **BJA2023 Bahasa Jepun II** untuk tahap lanjutan elektif bahasa asing.\n\n- **Kod Kursus:** BJA2023 · Bahasa Jepun II\n- **Saiz Fail PDF:** 1.55 MB (`1,627,770 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BJA2023`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-bma2013",
          "name": "BMA2013",
          "name_ar": "BMA2013 · اللغة الصينية (الماندرين) ١",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BMA2013",
          "batch": "Qaysar / Mansoura",
          "drive_file_id": "1_GWtPnfUekV_2nN6jP8xHDultXhBuJhr",
          "drive_url": "https://drive.google.com/drive/folders/1_GWtPnfUekV_2nN6jP8xHDultXhBuJhr",
          "children": [
            {
              "id": "pdf-1zKuWqJzZT",
              "drive_file_id": "1zKuWqJzZT0BL43buJwSryzVNe_g8-k8R",
              "drive_url": "https://drive.google.com/file/d/1zKuWqJzZT0BL43buJwSryzVNe_g8-k8R/view",
              "preview_url": "https://drive.google.com/file/d/1zKuWqJzZT0BL43buJwSryzVNe_g8-k8R/preview",
              "name": "BMA2013 - Bahasa Mandarin 1.pdf",
              "title": "BMA2013 - Bahasa Mandarin 1",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١ — نسخة ١",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 64951,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 - Bahasa Mandarin 1\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 63 KB (`64,951 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1xcU5yICVa",
              "drive_file_id": "1xcU5yICVacJbLZxNnMJLc7SULZvidnLT",
              "drive_url": "https://drive.google.com/file/d/1xcU5yICVacJbLZxNnMJLc7SULZvidnLT/view",
              "preview_url": "https://drive.google.com/file/d/1xcU5yICVacJbLZxNnMJLc7SULZvidnLT/preview",
              "name": "BMA2013 - Bahasa Mandarin I (1).pdf",
              "title": "BMA2013 - Bahasa Mandarin I (1)",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١ — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1635217,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 - Bahasa Mandarin I (1)\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 1.56 MB (`1,635,217 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-11c53TW0mZ",
              "drive_file_id": "11c53TW0mZeBiEmz9isE_1LoxheFsAWRl",
              "drive_url": "https://drive.google.com/file/d/11c53TW0mZeBiEmz9isE_1LoxheFsAWRl/view",
              "preview_url": "https://drive.google.com/file/d/11c53TW0mZeBiEmz9isE_1LoxheFsAWRl/preview",
              "name": "BMA2013 - Bahasa Mandarin I (2).pdf",
              "title": "BMA2013 - Bahasa Mandarin I (2)",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١ — (2)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1671216,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 - Bahasa Mandarin I (2)\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 1.59 MB (`1,671,216 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-166i8rLFlx",
              "drive_file_id": "166i8rLFlxoF91pR-voKtE_XsyJ7NxI9u",
              "drive_url": "https://drive.google.com/file/d/166i8rLFlxoF91pR-voKtE_XsyJ7NxI9u/view",
              "preview_url": "https://drive.google.com/file/d/166i8rLFlxoF91pR-voKtE_XsyJ7NxI9u/preview",
              "name": "BMA2013 - Bahasa Mandarin I.pdf",
              "title": "BMA2013 - Bahasa Mandarin I",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 68662,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 - Bahasa Mandarin I\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 67 KB (`68,662 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1qqKBEfoEq",
              "drive_file_id": "1qqKBEfoEqWL6S0Vlh667ANZwG75oXNfx",
              "drive_url": "https://drive.google.com/file/d/1qqKBEfoEqWL6S0Vlh667ANZwG75oXNfx/view",
              "preview_url": "https://drive.google.com/file/d/1qqKBEfoEqWL6S0Vlh667ANZwG75oXNfx/preview",
              "name": "BMA2013 - Bahasa Mandarin i (3).pdf",
              "title": "BMA2013 - Bahasa Mandarin i (3)",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١ — (3)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 55946,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 - Bahasa Mandarin i (3)\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 55 KB (`55,946 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-14HcyhMy8T",
              "drive_file_id": "14HcyhMy8TAfgNdpiYb5OjhT7AxDY8Oe0",
              "drive_url": "https://drive.google.com/file/d/14HcyhMy8TAfgNdpiYb5OjhT7AxDY8Oe0/view",
              "preview_url": "https://drive.google.com/file/d/14HcyhMy8TAfgNdpiYb5OjhT7AxDY8Oe0/preview",
              "name": "BMA2013 - Bahasa Mandarin i (4).pdf",
              "title": "BMA2013 - Bahasa Mandarin i (4)",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١ — (4)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 89069,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 - Bahasa Mandarin i (4)\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 87 KB (`89,069 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1RnI1fuBW4",
              "drive_file_id": "1RnI1fuBW4q9BFfhz2KuGg7Zkx-o6AW0E",
              "drive_url": "https://drive.google.com/file/d/1RnI1fuBW4q9BFfhz2KuGg7Zkx-o6AW0E/view",
              "preview_url": "https://drive.google.com/file/d/1RnI1fuBW4q9BFfhz2KuGg7Zkx-o6AW0E/preview",
              "name": "BMA2013 Mandarin I.pdf",
              "title": "BMA2013 Mandarin I",
              "title_ar": "امتحان سابق: BMA2013 · اللغة الصينية (الماندرين) ١ — نسخة أ",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2013 · Bahasa Mandarin I",
              "subjectCode": "BMA2013",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1800822,
              "tags": [
                "past-paper",
                "bma2013",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2013 Mandarin I\n\nHimpunan kertas peperiksaan **BMA2013 Bahasa Mandarin I** merangkumi fonetik pinyin, kosa kata asas, dan dialog harian.\n\n- **Kod Kursus:** BMA2013 · Bahasa Mandarin I\n- **Saiz Fail PDF:** 1.72 MB (`1,800,822 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2013`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-bma2023",
          "name": "BMA2023",
          "name_ar": "BMA2023 · اللغة الصينية (الماندرين) ٢",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "BMA2023",
          "batch": "Qaysar / Mansoura",
          "drive_file_id": "1Xxj82THTldWLwbRh-kkA3K_kzq6_mSoI",
          "drive_url": "https://drive.google.com/drive/folders/1Xxj82THTldWLwbRh-kkA3K_kzq6_mSoI",
          "children": [
            {
              "id": "pdf-1PYQIBpcBr",
              "drive_file_id": "1PYQIBpcBrNZ84kh5fcoq0_My3KFAwurT",
              "drive_url": "https://drive.google.com/file/d/1PYQIBpcBrNZ84kh5fcoq0_My3KFAwurT/view",
              "preview_url": "https://drive.google.com/file/d/1PYQIBpcBrNZ84kh5fcoq0_My3KFAwurT/preview",
              "name": "BMA2023 - Bahasa Mandarin II.pdf",
              "title": "BMA2023 - Bahasa Mandarin II",
              "title_ar": "امتحان سابق: BMA2023 · اللغة الصينية (الماندرين) ٢",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2023 · Bahasa Mandarin II",
              "subjectCode": "BMA2023",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 128508,
              "tags": [
                "past-paper",
                "bma2023",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2023 - Bahasa Mandarin II\n\nHimpunan kertas peperiksaan **BMA2023 Bahasa Mandarin II** bagi pengukuhan tatabahasa dan pemahaman teks Mandarin.\n\n- **Kod Kursus:** BMA2023 · Bahasa Mandarin II\n- **Saiz Fail PDF:** 125 KB (`128,508 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2023`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1fGp3n2QrY",
              "drive_file_id": "1fGp3n2QrYOH-Hj6BYDEZfyGE7iwfUtkW",
              "drive_url": "https://drive.google.com/file/d/1fGp3n2QrYOH-Hj6BYDEZfyGE7iwfUtkW/view",
              "preview_url": "https://drive.google.com/file/d/1fGp3n2QrYOH-Hj6BYDEZfyGE7iwfUtkW/preview",
              "name": "BMA2023 - Bahasa Mandarin ii (1).pdf",
              "title": "BMA2023 - Bahasa Mandarin ii (1)",
              "title_ar": "امتحان سابق: BMA2023 · اللغة الصينية (الماندرين) ٢ — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2023 · Bahasa Mandarin II",
              "subjectCode": "BMA2023",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 175107,
              "tags": [
                "past-paper",
                "bma2023",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2023 - Bahasa Mandarin ii (1)\n\nHimpunan kertas peperiksaan **BMA2023 Bahasa Mandarin II** bagi pengukuhan tatabahasa dan pemahaman teks Mandarin.\n\n- **Kod Kursus:** BMA2023 · Bahasa Mandarin II\n- **Saiz Fail PDF:** 171 KB (`175,107 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2023`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1anGVMKo02",
              "drive_file_id": "1anGVMKo025DOsuZgQY4NxFB-shf8pMX-",
              "drive_url": "https://drive.google.com/file/d/1anGVMKo025DOsuZgQY4NxFB-shf8pMX-/view",
              "preview_url": "https://drive.google.com/file/d/1anGVMKo025DOsuZgQY4NxFB-shf8pMX-/preview",
              "name": "BMA2023 - Mandarin II (1).pdf",
              "title": "BMA2023 - Mandarin II (1)",
              "title_ar": "امتحان سابق: BMA2023 · اللغة الصينية (الماندرين) ٢ — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2023 · Bahasa Mandarin II",
              "subjectCode": "BMA2023",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1376651,
              "tags": [
                "past-paper",
                "bma2023",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2023 - Mandarin II (1)\n\nHimpunan kertas peperiksaan **BMA2023 Bahasa Mandarin II** bagi pengukuhan tatabahasa dan pemahaman teks Mandarin.\n\n- **Kod Kursus:** BMA2023 · Bahasa Mandarin II\n- **Saiz Fail PDF:** 1.31 MB (`1,376,651 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2023`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1P8FiamfY1",
              "drive_file_id": "1P8FiamfY1pRzB0nnV4yO4z41wPDeXXld",
              "drive_url": "https://drive.google.com/file/d/1P8FiamfY1pRzB0nnV4yO4z41wPDeXXld/view",
              "preview_url": "https://drive.google.com/file/d/1P8FiamfY1pRzB0nnV4yO4z41wPDeXXld/preview",
              "name": "BMA2023 - Mandarin II (2).pdf",
              "title": "BMA2023 - Mandarin II (2)",
              "title_ar": "امتحان سابق: BMA2023 · اللغة الصينية (الماندرين) ٢ — (2)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2023 · Bahasa Mandarin II",
              "subjectCode": "BMA2023",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 1385511,
              "tags": [
                "past-paper",
                "bma2023",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2023 - Mandarin II (2)\n\nHimpunan kertas peperiksaan **BMA2023 Bahasa Mandarin II** bagi pengukuhan tatabahasa dan pemahaman teks Mandarin.\n\n- **Kod Kursus:** BMA2023 · Bahasa Mandarin II\n- **Saiz Fail PDF:** 1.32 MB (`1,385,511 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2023`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1EjRFBAkqp",
              "drive_file_id": "1EjRFBAkqpKqbBKZ67Y5KoDnOfIAv4RH7",
              "drive_url": "https://drive.google.com/file/d/1EjRFBAkqpKqbBKZ67Y5KoDnOfIAv4RH7/view",
              "preview_url": "https://drive.google.com/file/d/1EjRFBAkqpKqbBKZ67Y5KoDnOfIAv4RH7/preview",
              "name": "BMA2023 - Mandarin II.pdf",
              "title": "BMA2023 - Mandarin II",
              "title_ar": "امتحان سابق: BMA2023 · اللغة الصينية (الماندرين) ٢ — نسخة ب",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "BMA2023 · Bahasa Mandarin II",
              "subjectCode": "BMA2023",
              "batch": "Qaysar / Mansoura",
              "semester": "Elective (EP)",
              "sizeBytes": 2784331,
              "tags": [
                "past-paper",
                "bma2023",
                "mandarin",
                "elektif",
                "bahasa-asing"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-fiqh-bahasa"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib"
              ],
              "summary_md": "# BMA2023 - Mandarin II\n\nHimpunan kertas peperiksaan **BMA2023 Bahasa Mandarin II** bagi pengukuhan tatabahasa dan pemahaman teks Mandarin.\n\n- **Kod Kursus:** BMA2023 · Bahasa Mandarin II\n- **Saiz Fail PDF:** 2.66 MB (`2,784,331 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/BMA2023`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Fiqh Bahasa: Isytiqaq, Taraduf, Mushtarak & Ta'rib]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-sks1362",
          "name": "SKS1362",
          "name_ar": "SKS1362 · تكنولوجيا المعلومات والاتصالات",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "SKS1362",
          "batch": "Ihtiyat",
          "drive_file_id": "1QEWsZs-ydkWUoBT_R_5Np6NIeFPFuyUc",
          "drive_url": "https://drive.google.com/drive/folders/1QEWsZs-ydkWUoBT_R_5Np6NIeFPFuyUc",
          "children": [
            {
              "id": "pdf-1fArOKTYo3",
              "drive_file_id": "1fArOKTYo30y3Ak5hTlcojqewzjBLAo6b",
              "drive_url": "https://drive.google.com/file/d/1fArOKTYo30y3Ak5hTlcojqewzjBLAo6b/view",
              "preview_url": "https://drive.google.com/file/d/1fArOKTYo30y3Ak5hTlcojqewzjBLAo6b/preview",
              "name": "SKS1362 - Information & Communication Technology (1).pdf",
              "title": "SKS1362 - Information & Communication Technology (1)",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 2619407,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information & Communication Technology (1)\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 2.50 MB (`2,619,407 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1C1y1Va1zh",
              "drive_file_id": "1C1y1Va1zh91py2c7Fm44Y4GoOtqp9554",
              "drive_url": "https://drive.google.com/file/d/1C1y1Va1zh91py2c7Fm44Y4GoOtqp9554/view",
              "preview_url": "https://drive.google.com/file/d/1C1y1Va1zh91py2c7Fm44Y4GoOtqp9554/preview",
              "name": "SKS1362 - Information & Communication Technology (2).pdf",
              "title": "SKS1362 - Information & Communication Technology (2)",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — (2)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 95324,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information & Communication Technology (2)\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 93 KB (`95,324 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1A-Zq8Htwu",
              "drive_file_id": "1A-Zq8Htwur9wEsNoqtYt0WOEPhdPrF9I",
              "drive_url": "https://drive.google.com/file/d/1A-Zq8Htwur9wEsNoqtYt0WOEPhdPrF9I/view",
              "preview_url": "https://drive.google.com/file/d/1A-Zq8Htwur9wEsNoqtYt0WOEPhdPrF9I/preview",
              "name": "SKS1362 - Information & Communication Technology (3).pdf",
              "title": "SKS1362 - Information & Communication Technology (3)",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — (3)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 106484,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information & Communication Technology (3)\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 104 KB (`106,484 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1Kc-xiv90T",
              "drive_file_id": "1Kc-xiv90Tqcx2TSRb2yqHM2eN47TLBvh",
              "drive_url": "https://drive.google.com/file/d/1Kc-xiv90Tqcx2TSRb2yqHM2eN47TLBvh/view",
              "preview_url": "https://drive.google.com/file/d/1Kc-xiv90Tqcx2TSRb2yqHM2eN47TLBvh/preview",
              "name": "SKS1362 - Information & Communication Technology (4).pdf",
              "title": "SKS1362 - Information & Communication Technology (4)",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — (4)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 227238,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information & Communication Technology (4)\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 222 KB (`227,238 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1RWJkBXHwf",
              "drive_file_id": "1RWJkBXHwf9UJcTYWphFw8fENKDZ02JWZ",
              "drive_url": "https://drive.google.com/file/d/1RWJkBXHwf9UJcTYWphFw8fENKDZ02JWZ/view",
              "preview_url": "https://drive.google.com/file/d/1RWJkBXHwf9UJcTYWphFw8fENKDZ02JWZ/preview",
              "name": "SKS1362 - Information & Communication Technology.pdf",
              "title": "SKS1362 - Information & Communication Technology",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 85488,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information & Communication Technology\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 83 KB (`85,488 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1t29cDxSsT",
              "drive_file_id": "1t29cDxSsT5hdLfDLVuUvld5alUlgJiZZ",
              "drive_url": "https://drive.google.com/file/d/1t29cDxSsT5hdLfDLVuUvld5alUlgJiZZ/view",
              "preview_url": "https://drive.google.com/file/d/1t29cDxSsT5hdLfDLVuUvld5alUlgJiZZ/preview",
              "name": "SKS1362 - Information And Communication Technology (1).pdf",
              "title": "SKS1362 - Information And Communication Technology (1)",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — (1)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 2427457,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information And Communication Technology (1)\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 2.32 MB (`2,427,457 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1bXip2-0q3",
              "drive_file_id": "1bXip2-0q3N-WBINQtV8QWqyaC2bfrUyK",
              "drive_url": "https://drive.google.com/file/d/1bXip2-0q3N-WBINQtV8QWqyaC2bfrUyK/view",
              "preview_url": "https://drive.google.com/file/d/1bXip2-0q3N-WBINQtV8QWqyaC2bfrUyK/preview",
              "name": "SKS1362 - Information And Communication Technology (2).pdf",
              "title": "SKS1362 - Information And Communication Technology (2)",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — (2)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 104220,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information And Communication Technology (2)\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 102 KB (`104,220 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1MO7z3OOjF",
              "drive_file_id": "1MO7z3OOjF2PyNrC--9PIa14J3WMeSzvR",
              "drive_url": "https://drive.google.com/file/d/1MO7z3OOjF2PyNrC--9PIa14J3WMeSzvR/view",
              "preview_url": "https://drive.google.com/file/d/1MO7z3OOjF2PyNrC--9PIa14J3WMeSzvR/preview",
              "name": "SKS1362 - Information And Communication Technology.pdf",
              "title": "SKS1362 - Information And Communication Technology",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — نسخة ٢",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 2622293,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362 - Information And Communication Technology\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 2.50 MB (`2,622,293 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1v4xwd-3da",
              "drive_file_id": "1v4xwd-3daD6urqjq5Zoo3l-zj6zwH5sO",
              "drive_url": "https://drive.google.com/file/d/1v4xwd-3daD6urqjq5Zoo3l-zj6zwH5sO/view",
              "preview_url": "https://drive.google.com/file/d/1v4xwd-3daD6urqjq5Zoo3l-zj6zwH5sO/preview",
              "name": "SKS1362_Information_And_Communication.pdf",
              "title": "SKS1362_Information_And_Communication",
              "title_ar": "امتحان سابق: SKS1362 · تكنولوجيا المعلومات والاتصالات — نسخة ٣",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "SKS1362 · Teknologi Maklumat & Komunikasi (ICT)",
              "subjectCode": "SKS1362",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 2442593,
              "tags": [
                "past-paper",
                "sks1362",
                "ict",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-perkamusan-mujam",
                "note-nahu1-irab"
              ],
              "wikiLinks": [
                "Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah",
                "Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah"
              ],
              "summary_md": "# SKS1362_Information_And_Communication\n\nKoleksi soalan tahun lepas **SKS1362 Information & Communication Technology (ICT)** bagi kursus teras fakulti Tahun 1.\n\n- **Kod Kursus:** SKS1362 · Teknologi Maklumat & Komunikasi (ICT)\n- **Saiz Fail PDF:** 2.33 MB (`2,442,593 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/SKS1362`)\n\n## Pautan Nota Berkaitan\n- [[Perkamusan Arab: Manahij al-Ma'ajim al-Arabiyyah]]\n- [[Nahu I: I'rab al-Ism & Alamat Asliyyah / Far'iyyah]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-ute1012",
          "name": "UTE1012",
          "name_ar": "UTE1012 · العلاقات العرقية",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "UTE1012",
          "batch": "Ihtiyat",
          "drive_file_id": "1YfeaWsZZ-QeHYyoV2OYFGxc5w9SgKXEz",
          "drive_url": "https://drive.google.com/drive/folders/1YfeaWsZZ-QeHYyoV2OYFGxc5w9SgKXEz",
          "children": [
            {
              "id": "pdf-1KnHiwucfv",
              "drive_file_id": "1KnHiwucfvW_amHHvElxxJqiStnPIT6lh",
              "drive_url": "https://drive.google.com/file/d/1KnHiwucfvW_amHHvElxxJqiStnPIT6lh/view",
              "preview_url": "https://drive.google.com/file/d/1KnHiwucfvW_amHHvElxxJqiStnPIT6lh/preview",
              "name": "Hubungan Etnik - UTE1012 Kertas 2.pdf",
              "title": "Hubungan Etnik - UTE1012 Kertas 2",
              "title_ar": "امتحان سابق: UTE1012 · العلاقات العرقية — ورقة 2",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTE1012 · Hubungan Etnik",
              "subjectCode": "UTE1012",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 170937,
              "tags": [
                "past-paper",
                "ute1012",
                "hubungan-etnik",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-melayu-islam",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# Hubungan Etnik - UTE1012 Kertas 2\n\nKertas soalan peperiksaan **UTE1012 Hubungan Etnik** meliputi keharmonian masyarakat majmuk dan kerangka kenegaraan Malaysia.\n\n- **Kod Kursus:** UTE1012 · Hubungan Etnik\n- **Saiz Fail PDF:** 167 KB (`170,937 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTE1012`)\n\n## Pautan Nota Berkaitan\n- [[Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1Pql1mTMiI",
              "drive_file_id": "1Pql1mTMiIwmbYbYLvjZ-fxPiP_dzUFcY",
              "drive_url": "https://drive.google.com/file/d/1Pql1mTMiIwmbYbYLvjZ-fxPiP_dzUFcY/view",
              "preview_url": "https://drive.google.com/file/d/1Pql1mTMiIwmbYbYLvjZ-fxPiP_dzUFcY/preview",
              "name": "Hubungan Etnik - UTE1012.pdf",
              "title": "Hubungan Etnik - UTE1012",
              "title_ar": "امتحان سابق: UTE1012 · العلاقات العرقية",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTE1012 · Hubungan Etnik",
              "subjectCode": "UTE1012",
              "batch": "Ihtiyat",
              "semester": "Semester 1",
              "sizeBytes": 223889,
              "tags": [
                "past-paper",
                "ute1012",
                "hubungan-etnik",
                "ihtiyat",
                "usim"
              ],
              "links": [
                "note-melayu-islam",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# Hubungan Etnik - UTE1012\n\nKertas soalan peperiksaan **UTE1012 Hubungan Etnik** meliputi keharmonian masyarakat majmuk dan kerangka kenegaraan Malaysia.\n\n- **Kod Kursus:** UTE1012 · Hubungan Etnik\n- **Saiz Fail PDF:** 219 KB (`223,889 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTE1012`)\n\n## Pautan Nota Berkaitan\n- [[Sastera Melayu Islam: Hamzah Fansuri, Hikayat & Syair Sufi]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        },
        {
          "id": "folder-papers-utk2012",
          "name": "UTK2012",
          "name_ar": "UTK2012 · التفكير النقدي وحل المشكلات",
          "type": "folder",
          "folderKey": "PAST_PAPERS",
          "subjectCode": "UTK2012",
          "batch": "Adraa",
          "drive_file_id": "1VGb8OKe7juanPdPA5-s9KMeI18ZJ1apd",
          "drive_url": "https://drive.google.com/drive/folders/1VGb8OKe7juanPdPA5-s9KMeI18ZJ1apd",
          "children": [
            {
              "id": "pdf-19IB4AwaR8",
              "drive_file_id": "19IB4AwaR865Oim9Uab_vK47C1NNbV1Pd",
              "drive_url": "https://drive.google.com/file/d/19IB4AwaR865Oim9Uab_vK47C1NNbV1Pd/view",
              "preview_url": "https://drive.google.com/file/d/19IB4AwaR865Oim9Uab_vK47C1NNbV1Pd/preview",
              "name": "UTK2012 - 20142015 CTPS JUN .pdf.pdf",
              "title": "UTK2012 - 20142015 CTPS JUN",
              "title_ar": "امتحان سابق: UTK2012 · التفكير النقدي وحل المشكلات — 20142015 CTPS JUN",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)",
              "subjectCode": "UTK2012",
              "batch": "Adraa",
              "semester": "Semester 3",
              "sizeBytes": 259735,
              "tags": [
                "past-paper",
                "utk2012",
                "ctps",
                "adraa",
                "usim"
              ],
              "links": [
                "note-balaghah1-bayan",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# UTK2012 - 20142015 CTPS JUN\n\nHimpunan kertas soalan peperiksaan **UTK2012 Critical Thinking & Problem Solving (CTPS)** merentasi beberapa sesi akademik.\n\n- **Kod Kursus:** UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)\n- **Saiz Fail PDF:** 254 KB (`259,735 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTK2012`)\n\n## Pautan Nota Berkaitan\n- [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1WcuYgfCLi",
              "drive_file_id": "1WcuYgfCLiqyZuTtCRmwgrBZCrHvPeWj0",
              "drive_url": "https://drive.google.com/file/d/1WcuYgfCLiqyZuTtCRmwgrBZCrHvPeWj0/view",
              "preview_url": "https://drive.google.com/file/d/1WcuYgfCLiqyZuTtCRmwgrBZCrHvPeWj0/preview",
              "name": "UTK2012 - 20152016 CTPS JUN.pdf.pdf",
              "title": "UTK2012 - 20152016 CTPS JUN",
              "title_ar": "امتحان سابق: UTK2012 · التفكير النقدي وحل المشكلات — 20152016 CTPS JUN",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)",
              "subjectCode": "UTK2012",
              "batch": "Adraa",
              "semester": "Semester 3",
              "sizeBytes": 227979,
              "tags": [
                "past-paper",
                "utk2012",
                "ctps",
                "adraa",
                "usim"
              ],
              "links": [
                "note-balaghah1-bayan",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# UTK2012 - 20152016 CTPS JUN\n\nHimpunan kertas soalan peperiksaan **UTK2012 Critical Thinking & Problem Solving (CTPS)** merentasi beberapa sesi akademik.\n\n- **Kod Kursus:** UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)\n- **Saiz Fail PDF:** 223 KB (`227,979 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTK2012`)\n\n## Pautan Nota Berkaitan\n- [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1WLnI9vPA9",
              "drive_file_id": "1WLnI9vPA9CQAoNxiVtQKitazHnMMDSIH",
              "drive_url": "https://drive.google.com/file/d/1WLnI9vPA9CQAoNxiVtQKitazHnMMDSIH/view",
              "preview_url": "https://drive.google.com/file/d/1WLnI9vPA9CQAoNxiVtQKitazHnMMDSIH/preview",
              "name": "UTK2012 - 20152016 CTPS Jan.pdf-4.pdf",
              "title": "UTK2012 - 20152016 CTPS Jan -4",
              "title_ar": "امتحان سابق: UTK2012 · التفكير النقدي وحل المشكلات — 20152016 CTPS Jan (4)",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)",
              "subjectCode": "UTK2012",
              "batch": "Adraa",
              "semester": "Semester 3",
              "sizeBytes": 207395,
              "tags": [
                "past-paper",
                "utk2012",
                "ctps",
                "adraa",
                "usim"
              ],
              "links": [
                "note-balaghah1-bayan",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# UTK2012 - 20152016 CTPS Jan -4\n\nHimpunan kertas soalan peperiksaan **UTK2012 Critical Thinking & Problem Solving (CTPS)** merentasi beberapa sesi akademik.\n\n- **Kod Kursus:** UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)\n- **Saiz Fail PDF:** 203 KB (`207,395 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTK2012`)\n\n## Pautan Nota Berkaitan\n- [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1vRrYzfK4q",
              "drive_file_id": "1vRrYzfK4qryognEvHqw_EWxnC5_vH8tO",
              "drive_url": "https://drive.google.com/file/d/1vRrYzfK4qryognEvHqw_EWxnC5_vH8tO/view",
              "preview_url": "https://drive.google.com/file/d/1vRrYzfK4qryognEvHqw_EWxnC5_vH8tO/preview",
              "name": "UTK2012 CTPS SEM I 20122013.pdf",
              "title": "UTK2012 CTPS SEM I 20122013",
              "title_ar": "امتحان سابق: UTK2012 · التفكير النقدي وحل المشكلات — SEM I 20122013 نسخة أ",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)",
              "subjectCode": "UTK2012",
              "batch": "Adraa",
              "semester": "Semester 3",
              "sizeBytes": 981255,
              "tags": [
                "past-paper",
                "utk2012",
                "ctps",
                "adraa",
                "usim"
              ],
              "links": [
                "note-balaghah1-bayan",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# UTK2012 CTPS SEM I 20122013\n\nHimpunan kertas soalan peperiksaan **UTK2012 Critical Thinking & Problem Solving (CTPS)** merentasi beberapa sesi akademik.\n\n- **Kod Kursus:** UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)\n- **Saiz Fail PDF:** 958 KB (`981,255 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTK2012`)\n\n## Pautan Nota Berkaitan\n- [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1-oAVnZnT-",
              "drive_file_id": "1-oAVnZnT-Rzo6VMoUdr2jHYkJ1hT9_eu",
              "drive_url": "https://drive.google.com/file/d/1-oAVnZnT-Rzo6VMoUdr2jHYkJ1hT9_eu/view",
              "preview_url": "https://drive.google.com/file/d/1-oAVnZnT-Rzo6VMoUdr2jHYkJ1hT9_eu/preview",
              "name": "UTK2012 CTPS SEM I 20132014.pdf",
              "title": "UTK2012 CTPS SEM I 20132014",
              "title_ar": "امتحان سابق: UTK2012 · التفكير النقدي وحل المشكلات — SEM I 20132014 نسخة أ",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)",
              "subjectCode": "UTK2012",
              "batch": "Adraa",
              "semester": "Semester 3",
              "sizeBytes": 1593948,
              "tags": [
                "past-paper",
                "utk2012",
                "ctps",
                "adraa",
                "usim"
              ],
              "links": [
                "note-balaghah1-bayan",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# UTK2012 CTPS SEM I 20132014\n\nHimpunan kertas soalan peperiksaan **UTK2012 Critical Thinking & Problem Solving (CTPS)** merentasi beberapa sesi akademik.\n\n- **Kod Kursus:** UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)\n- **Saiz Fail PDF:** 1.52 MB (`1,593,948 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTK2012`)\n\n## Pautan Nota Berkaitan\n- [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            },
            {
              "id": "pdf-1PX5zw4hl_",
              "drive_file_id": "1PX5zw4hl_i9EH0aahdY1LD26uxODbtOn",
              "drive_url": "https://drive.google.com/file/d/1PX5zw4hl_i9EH0aahdY1LD26uxODbtOn/view",
              "preview_url": "https://drive.google.com/file/d/1PX5zw4hl_i9EH0aahdY1LD26uxODbtOn/preview",
              "name": "UTK2012 CTPS SEM II 20132014.pdf",
              "title": "UTK2012 CTPS SEM II 20132014",
              "title_ar": "امتحان سابق: UTK2012 · التفكير النقدي وحل المشكلات — SEM II 20132014 نسخة أ",
              "type": "file",
              "kind": "past_paper",
              "category": "past_paper",
              "subject": "UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)",
              "subjectCode": "UTK2012",
              "batch": "Adraa",
              "semester": "Semester 3",
              "sizeBytes": 721497,
              "tags": [
                "past-paper",
                "utk2012",
                "ctps",
                "adraa",
                "usim"
              ],
              "links": [
                "note-balaghah1-bayan",
                "note-metode-sastera-islam"
              ],
              "wikiLinks": [
                "Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)",
                "Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik"
              ],
              "summary_md": "# UTK2012 CTPS SEM II 20132014\n\nHimpunan kertas soalan peperiksaan **UTK2012 Critical Thinking & Problem Solving (CTPS)** merentasi beberapa sesi akademik.\n\n- **Kod Kursus:** UTK2012 · Pemikiran Kritis & Penyelesaian Masalah (CTPS)\n- **Saiz Fail PDF:** 705 KB (`721,497 bytes`)\n- **Sumber:** Google Drive Rasmi NSI (`Past Years Paper/UTK2012`)\n\n## Pautan Nota Berkaitan\n- [[Balaghah I: Tashbih, Majaz & Kinayah (Ilm al-Bayan)]]\n- [[Metode Kesusasteraan Islam: Konsep Takmilah & Tauhidik]]",
              "updated_at": "2026-12-17",
              "uploaded_by_name": "NSI Admin"
            }
          ]
        }
      ],
    },
  ],
};
