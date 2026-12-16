/**
 * NSI (نادي الأدب الإسلامي - Nadi Sastera Islam)
 * Google Apps Script Backend — Scoped strictly to Root Folder:
 * https://drive.google.com/drive/folders/1ISmP-asO0Od14r2rWIyOcvjbw26L59tL
 *
 * SETUP:
 * 1. Open https://script.google.com under the Google account that owns the folder above.
 * 2. Create a new project, paste this entire file into Code.gs.
 * 3. Update ADMIN_EMAILS below with your Gmail(s).
 * 4. Run `setupNSIWorkspace()` once from the editor to auto-create the subfolders & NSI_Database Sheet.
 * 5. Deploy -> New deployment -> Web app -> Execute as: "Me", Who has access: "Anyone".
 * 6. Copy the Web App URL into `js/config.js`.
 */

const ROOT_FOLDER_ID = '1ISmP-asO0Od14r2rWIyOcvjbw26L59tL';
const PAST_PAPERS_FOLDER_ID = '1yd_l4qRLdZAdLRad04Pj8zuGdFSfly7n';
const DB_SHEET_NAME = 'NSI_Database';
const MAX_DRIVE_BYTES = 50 * 1024 * 1024 * 1024; // 50 GB hard cap for NSI backend folder

// Add committee/admin Gmail addresses here (lowercase)
const ADMIN_EMAILS = [
  // 'your.admin.email@gmail.com'
];

const SUBFOLDERS = {
  PROGRAMS: '01_Programs_Media',
  EPANDUAN: '02_ePanduan',
  NOTES: '03_Notes',
  MAGAZINES: '04_Magazines',
  PAST_PAPERS: '05_Past_Year_Papers',
};

const ALLOWED_ROLES = ['student', 'member', 'lecturer', 'admin'];

const SHEET_TABS = {
  USERS: ['email', 'name', 'role', 'status', 'requested_at', 'approved_by'],
  STUDENTS: ['id', 'cohort_batch', 'name', 'matric_no', 'phone_no'],
  PROGRAMS: ['id', 'title_en', 'title_ar', 'desc_en', 'desc_ar', 'date', 'status', 'cover_url', 'media_folder_url', 'created_by'],
  EPANDUAN: ['id', 'batch', 'semester', 'subject_code', 'title_en', 'title_ar', 'description', 'drive_file_id', 'drive_url', 'updated_by'],
  NOTES: ['id', 'title', 'category', 'subject', 'semester', 'batch', 'subfolder', 'tags', 'summary_md', 'drive_file_id', 'drive_url', 'uploaded_by_email', 'uploaded_by_name', 'uploaded_at'],
  PAST_PAPERS: ['id', 'title', 'category', 'subject', 'semester', 'batch', 'subfolder', 'tags', 'summary_md', 'drive_file_id', 'drive_url', 'uploaded_by_email', 'uploaded_by_name', 'uploaded_at'],
  MAGAZINES: ['id', 'batch', 'year', 'title_en', 'title_ar', 'description', 'cover_url', 'drive_file_id', 'drive_url'],
};

/**
 * Run this function ONCE in Apps Script Editor to initialize folders & database inside ROOT_FOLDER_ID.
 */
function setupNSIWorkspace() {
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const props = PropertiesService.getScriptProperties();

  Object.keys(SUBFOLDERS).forEach((key) => {
    const folder = key === 'PAST_PAPERS'
      ? getPastPapersFolder_(root)
      : getOrCreateSubfolder_(root, SUBFOLDERS[key]);
    props.setProperty('FOLDER_' + key, folder.getId());
  });

  const dbFile = getOrCreateDatabase_(root);
  props.setProperty('DB_ID', dbFile.getId());

  const ss = SpreadsheetApp.openById(dbFile.getId());
  Object.keys(SHEET_TABS).forEach((tabName) => {
    let sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
      sheet.appendRow(SHEET_TABS[tabName]);
      sheet.setFrozenRows(1);
    }
  });

  // Remove default Sheet1 if empty
  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }

  Logger.log('NSI Workspace initialized! DB ID: ' + dbFile.getId());
}

function getOrCreateSubfolder_(parent, name) {
  const iter = parent.getFoldersByName(name);
  return iter.hasNext() ? iter.next() : parent.createFolder(name);
}

function getPastPapersFolder_(root) {
  if (PAST_PAPERS_FOLDER_ID) {
    try {
      return DriveApp.getFolderById(PAST_PAPERS_FOLDER_ID);
    } catch (e) {
      // Fallback to subfolder under ROOT_FOLDER_ID if inaccessible
    }
  }
  return getOrCreateSubfolder_(root, SUBFOLDERS.PAST_PAPERS);
}

