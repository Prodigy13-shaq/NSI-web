import { CONFIG, isConfigured } from './config.js';
import { DEMO_VAULT_TREE } from './data/vault-demo.js';

const VAULT_DEMO_STORAGE_KEY = 'nsi_vault_demo_v1';
const ALLOWED_DEMO_ROLES = ['student', 'member', 'lecturer', 'admin'];

/**
 * Rich demo dataset so the user can explore the full UI/UX immediately
 * before deploying Google Apps Script.
 */
const DEMO_STATE = {
  user: {
    email: 'student.demo@gmail.com',
    name: 'Ahmad Firdaus',
    role: 'admin', // Can be toggled in Preview Mode
    status: 'approved',
  },
  cohortSummary: [
    { batch: 'Mansoura', ar: 'المنصورة', count: 48, tagline_en: 'Legacy Cohort · Senior Scholars', tagline_ar: 'دفعة المنصورة · الجيل المؤسس' },
    { batch: 'Qaysar', ar: 'قيصر', count: 54, tagline_en: 'Leadership & Literary Fellows', tagline_ar: 'دفعة قيصر · رواد الأدب والقيادة' },
    { batch: 'Adraa', ar: 'عذراء', count: 61, tagline_en: 'Active Creative Collective', tagline_ar: 'دفعة عذراء · الإبداع والعطاء' },
    { batch: 'Ihtiyat', ar: 'احتياط', count: 43, tagline_en: 'Rising Torchbearers', tagline_ar: 'دفعة احتياط · حملة الراية الجدد' },
  ],
  students: [
    { id: 's1', cohort_batch: 'Mansoura', name: 'Amirul Mukminin bin Rosli', matric_no: 'A221055', phone_no: '012-7734 8812' },
    { id: 's2', cohort_batch: 'Qaysar', name: 'Muhammad Luqman Hakim', matric_no: 'A231019', phone_no: '019-4412 0093' },
    { id: 's3', cohort_batch: 'Qaysar', name: 'Siti Khadijah binti Omar', matric_no: 'A231104', phone_no: '017-9901 2341' },
    { id: 's4', cohort_batch: 'Adraa', name: 'Nur Aisyah binti Zulkifli', matric_no: 'A241088', phone_no: '013-8821 4410' },
    { id: 's5', cohort_batch: 'Ihtiyat', name: 'Ahmad Firdaus bin Azman', matric_no: 'A251042', phone_no: '011-2345 6789' },
  ],
  programs: [
    {
      id: 'p1',
      title_en: 'Malam Puisi & Sastera Islam 2026',
      title_ar: 'ليلة الشعر والأدب الإسلامي ٢٠٢٦',
      desc_en: 'Annual flagship literary night celebrating classical & contemporary Arabic-Islamic poetry, qasidah, and creative writing.',
      desc_ar: 'الأمسية الأدبية السنوية للاحتفاء بالشعر العربي والإسلامي والقصائد والكتابة الإبداعية.',
      date: '2026-12-18',
      status: 'active',
      media_folder_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'p2',
      title_en: 'Arabic Calligraphy & Manuscript Workshop',
      title_ar: 'ورشة الخط العربي والمخطوطات',
      desc_en: 'Hands-on Thuluth and Naskh calligraphy intensive led by senior NSI fellows.',
      desc_ar: 'ورشة عملية في خطي الثلث والنسخ بإشراف نخبة من خريجي النادي.',
      date: '2026-12-05',
      status: 'active',
      media_folder_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'p3',
      title_en: 'Nadwah Turath & Modern Thought',
      title_ar: 'ندوة التراث والفكر المعاصر',
      desc_en: 'Academic symposium bridging classical Islamic literary heritage with modern discourse.',
      desc_ar: 'ندوة علمية تربط التراث الأدبي الإسلامي بالخطاب المعاصر.',
      date: '2026-05-14',
      status: 'past',
      media_folder_url: CONFIG.DRIVE_ROOT_URL,
    },
  ],
  epanduan: [
    {
      id: 'e1',
      batch: 'Ihtiyat',
      semester: 'Semester 1',
      subject_code: 'ARB 1101',
      title_en: 'Foundations of Balaghah & Nahwu',
      title_ar: 'أساسيات البلاغة والنحو',
      description: 'Core subject guide, lecturer recommendations, and credit planning for Ihtiyat.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'e2',
      batch: 'Adraa',
      semester: 'Semester 3',
      subject_code: 'LIT 2304',
      title_en: 'Classical Islamic Prose & Adab',
      title_ar: 'النثر الإسلامي الكلاسيكي والأدب',
      description: 'Elective pairing tips and assessment breakdown for Adraa.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'e3',
      batch: 'Qaysar',
      semester: 'Semester 5',
      subject_code: 'LIT 3501',
      title_en: 'Modern Islamic Literary Criticism',
      title_ar: 'النقد الأدبي الإسلامي الحديث',
      description: 'Seminar preparation and research methodology guide for Qaysar.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'e4',
      batch: 'Mansoura',
      semester: 'Semester 7',
      subject_code: 'FYP 4100',
      title_en: 'Final Year Thesis & Manuscript Guide',
      title_ar: 'دليل بحث التخرج والمخطوطات',
      description: 'Thesis formatting, supervisor pairing, and defense tips for Mansoura.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
  ],
  notes: [
    {
      id: 'n1',
      title: 'Al-Bayan & Metaphor — Lecture Week 1–6',
      category: 'lecture',
      subject: 'Balaghah (ARB 2102)',
      semester: 'Sem 2',
      drive_url: CONFIG.DRIVE_ROOT_URL,
      uploaded_by_email: 'dr.hussain@gmail.com',
      uploaded_by_name: 'Ustaz Hussain',
      uploaded_at: '2026-10-12',
    },
    {
      id: 'n2',
      title: 'Mindmap: Qawaid Fiqhiyyah & Literary Maxims',
      category: 'student',
      subject: 'Usul & Adab (ISL 2201)',
      semester: 'Sem 3',
      drive_url: CONFIG.DRIVE_ROOT_URL,
      uploaded_by_email: 'aisyah.nsi@gmail.com',
      uploaded_by_name: 'Nur Aisyah',
      uploaded_at: '2026-11-04',
    },
  ],
  magazines: [
    {
      id: 'm1',
      batch: 'Mansoura',
      year: '2024',
      title_en: 'Al-Qalam · Mansoura Edition',
      title_ar: 'مجلة القلم — دفعة المنصورة',
      description: 'Anthology, cohort portraits, reflections, and committee chronicles of Mansoura.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'm2',
      batch: 'Qaysar',
      year: '2025',
      title_en: 'Al-Qalam · Qaysar Edition',
      title_ar: 'مجلة القلم — دفعة قيصر',
      description: 'Annual batch memory magazine featuring essays, poetry, and event photography of Qaysar.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'm3',
      batch: 'Adraa',
      year: '2026',
      title_en: 'Al-Qalam · Adraa Edition',
      title_ar: 'مجلة القلم — دفعة عذراء',
      description: 'Creative showcase, literary essays, and memories of Adraa.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
    {
      id: 'm4',
      batch: 'Ihtiyat',
      year: '2026',
      title_en: 'Al-Qalam · Ihtiyat Orientation Zine',
      title_ar: 'مجلة القلم — دفعة احتياط',
      description: 'First-year welcome anthology and cohort memories of Ihtiyat.',
      drive_url: CONFIG.DRIVE_ROOT_URL,
    },
  ],
  users: [
    { email: 'admin.nsi@gmail.com', name: 'Ahmad Firdaus', role: 'admin', status: 'approved' },
    { email: 'adiamzar@usim.edu.my', name: 'Dr. Mohd Adi Amzar', role: 'lecturer', status: 'approved' },
    { email: 'luqman.hakim@gmail.com', name: 'Luqman Hakim', role: 'student', status: 'pending' },
    { email: 'khadijah.omar@gmail.com', name: 'Siti Khadijah', role: 'member', status: 'approved' },
  ],
};

function cloneVault(data) {
  return JSON.parse(JSON.stringify(data));
}

function loadDemoVaultTree() {
  try {
    const raw = localStorage.getItem(VAULT_DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (Array.isArray(parsed) || Array.isArray(parsed.children))) {
        return parsed;
      }
    }
  } catch (_) {
    // ignore corrupted localStorage and re-seed
  }
  const seeded = cloneVault(DEMO_VAULT_TREE);
  saveDemoVaultTree(seeded);
  return seeded;
}

function saveDemoVaultTree(tree) {
  try {
    localStorage.setItem(VAULT_DEMO_STORAGE_KEY, JSON.stringify(tree));
  } catch (_) {
    // ignore quota errors in private browsing
  }
}

function extractDriveFileId(url) {
  if (!url) return '';
  const match = String(url).match(/\/d\/([a-zA-Z0-9_-]{10,})/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  return match ? match[1] : '';
}

function findOrCreateVaultFolder(parentChildren, name, folderKey) {
  let folder = parentChildren.find(
    (c) => c.type === 'folder' && (c.name === name || (folderKey && c.folderKey === folderKey))
  );
  if (!folder) {
    folder = {
      id: 'vf-folder-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name,
      type: 'folder',
      folderKey: folderKey || 'NOTES',
      drive_url: CONFIG.DRIVE_ROOT_URL,
      children: [],
    };
    parentChildren.push(folder);
  }
  if (!Array.isArray(folder.children)) folder.children = [];
  return folder;
}

function insertDemoVaultFile(payload) {
  const tree = loadDemoVaultTree();
  const rootChildren = Array.isArray(tree) ? tree : (tree.children = tree.children || []);
  const targetFolder =
    payload.targetFolder === 'PAST_PAPERS' || payload.category === 'past_paper'
      ? 'PAST_PAPERS'
      : 'NOTES';
  const topFolderName = targetFolder === 'PAST_PAPERS' ? '05_Past_Year_Papers' : '03_Notes';

  let targetNode = rootChildren.find(
    (c) =>
      c.type === 'folder' &&
      (c.folderKey === targetFolder ||
        c.name === topFolderName ||
        (targetFolder === 'PAST_PAPERS' ? /past/i.test(c.name) : /note/i.test(c.name)))
  );
  if (!targetNode) {
    targetNode = findOrCreateVaultFolder(rootChildren, topFolderName, targetFolder);
  }
  if (!Array.isArray(targetNode.children)) targetNode.children = [];

  let destination = targetNode;
  if (payload.subfolderName && String(payload.subfolderName).trim()) {
    const segments = String(payload.subfolderName)
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    for (const seg of segments) {
      destination = findOrCreateVaultFolder(destination.children, seg, targetFolder);
    }
  }

  const tags = Array.isArray(payload.tags)
    ? payload.tags
    : String(payload.tags || '')
        .split(',')
        .map((s) => s.trim().replace(/^#/, ''))
        .filter(Boolean);

  const fileNode = {
    id: 'vf-' + Date.now(),
    name: payload.fileName || `${payload.title || 'Untitled'}.pdf`,
    title: payload.title || payload.fileName || 'Untitled Vault File',
    type: 'file',
    kind: targetFolder === 'PAST_PAPERS' ? 'past_paper' : 'note',
    folderKey: targetFolder,
    category: payload.category || (targetFolder === 'PAST_PAPERS' ? 'past_paper' : 'lecture'),
    subject: payload.subject || payload.subfolderName || 'General',
    semester: payload.semester || '-',
    batch: payload.batch || '',
    tags,
    links: Array.isArray(payload.links) ? payload.links : [],
    summary_md:
      payload.summary_md ||
      `Uploaded to **${topFolderName}**${payload.subfolderName ? ` / ${payload.subfolderName}` : ''}.`,
    drive_file_id: extractDriveFileId(payload.external_url) || '',
    drive_url: payload.external_url || CONFIG.DRIVE_ROOT_URL,
    uploaded_by_email: DEMO_STATE.user.email,
    uploaded_by_name: DEMO_STATE.user.name,
    updated_at: new Date().toISOString().slice(0, 10),
  };

  destination.children.unshift(fileNode);
  saveDemoVaultTree(tree);
  return { tree, fileNode };
}

async function callBackend(action, payload = {}, idToken = '') {
  if (!isConfigured()) {
    return handleDemoAction(action, payload);
  }

  const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, idToken, ...payload }),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.error || 'Backend request failed');
  }
  return data;
}