function getOrCreateDatabase_(root) {
  const files = root.getFilesByName(DB_SHEET_NAME);
  if (files.hasNext()) return files.next();
  const ss = SpreadsheetApp.create(DB_SHEET_NAME);
  const file = DriveApp.getFileById(ss.getId());
  file.moveTo(root);
  return file;
}

function getDb_() {
  const props = PropertiesService.getScriptProperties();
  let dbId = props.getProperty('DB_ID');
  if (!dbId) {
    setupNSIWorkspace();
    dbId = props.getProperty('DB_ID');
  }
  return SpreadsheetApp.openById(dbId);
}

function doGet(e) {
  return handleRequest_(e, {});
}

function doPost(e) {
  let body = {};
  try {
    if (e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'Invalid JSON body' });
  }
  return handleRequest_(e, body);
}

function handleRequest_(e, body) {
  const action = (e.parameter && e.parameter.action) || body.action || 'ping';
  const idToken = (e.parameter && e.parameter.idToken) || body.idToken || '';

  if (action === 'ping') {
    return jsonResponse_({ ok: true, message: 'NSI Backend Online' });
  }

  // Public-safe vault metadata read (also works when signed in)
  if (action === 'getDriveVaultTree') {
    try {
      return jsonResponse_(getDriveVaultTree_());
    } catch (err) {
      return jsonResponse_({ ok: false, error: err.message });
    }
  }

  // Verify Google ID Token
  const user = verifyGoogleToken_(idToken);
  if (!user) {
    return jsonResponse_({ ok: false, error: 'Unauthorized: Valid Google sign-in required.' });
  }

  const userRecord = ensureUserRecord_(user.email, user.name);

  try {
    switch (action) {
      case 'getSession':
        return jsonResponse_({ ok: true, user: userRecord });

      case 'requestMemberAccess':
        return jsonResponse_({ ok: true, user: requestAccess_(userRecord) });

      case 'getPublicData':
        return jsonResponse_({
          ok: true,
          user: userRecord,
          programs: readTab_('Programs'),
          epanduan: readTab_('ePanduan'),
          notes: readTab_('Notes'),
          magazines: readTab_('Magazines'),
          cohortSummary: getCohortSummary_(),
          storage: getStorageStats_(),
        });

      case 'getStudents':
        if (!isApprovedMemberOrAdmin_(userRecord)) {
          return jsonResponse_({ ok: false, error: 'Forbidden: Member approval required.' });
        }
        return jsonResponse_({ ok: true, students: readTab_('Students') });

      case 'uploadNote':
        if (userRecord.role !== 'admin') {
          return jsonResponse_({ ok: false, error: 'Admin only: Only NSI Admin can upload Notes & Past Year Papers.' });
        }
        return jsonResponse_({ ok: true, note: uploadNote_(body, userRecord) });

      case 'uploadVaultFile':
        if (userRecord.role !== 'admin') {
          return jsonResponse_({ ok: false, error: 'Admin only: Only NSI Admin can upload Notes & Past Year Papers.' });
        }
        return jsonResponse_({ ok: true, item: uploadVaultFile_(body, userRecord) });

      case 'getAdminUsers':
        if (userRecord.role !== 'admin') return jsonResponse_({ ok: false, error: 'Admin only' });
        return jsonResponse_({ ok: true, users: readTab_('Users') });

      case 'updateUserRoleStatus':
        if (userRecord.role !== 'admin') return jsonResponse_({ ok: false, error: 'Admin only' });
        return jsonResponse_({ ok: true, updated: updateUserRoleStatus_(body, userRecord.email) });

      case 'addStudent':
        if (userRecord.role !== 'admin') return jsonResponse_({ ok: false, error: 'Admin only' });
        return jsonResponse_({ ok: true, student: appendRow_('Students', {
          id: Utilities.getUuid(),
          cohort_batch: body.cohort_batch || '',
          name: body.name || '',
          matric_no: body.matric_no || '',
          phone_no: body.phone_no || '',
        })});

      case 'addProgram':
        if (userRecord.role !== 'admin') return jsonResponse_({ ok: false, error: 'Admin only' });
        return jsonResponse_({ ok: true, program: appendRow_('Programs', {
          id: Utilities.getUuid(),
          title_en: body.title_en || '',
          title_ar: body.title_ar || '',
          desc_en: body.desc_en || '',
          desc_ar: body.desc_ar || '',
          date: body.date || '',
          status: body.status || 'active',
          cover_url: body.cover_url || '',
          media_folder_url: body.media_folder_url || '',
          created_by: userRecord.email,
        })});

      case 'addEpanduan':
        if (userRecord.role !== 'admin') return jsonResponse_({ ok: false, error: 'Admin only' });
        return jsonResponse_({ ok: true, item: uploadToSubfolderAndSave_('EPANDUAN', 'ePanduan', body, userRecord, {
          batch: body.batch || '',
          semester: body.semester || '',
          subject_code: body.subject_code || '',
          title_en: body.title_en || '',
          title_ar: body.title_ar || '',
          description: body.description || '',
          updated_by: userRecord.email,
        })});

      case 'addMagazine':
        if (userRecord.role !== 'admin') return jsonResponse_({ ok: false, error: 'Admin only' });
        return jsonResponse_({ ok: true, item: uploadToSubfolderAndSave_('MAGAZINES', 'Magazines', body, userRecord, {
          batch: body.batch || '',
          year: body.year || '',
          title_en: body.title_en || '',
          title_ar: body.title_ar || '',
          description: body.description || '',
          cover_url: body.cover_url || '',
        })});

      default:
        return jsonResponse_({ ok: false, error: 'Unknown action: ' + action });
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function verifyGoogleToken_(idToken) {
  if (!idToken) return null;
  try {
    const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken));
    if (res.getResponseCode() !== 200) return null;
    const payload = JSON.parse(res.getContentText());
    if (!payload.email || payload.email_verified !== 'true') return null;
    return {
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split('@')[0],
    };
  } catch (e) {
    return null;
  }
}

function ensureUserRecord_(email, name) {
  const ss = getDb_();
  const sheet = ss.getSheetByName('Users');
  const rows = sheet.getDataRange().getValues();
  const isHardcodedAdmin = ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(email);

  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][0] || '').toLowerCase() === email) {
      const role = isHardcodedAdmin ? 'admin' : rows[i][2];
      const status = isHardcodedAdmin ? 'approved' : rows[i][3];
      return { email, name: rows[i][1] || name, role, status };
    }
  }

  const newRole = isHardcodedAdmin ? 'admin' : 'student';
  const newStatus = isHardcodedAdmin ? 'approved' : 'student';
  sheet.appendRow([email, name, newRole, newStatus, new Date().toISOString(), isHardcodedAdmin ? 'system' : '']);
  return { email, name, role: newRole, status: newStatus };
}

function requestAccess_(userRecord) {
  if (userRecord.role === 'admin' || userRecord.status === 'approved') return userRecord;
  const ss = getDb_();
  const sheet = ss.getSheetByName('Users');
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][0] || '').toLowerCase() === userRecord.email) {
      sheet.getRange(i + 1, 4).setValue('pending');
      sheet.getRange(i + 1, 5).setValue(new Date().toISOString());
      userRecord.status = 'pending';
      return userRecord;
    }
  }
  return userRecord;
}

function updateUserRoleStatus_(body, adminEmail) {
  const targetEmail = (body.email || '').toLowerCase();
  const ss = getDb_();
  const sheet = getSheetCaseInsensitive_(ss, 'Users');
  if (!sheet) return false;
  const rows = sheet.getDataRange().getValues();
  const requestedRole = body.role ? String(body.role).toLowerCase() : '';
  if (requestedRole && ALLOWED_ROLES.indexOf(requestedRole) === -1) {
    throw new Error('Invalid role: ' + requestedRole);
  }
  for (let i = 1; i < rows.length; i++) {
    if ((rows[i][0] || '').toLowerCase() === targetEmail) {
      if (requestedRole) sheet.getRange(i + 1, 3).setValue(requestedRole);
      if (body.status) {
        sheet.getRange(i + 1, 4).setValue(body.status);
      } else if (requestedRole === 'lecturer' || requestedRole === 'admin' || requestedRole === 'member') {
        sheet.getRange(i + 1, 4).setValue('approved');
      }
      sheet.getRange(i + 1, 6).setValue(adminEmail);
      return true;
    }
  }
  return false;
}

function isApprovedMemberOrAdmin_(user) {
  return (
    user.role === 'admin' ||
    user.role === 'lecturer' ||
    (user.role === 'member' && user.status === 'approved') ||
    user.status === 'approved'
  );
}