function handleDemoAction(action, payload) {
  switch (action) {
    case 'getPublicData':
      return {
        ok: true,
        user: DEMO_STATE.user,
        programs: DEMO_STATE.programs,
        epanduan: DEMO_STATE.epanduan,
        notes: DEMO_STATE.notes,
        magazines: DEMO_STATE.magazines,
        cohortSummary: DEMO_STATE.cohortSummary,
        storage: { usedBytes: 1288490188, maxBytes: 50 * 1024 * 1024 * 1024 },
      };
    case 'getStudents':
      if (
        DEMO_STATE.user.role !== 'admin' &&
        DEMO_STATE.user.role !== 'lecturer' &&
        DEMO_STATE.user.status !== 'approved'
      ) {
        throw new Error('Member approval required');
      }
      return { ok: true, students: DEMO_STATE.students };
    case 'requestMemberAccess':
      DEMO_STATE.user.status = 'pending';
      return { ok: true, user: { ...DEMO_STATE.user } };
    case 'getDriveVaultTree':
      return {
        ok: true,
        tree: loadDemoVaultTree(),
        driveRootUrl: CONFIG.DRIVE_ROOT_URL,
      };
    case 'uploadNote': {
      if (DEMO_STATE.user.role !== 'admin') {
        throw new Error('Admin only: Only NSI Admin can upload Notes & Past Year Papers.');
      }
      const note = {
        id: 'n-' + Date.now(),
        title: payload.title,
        category: payload.category,
        subject: payload.subject,
        semester: payload.semester,
        drive_url: payload.external_url || CONFIG.DRIVE_ROOT_URL,
        uploaded_by_email: DEMO_STATE.user.email,
        uploaded_by_name: DEMO_STATE.user.name,
        uploaded_at: new Date().toISOString().slice(0, 10),
      };
      DEMO_STATE.notes.unshift(note);
      insertDemoVaultFile(payload);
      return { ok: true, note };
    }
    case 'uploadVaultFile': {
      if (DEMO_STATE.user.role !== 'admin') {
        throw new Error('Admin only: Only NSI Admin can upload Notes & Past Year Papers.');
      }
      const { tree, fileNode } = insertDemoVaultFile(payload);
      if (fileNode.folderKey === 'NOTES') {
        DEMO_STATE.notes.unshift({
          id: fileNode.id,
          title: fileNode.title,
          category: fileNode.category,
          subject: fileNode.subject,
          semester: fileNode.semester,
          drive_url: fileNode.drive_url,
          uploaded_by_email: fileNode.uploaded_by_email,
          uploaded_by_name: fileNode.uploaded_by_name,
          uploaded_at: fileNode.updated_at,
        });
      }
      return { ok: true, item: fileNode, file: fileNode, tree };
    }
    case 'getAdminUsers':
      return { ok: true, users: DEMO_STATE.users };
    case 'updateUserRoleStatus': {
      const u = DEMO_STATE.users.find((x) => x.email === payload.email);
      if (u) {
        if (payload.role) u.role = payload.role;
        if (payload.status) u.status = payload.status;
      }
      return { ok: true, updated: true };
    }
    case 'addProgram': {
      const p = { id: 'p-' + Date.now(), ...payload, media_folder_url: payload.media_folder_url || CONFIG.DRIVE_ROOT_URL };
      DEMO_STATE.programs.unshift(p);
      return { ok: true, program: p };
    }
    case 'addStudent': {
      const s = { id: 's-' + Date.now(), ...payload };
      DEMO_STATE.students.push(s);
      return { ok: true, student: s };
    }
    default:
      return { ok: true };
  }
}

export const api = {
  getPublicData: (token) => callBackend('getPublicData', {}, token),
  getStudents: (token) => callBackend('getStudents', {}, token),
  requestMemberAccess: (token) => callBackend('requestMemberAccess', {}, token),
  getVaultTree: (token) => callBackend('getDriveVaultTree', {}, token),
  uploadNote: (token, payload) => callBackend('uploadNote', payload, token),
  uploadVaultFile: (token, payload) => callBackend('uploadVaultFile', payload, token),
  getAdminUsers: (token) => callBackend('getAdminUsers', {}, token),
  updateUserRoleStatus: (token, payload) => callBackend('updateUserRoleStatus', payload, token),
  addProgram: (token, payload) => callBackend('addProgram', payload, token),
  addStudent: (token, payload) => callBackend('addStudent', payload, token),
  setDemoRole: (role, status) => {
    const safeRole = ALLOWED_DEMO_ROLES.includes(role) ? role : 'student';
    DEMO_STATE.user.role = safeRole;
    DEMO_STATE.user.status =
      status || (safeRole === 'student' ? 'student' : 'approved');
  },
};