function uploadNote_(body, user) {
  const targetFolder = body.targetFolder === 'PAST_PAPERS' ? 'PAST_PAPERS' : 'NOTES';
  const tabName = targetFolder === 'PAST_PAPERS' ? 'PAST_PAPERS' : 'Notes';
  return uploadToSubfolderAndSave_(targetFolder, tabName, body, user, {
    title: body.title || 'Untitled Note',
    category: body.category || (targetFolder === 'PAST_PAPERS' ? 'past_paper' : 'student'),
    subject: body.subject || 'General',
    semester: body.semester || '-',
    batch: body.batch || '',
    subfolder: body.subfolderName || '',
    tags: Array.isArray(body.tags) ? body.tags.join(',') : (body.tags || ''),
    summary_md: body.summary_md || '',
    uploaded_by_email: user.email,
    uploaded_by_name: user.name,
    uploaded_at: new Date().toISOString(),
  });
}

function uploadVaultFile_(body, user) {
  const targetFolder =
    body.targetFolder === 'PAST_PAPERS' || body.category === 'past_paper'
      ? 'PAST_PAPERS'
      : 'NOTES';
  const tabName = targetFolder === 'PAST_PAPERS' ? 'PAST_PAPERS' : 'Notes';
  return uploadToSubfolderAndSave_(targetFolder, tabName, body, user, {
    title: body.title || body.fileName || 'Untitled Vault File',
    category: body.category || (targetFolder === 'PAST_PAPERS' ? 'past_paper' : 'lecture'),
    subject: body.subject || 'General',
    semester: body.semester || '-',
    batch: body.batch || '',
    subfolder: body.subfolderName || '',
    tags: Array.isArray(body.tags) ? body.tags.join(',') : (body.tags || ''),
    summary_md: body.summary_md || '',
    uploaded_by_email: user.email,
    uploaded_by_name: user.name,
    uploaded_at: new Date().toISOString(),
  });
}

function resolveTargetFolder_(folderKey, subfolderName) {
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const props = PropertiesService.getScriptProperties();
  let folderId = props.getProperty('FOLDER_' + folderKey);
  let baseFolder;

  if (folderKey === 'PAST_PAPERS') {
    baseFolder = getPastPapersFolder_(root);
    props.setProperty('FOLDER_PAST_PAPERS', baseFolder.getId());
  } else {
    if (folderId) {
      try {
        baseFolder = DriveApp.getFolderById(folderId);
      } catch (e) {
        baseFolder = null;
      }
    }
    if (!baseFolder) {
      const folderName = SUBFOLDERS[folderKey];
      baseFolder = folderName ? getOrCreateSubfolder_(root, folderName) : root;
      if (folderName) {
        props.setProperty('FOLDER_' + folderKey, baseFolder.getId());
      }
    }
  }

  let target = baseFolder;
  if (subfolderName && String(subfolderName).trim()) {
    const parts = String(subfolderName)
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    parts.forEach((segment) => {
      target = getOrCreateSubfolder_(target, segment);
    });
  }
  return target;
}

function uploadToSubfolderAndSave_(folderKey, tabName, body, user, fields) {
  const resolvedKey =
    body.targetFolder && SUBFOLDERS[body.targetFolder] ? body.targetFolder : folderKey;
  let fileId = '';
  let fileUrl = body.external_url || '';

  if (body.fileBase64 && body.fileName) {
    const decoded = Utilities.base64Decode(body.fileBase64);
    const usedBytes = getFolderUsageBytes_(DriveApp.getFolderById(ROOT_FOLDER_ID));
    if (usedBytes + decoded.length > MAX_DRIVE_BYTES) {
      throw new Error('Storage limit reached: NSI Drive usage cannot exceed 50 GB.');
    }

    const folder = resolveTargetFolder_(resolvedKey, body.subfolderName || '');
    const blob = Utilities.newBlob(decoded, body.mimeType || 'application/pdf', body.fileName);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileId = file.getId();
    fileUrl = file.getUrl();
  }

  fields.id = Utilities.getUuid();
  fields.drive_file_id = fileId;
  fields.drive_url = fileUrl;
  return appendRow_(tabName, fields);
}

function getDriveVaultTree_() {
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const driveRootUrl = 'https://drive.google.com/drive/folders/' + ROOT_FOLDER_ID + '?usp=sharing';

  // Index sheet metadata by drive_file_id so Drive files inherit subject/batch/tags
  const metaByFileId = {};
  ['Notes', 'PAST_PAPERS'].forEach((tab) => {
    readTab_(tab).forEach((row) => {
      if (row.drive_file_id) {
        metaByFileId[row.drive_file_id] = row;
      }
    });
  });

  const notesFolder = getOrCreateSubfolder_(root, SUBFOLDERS.NOTES);
  const papersFolder = getPastPapersFolder_(root);

  const tree = {
    id: ROOT_FOLDER_ID,
    name: 'NSI Drive Vault',
    type: 'folder',
    drive_url: driveRootUrl,
    children: [
      scanDriveFolderRecursive_(notesFolder, 'NOTES', 'note', 1, 4, metaByFileId),
      scanDriveFolderRecursive_(papersFolder, 'PAST_PAPERS', 'past_paper', 1, 4, metaByFileId),
    ],
  };

  return {
    ok: true,
    tree: tree,
    driveRootUrl: driveRootUrl,
  };
}

function scanDriveFolderRecursive_(folder, folderKey, defaultKind, depth, maxDepth, metaByFileId) {
  const children = [];

  if (depth < maxDepth) {
    const subIter = folder.getFolders();
    const subfolders = [];
    while (subIter.hasNext()) {
      subfolders.push(subIter.next());
    }
    subfolders.sort((a, b) => a.getName().localeCompare(b.getName()));
    subfolders.forEach((sub) => {
      children.push(
        scanDriveFolderRecursive_(sub, folderKey, defaultKind, depth + 1, maxDepth, metaByFileId)
      );
    });
  }

  const fileIter = folder.getFiles();
  const files = [];
  while (fileIter.hasNext()) {
    const f = fileIter.next();
    const fid = f.getId();
    const meta = metaByFileId[fid] || {};
    const rawTags = meta.tags ? String(meta.tags).split(',').map((t) => t.trim()).filter(Boolean) : [];
    files.push({
      id: fid,
      drive_file_id: fid,
      name: f.getName(),
      title: meta.title || f.getName().replace(/\.[^/.]+$/, ''),
      type: 'file',
      kind: defaultKind,
      folderKey: folderKey,
      category: meta.category || defaultKind,
      subject: meta.subject || folder.getName(),
      semester: meta.semester || '-',
      batch: meta.batch || '',
      tags: rawTags,
      summary_md: meta.summary_md || '',
      mimeType: f.getMimeType(),
      sizeBytes: f.getSize(),
      updated_at: f.getLastUpdated().toISOString().slice(0, 10),
      drive_url: f.getUrl(),
      uploaded_by_name: meta.uploaded_by_name || '',
    });
  }
  files.sort((a, b) => a.name.localeCompare(b.name));

  return {
    id: folder.getId(),
    name: folder.getName(),
    type: 'folder',
    folderKey: folderKey,
    drive_url: folder.getUrl(),
    children: children.concat(files),
  };
}

function getStorageStats_() {
  const usedBytes = getFolderUsageBytes_(DriveApp.getFolderById(ROOT_FOLDER_ID));
  return {
    usedBytes: usedBytes,
    maxBytes: MAX_DRIVE_BYTES,
  };
}

function getFolderUsageBytes_(folder) {
  let total = 0;
  const files = folder.getFiles();
  while (files.hasNext()) {
    total += files.next().getSize();
  }
  const subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    total += getFolderUsageBytes_(subfolders.next());
  }
  return total;
}

function getCohortSummary_() {
  const students = readTab_('Students');
  const counts = {};
  students.forEach((s) => {
    const batch = s.cohort_batch || 'Unknown';
    counts[batch] = (counts[batch] || 0) + 1;
  });
  return Object.keys(counts).map((batch) => ({ batch, count: counts[batch] }));
}

function getSheetCaseInsensitive_(ss, tabName) {
  let sheet = ss.getSheetByName(tabName);
  if (sheet) return sheet;
  const target = String(tabName).toUpperCase();
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().toUpperCase() === target) {
      return sheets[i];
    }
  }
  return null;
}

function readTab_(tabName) {
  const ss = getDb_();
  const sheet = getSheetCaseInsensitive_(ss, tabName);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0];
  return values.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx];
    });
    return obj;
  });
}

function appendRow_(tabName, dataObj) {
  const ss = getDb_();
  const key = String(tabName).toUpperCase();
  const headers = SHEET_TABS[key] || SHEET_TABS[tabName] || Object.keys(dataObj);
  let sheet = getSheetCaseInsensitive_(ss, tabName);
  if (!sheet) {
    sheet = ss.insertSheet(key);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  const row = headers.map((h) => (dataObj[h] !== undefined ? dataObj[h] : ''));
  sheet.appendRow(row);
  return dataObj;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
