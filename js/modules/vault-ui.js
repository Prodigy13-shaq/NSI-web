import { CONFIG } from '../config.js';
import { api } from '../api.js';

let cachedTree = null;
let cachedDriveUrl = CONFIG.DRIVE_ROOT_URL;
let selectedFileId = null;
let viewMode = 'graph'; // 'graph' | 'reader'
let searchQuery = '';
const expandedFolders = new Set();
let hasSeededExpanded = false;
let renderSeq = 0;
let cleanupGraph = null;
let activeResizeHook = null;
let lastCtx = null;

// Persistent Rho Network UI state across re-renders
let rhoFilter = 'all'; // 'all' | 'past_paper' | 'note'
let rhoAutoRotate = true;
let rhoDirectOpen = true;
let focusedFolderId = null;
const cameraState = {
  yaw: 0.35,
  pitch: 0.56,
  zoom: 1.0,
};

function defaultEsc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getDirectFileUrl(file) {
  if (!file) return '';
  if (file.drive_file_id) {
    return 'https://drive.google.com/file/d/' + encodeURIComponent(file.drive_file_id) + '/view';
  }
  if (typeof file.drive_url === 'string' && file.drive_url.includes('/file/d/')) {
    return file.drive_url;
  }
  return '';
}

function getEmbedPreviewUrl(file) {
  if (!file) return '';
  if (file.drive_file_id) {
    return `https://drive.google.com/file/d/${encodeURIComponent(file.drive_file_id)}/preview`;
  }
  if (typeof file.drive_url === 'string') {
    const m = file.drive_url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m && m[1]) {
      return `https://drive.google.com/file/d/${encodeURIComponent(m[1])}/preview`;
    }
  }
  return '';
}

function formatFileSize(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(0)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function destroyGraph() {
  activeResizeHook = null;
  if (typeof cleanupGraph === 'function') {
    try {
      cleanupGraph();
    } catch (_) {
      // ignore cleanup error
    }
    cleanupGraph = null;
  }
}

export function refreshVaultLayout() {
  if (typeof activeResizeHook === 'function') {
    activeResizeHook();
    requestAnimationFrame(() => {
      if (typeof activeResizeHook === 'function') {
        activeResizeHook();
      }
    });
    return;
  }
  if (lastCtx && cachedTree && viewMode === 'graph') {
    const canvas = document.getElementById('vault-graph-canvas');
    if (canvas && (canvas.width === 0 || canvas.height === 0)) {
      renderVault(lastCtx);
    }
  }
}

function normalizeTree(raw) {
  if (!raw) {
    return { id: 'vault-root', name: 'NSI Drive Vault', type: 'folder', children: [] };
  }
  if (Array.isArray(raw)) {
    return { id: 'vault-root', name: 'NSI Drive Vault', type: 'folder', children: raw };
  }
  return {
    ...raw,
    id: raw.id || 'vault-root',
    name: raw.name || 'NSI Drive Vault',
    type: 'folder',
    children: Array.isArray(raw.children) ? raw.children : [],
  };
}

function isFolderNode(node) {
  return node && (node.type === 'folder' || Array.isArray(node.children));
}

function normalizeKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

function extractSubjectCode(file) {
  if (!file) return '';
  if (file.subjectCode) return String(file.subjectCode).toUpperCase().trim();
  const text = `${file.subject || ''} ${file.title || ''} ${file.name || ''}`;
  const m = text.match(/\b([A-Z]{2,4}\d{4})\b/i);
  return m ? m[1].toUpperCase() : '';
}

function extractWikiTargets(file) {
  const targets = [];
  const rawLinks = [
    ...(Array.isArray(file.links) ? file.links : []),
    ...(Array.isArray(file.wikiLinks) ? file.wikiLinks : []),
    ...(Array.isArray(file.related) ? file.related : []),
  ];
  rawLinks.forEach((l) => {
    if (l) targets.push(String(l));
  });
  const md = String(file.summary_md || file.summary || file.description || '');
  const re = /\[\[([^\]]+)\]\]/g;
  let m;
  while ((m = re.exec(md)) !== null) {
    if (m[1]) targets.push(m[1].trim());
  }
  return [...new Set(targets)];
}

function buildVaultIndex(root) {
  const files = [];
  const folders = [];
  const byId = new Map();
  const byKey = new Map();
  const pathById = new Map();
  const parentFolderByFileId = new Map();

  function walk(node, ancestors, parentFolder) {
    const children = Array.isArray(node.children) ? node.children : [];
    children.forEach((child) => {
      const label = child.title || child.name || 'Untitled';
      const path = [...ancestors, child.name || label];
      if (isFolderNode(child)) {
        folders.push(child);
        byId.set(child.id, child);
        pathById.set(child.id, path);
        if (!hasSeededExpanded && ancestors.length <= 1) {
          expandedFolders.add(child.id);
        }
        walk(child, path, child);
      } else {
        const inferredKind =
          child.kind ||
          (child.folderKey === 'PAST_PAPERS' ||
          child.category === 'past_paper' ||
          ancestors.some((a) => /past/i.test(a))
            ? 'past_paper'
            : 'note');
        const normalizedFile = {
          ...child,
          kind: inferredKind,
          title: child.title || child.name || 'Untitled',
          tags: Array.isArray(child.tags) ? child.tags : [],
        };
        files.push(normalizedFile);
        byId.set(normalizedFile.id, normalizedFile);
        pathById.set(normalizedFile.id, path);
        if (parentFolder) {
          parentFolderByFileId.set(normalizedFile.id, parentFolder);
        }
        const k1 = normalizeKey(normalizedFile.title);
        const k2 = normalizeKey(normalizedFile.name);
        if (k1) byKey.set(k1, normalizedFile);
        if (k2) byKey.set(k2, normalizedFile);
      }
    });
  }

  walk(root, [], root);
  hasSeededExpanded = true;

  return { files, folders, byId, byKey, pathById, parentFolderByFileId };
}

function resolveLinkedFile(target, index, selfId) {
  if (!target) return null;
  if (index.byId.has(target)) {
    const found = index.byId.get(target);
    return found.id === selfId ? null : found;
  }
  const key = normalizeKey(target);
  if (!key) return null;
  if (index.byKey.has(key)) {
    const found = index.byKey.get(key);
    return found.id === selfId ? null : found;
  }
  return (
    index.files.find(
      (f) =>
        f.id !== selfId &&
        (normalizeKey(f.title).includes(key) || key.includes(normalizeKey(f.title)))
    ) || null
  );
}

function computeFileRelations(file, index) {
  if (!file) return { linked: [], backlinks: [], related: [] };
  const linkedMap = new Map();
  extractWikiTargets(file).forEach((t) => {
    const match = resolveLinkedFile(t, index, file.id);
    if (match) linkedMap.set(match.id, match);
  });

  const backlinksMap = new Map();
  index.files.forEach((other) => {
    if (other.id === file.id) return;
    const targets = extractWikiTargets(other);
    const pointsHere = targets.some((t) => {
      const m = resolveLinkedFile(t, index, other.id);
      return m && m.id === file.id;
    });
    if (pointsHere && !linkedMap.has(other.id)) {
      backlinksMap.set(other.id, other);
    }
  });

  const relatedMap = new Map();
  const fileSubject = normalizeKey(file.subject);
  const fileCode = extractSubjectCode(file);
  const fileTags = new Set((file.tags || []).map((t) => String(t).toLowerCase()));
  index.files.forEach((other) => {
    if (other.id === file.id || linkedMap.has(other.id) || backlinksMap.has(other.id)) return;
    const sameSubject =
      (fileSubject && fileSubject !== 'general' && normalizeKey(other.subject) === fileSubject) ||
      (fileCode && extractSubjectCode(other) === fileCode);
    const sharedTag = (other.tags || []).some((t) => fileTags.has(String(t).toLowerCase()));
    if (sameSubject || sharedTag) {
      relatedMap.set(other.id, other);
    }
  });

  return {
    linked: Array.from(linkedMap.values()),
    backlinks: Array.from(backlinksMap.values()),
    related: Array.from(relatedMap.values()).slice(0, 8),
  };
}

function fileMatchesSearch(file, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return true;
  if (q.startsWith('#')) {
    const tagQ = q.slice(1);
    return (file.tags || []).some((t) => String(t).toLowerCase().includes(tagQ));
  }
  const haystack = [
    file.title,
    file.title_ar,
    file.name,
    file.subject,
    file.subjectCode,
    file.batch,
    file.semester,
    file.kind === 'past_paper' ? 'past year paper' : 'note',
    ...(file.tags || []),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

function countMatchingFiles(node, query) {
  if (!isFolderNode(node)) {
    return fileMatchesSearch(node, query) ? 1 : 0;
  }
  return (node.children || []).reduce((acc, child) => acc + countMatchingFiles(child, query), 0);
}

function renderTreeNodes(nodes, query, ctx, depth = 0) {
  const esc = ctx.esc || defaultEsc;
  const isAr = ctx.state.lang === 'ar';
  const hasQuery = Boolean(String(query || '').trim());

  return nodes
    .map((node) => {
      if (isFolderNode(node)) {
        const matchCount = countMatchingFiles(node, query);
        if (hasQuery && matchCount === 0) return '';
        const isOpen = hasQuery || expandedFolders.has(node.id);
        const isPast = node.folderKey === 'PAST_PAPERS' || /past/i.test(node.name);
        const folderLabel = isAr && node.name_ar ? node.name_ar : node.name;
        return `
          <div class="vault-tree-folder" style="--depth:${depth};">
            <button
              type="button"
              class="vault-folder-row ${isOpen ? 'open' : ''} ${focusedFolderId === node.id ? 'active' : ''}"
              data-vault-folder-id="${esc(node.id)}"
            >
              <span class="vault-chevron">${isOpen ? '▾' : '▸'}</span>
              <span class="vault-folder-icon">${isPast ? '🗂️' : '📁'}</span>
              <span class="vault-folder-name">${esc(folderLabel)}</span>
              <span class="vault-count-pill">${matchCount}</span>
            </button>
            ${
              isOpen
                ? `<div class="vault-folder-children">${renderTreeNodes(
                    node.children || [],
                    query,
                    ctx,
                    depth + 1
                  )}</div>`
                : ''
            }
          </div>
        `;
      }

      if (!fileMatchesSearch(node, query)) return '';
      const isSelected = node.id === selectedFileId;
      const isPastPaper =
        node.kind === 'past_paper' || node.folderKey === 'PAST_PAPERS' || node.category === 'past_paper';
      const fileLabel = (isAr && node.title_ar ? node.title_ar : node.title) || node.name;
      return `
        <button
          type="button"
          class="vault-file-row ${isSelected ? 'active' : ''}"
          style="--depth:${depth};"
          data-vault-file-id="${esc(node.id)}"
        >
          <span class="vault-file-icon">${isPastPaper ? '📝' : '📄'}</span>
          <span class="vault-file-label">${esc(fileLabel)}</span>
          ${node.batch ? `<span class="vault-file-batch">${esc(node.batch)}</span>` : ''}
        </button>
      `;
    })
    .join('');
}

function renderSafeMarkdown(md, esc, index, selfId) {
  const raw = String(md || '').trim();
  if (!raw) return '';

  const formatInline = (line) => {
    let safe = esc(line);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/`([^`]+)`/g, '<code class="vault-inline-code">$1</code>');
    safe = safe.replace(/\[\[([^\]]+)\]\]/g, (_, target) => {
      const targetMatch = resolveLinkedFile(target, index, selfId);
      if (targetMatch) {
        return `<button type="button" class="vault-wikilink" data-vault-jump-id="${esc(targetMatch.id)}">[[${esc(target)}]]</button>`;
      }
      return `<span class="vault-wikilink-unresolved">[[${esc(target)}]]</span>`;
    });
    safe = safe.replace(/(^|\s)(#[a-zA-Z0-9_\u0600-\u06ff-]+)/g, (_, lead, tag) => {
      return `${lead}<button type="button" class="vault-inline-tag" data-vault-tag="${esc(tag.slice(1))}">${esc(tag)}</button>`;
    });
    return safe;
  };

  const lines = raw.split(/\r?\n/);
  const html = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      return;
    }
    if (trimmed.startsWith('### ')) {
      closeList();
      html.push(`<h4>${formatInline(trimmed.slice(4))}</h4>`);
    } else if (trimmed.startsWith('## ')) {
      closeList();
      html.push(`<h3>${formatInline(trimmed.slice(3))}</h3>`);
    } else if (trimmed.startsWith('# ')) {
      closeList();
      html.push(`<h2>${formatInline(trimmed.slice(2))}</h2>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${formatInline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      closeList();
      html.push(`<p>${formatInline(trimmed)}</p>`);
    }
  });
  closeList();
  return html.join('');
}

function renderReaderPane(file, index, ctx) {
  const esc = ctx.esc || defaultEsc;
  const isAr = ctx.state.lang === 'ar';

  if (!file) {
    return `
      <div class="vault-empty-state">
        <div class="vault-empty-icon">📚</div>
        <h3>${esc(isAr ? 'اختر مذكرة أو ورقة امتحان سابقة' : 'Select a Note or Past Year Paper')}</h3>
        <p>${esc(
          isAr
            ? 'تصفح المجلدات في الشريط الجانبي أو انتقل إلى شبكة رو التفاعلية.'
            : 'Browse folders in the left explorer or switch to Rho Network to explore the orbital star-system.'
        )}</p>
      </div>
    `;
  }

  const isPastPaper = file.kind === 'past_paper';
  const relations = computeFileRelations(file, index);
  const allRelated = [
    ...relations.linked.map((f) => ({ file: f, kind: isAr ? 'رابط مباشر' : 'Linked' })),
    ...relations.backlinks.map((f) => ({ file: f, kind: isAr ? 'إشارة مرجعية' : 'Backlink' })),
    ...relations.related.map((f) => ({ file: f, kind: isAr ? 'موضوع مشترك' : 'Related' })),
  ];

  const mdContent = renderSafeMarkdown(
    file.summary_md || file.summary || file.description || '',
    esc,
    index,
    file.id
  );

  const directUrl = getDirectFileUrl(file);
  const previewUrl = directUrl ? getEmbedPreviewUrl(file) : '';
  const sizeLabel = formatFileSize(file.sizeBytes || file.file_size || file.size);
  const displayTitle = (isAr && file.title_ar ? file.title_ar : file.title) || file.name;

  return `
    <div class="vault-reader">
      <div class="vault-reader-header">
        <div class="vault-reader-badges">
          <span class="badge ${isPastPaper ? 'badge-active' : 'badge-gold'}">
            ${esc(isPastPaper ? (isAr ? 'امتحان سابق' : 'Past Year Paper') : isAr ? 'مذكرة' : 'Note')}
          </span>
          ${file.batch ? `<span class="badge badge-gold">${esc(file.batch)}</span>` : ''}
          ${file.subject ? `<span class="vault-meta-chip">${esc(file.subject)}</span>` : ''}
          ${file.semester && file.semester !== '-' ? `<span class="vault-meta-chip">${esc(file.semester)}</span>` : ''}
          ${sizeLabel ? `<span class="vault-meta-chip vault-mono">${esc(sizeLabel)}</span>` : ''}
          ${file.updated_at ? `<span class="vault-meta-chip vault-mono">${esc(file.updated_at)}</span>` : ''}
        </div>
        <h3 class="vault-reader-title">${esc(displayTitle)}</h3>
        ${
          file.uploaded_by_name
            ? `<p class="vault-reader-author">${esc(isAr ? 'رُفع بواسطة' : 'Contributed by')}: ${esc(file.uploaded_by_name)}</p>`
            : ''
        }
        ${
          file.tags && file.tags.length
            ? `<div class="vault-tags-row">
                ${file.tags
                  .map(
                    (tag) =>
                      `<button type="button" class="vault-tag-chip" data-vault-tag="${esc(tag)}">#${esc(tag)}</button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>

      ${mdContent ? `<div class="vault-markdown-body">${mdContent}</div>` : ''}

      ${
        allRelated.length
          ? `
        <div class="vault-backlinks-section">
          <div class="vault-section-label">${esc(
            isAr ? 'الروابط الخلفية والمذكرات المرتبطة' : 'OBSIDIAN BACKLINKS & RELATED NOTES'
          )}</div>
          <div class="vault-backlinks-chips">
            ${allRelated
              .map(
                ({ file: rel, kind }) => `
              <button type="button" class="vault-backlink-chip" data-vault-jump-id="${esc(rel.id)}">
                <span>${rel.kind === 'past_paper' ? '📝' : '📄'}</span>
                <span>${esc(rel.title || rel.name)}</span>
                <span class="vault-backlink-kind">${esc(kind)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }

      ${
        directUrl
          ? `
        <div class="vault-preview-panel">
          <div class="vault-preview-bar">
            <span class="vault-section-label">${esc(
              isAr ? 'معاينة الملف من Google Drive' : 'GOOGLE DRIVE FILE PREVIEW'
            )}</span>
            <a href="${esc(directUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
              ${esc(isAr ? 'فتح الملف مباشرة ↗' : 'Open File Directly ↗')}
            </a>
          </div>
          ${
            previewUrl
              ? `<iframe class="vault-drive-iframe" src="${esc(previewUrl)}" title="${esc(
                  displayTitle
                )}" loading="lazy" allow="autoplay"></iframe>`
              : ''
          }
        </div>
      `
          : ''
      }
    </div>
  `;
}

function collectOrbitalFolders(root, index) {
  const orbits = [];

  function walk(node, ancestors) {
    const children = Array.isArray(node.children) ? node.children : [];
    const directFiles = children
      .filter((c) => !isFolderNode(c))
      .map((c) => index.byId.get(c.id) || c);
    const subfolders = children.filter((c) => isFolderNode(c));

    if (directFiles.length > 0 && node.id !== root.id) {
      const isPast =
        node.folderKey === 'PAST_PAPERS' ||
        ancestors.some((a) => /past/i.test(a.name || '')) ||
        directFiles.every((f) => f.kind === 'past_paper');
      orbits.push({
        folder: node,
        files: directFiles,
        kind: isPast ? 'past_paper' : 'note',
        ancestors,
      });
    } else if (directFiles.length > 0 && node.id === root.id) {
      orbits.push({
        folder: { id: 'orbit-root-files', name: 'General', name_ar: 'عام' },
        files: directFiles,
        kind: 'note',
        ancestors: [],
      });
    }

    subfolders.forEach((sub) => walk(sub, [...ancestors, node]));
  }

  walk(root, []);

  // Sort inner-to-outer: notes orbits first, then past-paper subject orbits ordered by file count ascending
  // so high-count orbits (e.g. SKS1362 with 9 PDFs) sit on spacious outer rings with zero overlap.
  orbits.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'note' ? -1 : 1;
    if (a.files.length !== b.files.length) return a.files.length - b.files.length;
    return String(a.folder.name || '').localeCompare(String(b.folder.name || ''));
  });

  return orbits;
}

function buildRhoModel(root, index) {
  const orbits = collectOrbitalFolders(root, index);
  const rings = [];
  const fileNodeMap = new Map();
  const folderNodeMap = new Map();

  const totalRings = Math.max(1, orbits.length);
  const minR = 66;
  const maxR = Math.max(250, minR + (totalRings - 1) * 19);

  orbits.forEach((orbit, idx) => {
    const baseR =
      totalRings === 1 ? 135 : minR + (idx / (totalRings - 1)) * (maxR - minR);
    // Guarantee minimum arc spacing for crowded rings (like SKS1362 with 9 PDFs)
    const minNeededR = ((orbit.files.length + 1) * 24) / (Math.PI * 2);
    const radius = Math.max(baseR, minNeededR);

    // Subtle alternating 3D ring tilt for rich parallax while staying concentric
    const tiltX = ((idx % 5) - 2) * 0.085;
    const tiltZ = (((idx + 2) % 4) - 1.5) * 0.075;
    const phase = idx * 1.15;
    const speed = (0.00032 / Math.sqrt(radius / 80)) * (idx % 2 === 0 ? 1 : -0.82);

    const ring = {
      id: orbit.folder.id,
      folder: orbit.folder,
      kind: orbit.kind,
      radius,
      tiltX,
      tiltZ,
      phase,
      speed,
      hubNode: null,
      fileNodes: [],
    };

    const slotCount = orbit.files.length + 1;
    const hubAngle = phase;
    const hubNode = {
      id: orbit.folder.id,
      nodeType: 'folder',
      folderKind: orbit.kind,
      folder: orbit.folder,
      ring,
      baseAngle: hubAngle,
      baseRadius: 7.5,
      label: orbit.folder.name,
      labelAr: orbit.folder.name_ar || orbit.folder.name,
    };
    ring.hubNode = hubNode;
    folderNodeMap.set(hubNode.id, hubNode);

    orbit.files.forEach((file, fIdx) => {
      const slotAngle = phase + ((fIdx + 1) / slotCount) * Math.PI * 2;
      const fNode = {
        id: file.id,
        nodeType: file.kind === 'past_paper' ? 'past_paper' : 'note',
        file,
        folder: orbit.folder,
        ring,
        baseAngle: slotAngle,
        baseRadius: file.kind === 'past_paper' ? 6.2 : 6.6,
        label: file.title || file.name,
      };
      ring.fileNodes.push(fNode);
      fileNodeMap.set(file.id, fNode);
    });

    rings.push(ring);
  });

  // Compute inter-orbit knowledge edges (wikiLinks, links, shared subject codes)
  const edges = [];
  const edgeKeys = new Set();
  index.files.forEach((file) => {
    if (!fileNodeMap.has(file.id)) return;
    const rels = computeFileRelations(file, index);
    [...rels.linked, ...rels.related].forEach((other) => {
      if (!fileNodeMap.has(other.id)) return;
      const pair = [file.id, other.id].sort().join('::');
      if (!edgeKeys.has(pair)) {
        edgeKeys.add(pair);
        const sameOrbit =
          fileNodeMap.get(file.id).ring.id === fileNodeMap.get(other.id).ring.id;
        edges.push({
          source: file.id,
          target: other.id,
          sameOrbit,
        });
      }
    });
  });

  return { rings, fileNodeMap, folderNodeMap, edges, maxRadius: maxR };
}

function ringPoint3D(ring, angle) {
  const lx = Math.cos(angle) * ring.radius;
  const lz = Math.sin(angle) * ring.radius;
  // Apply ring tiltZ around Z then tiltX around X
  const cosZ = Math.cos(ring.tiltZ);
  const sinZ = Math.sin(ring.tiltZ);
  const x1 = lx * cosZ;
  const y1 = lx * sinZ;
  const z1 = lz;

  const cosX = Math.cos(ring.tiltX);
  const sinX = Math.sin(ring.tiltX);
  const x2 = x1;
  const y2 = y1 * cosX - z1 * sinX;
  const z2 = y1 * sinX + z1 * cosX;

  return { x: x2, y: y2, z: z2 };
}

function projectPoint(pt, cw, ch, worldScale) {
  const cosYaw = Math.cos(cameraState.yaw);
  const sinYaw = Math.sin(cameraState.yaw);
  const x1 = pt.x * cosYaw - pt.z * sinYaw;
  const z1 = pt.x * sinYaw + pt.z * cosYaw;

  const cosPitch = Math.cos(cameraState.pitch);
  const sinPitch = Math.sin(cameraState.pitch);
  const y2 = pt.y * cosPitch - z1 * sinPitch;
  const z2 = pt.y * sinPitch + z1 * cosPitch;

  const fov = 920;
  const zClamped = Math.max(-fov + 140, z2 * worldScale);
  const persp = fov / (fov + zClamped);
  const s = worldScale * cameraState.zoom * persp;

  return {
    sx: cw / 2 + x1 * s,
    sy: ch / 2 + y2 * s,
    z: z2,
    persp,
    scale: s,
  };
}

function mountRhoCanvas(canvas, root, index, ctx, callbacks) {
  destroyGraph();
  if (!canvas) return;

  const esc = ctx.esc || defaultEsc;
  const model = buildRhoModel(root, index);
  const stageEl = canvas.closest('.rho-canvas-stage') || canvas.parentElement;
  const wrapEl = canvas.closest('.vault-graph-wrap') || stageEl;
  const tooltipEl = document.getElementById('rho-tooltip');

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let viewW = 720;
  let viewH = 540;

  // Deterministic subtle cosmic starfield
  const stars = Array.from({ length: 75 }, (_, i) => ({
    u: ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1,
    v: ((Math.sin(i * 78.233) * 23421.631) % 1 + 1) % 1,
    r: 0.6 + (i % 3) * 0.45,
    a: 0.14 + (i % 5) * 0.055,
  }));

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const stageRect = stageEl?.getBoundingClientRect();
    const rawW = rect.width || stageRect?.width || 0;
    const rawH = rect.height || stageRect?.height || 0;
    const w = rawW > 20 ? Math.floor(rawW) : 720;
    const h = rawH > 20 ? Math.floor(rawH) : 540;
    viewW = w;
    viewH = h;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
  };
  resize();

  let animId = null;
  let orbitTime = 0;
  let lastFrameTs = performance.now();
  let hoveredItem = null; // { kind: 'file'|'folder'|'core', node, sx, sy, r }
  let renderedHitTargets = [];
  let isPointerDown = false;
  let dragMoved = false;
  let downPos = { x: 0, y: 0 };
  let lastPos = { x: 0, y: 0 };

  const nodePassesFilter = (fNode) => {
    if (rhoFilter !== 'all' && fNode.nodeType !== rhoFilter) return false;
    if (searchQuery && !fileMatchesSearch(fNode.file, searchQuery)) return false;
    return true;
  };

  const updateTooltip = (hit) => {
    if (!tooltipEl) return;
    if (!hit || hit.kind === 'core') {
      tooltipEl.classList.add('hidden');
      tooltipEl.innerHTML = '';
      return;
    }

    const isAr = ctx.state.lang === 'ar';
    if (hit.kind === 'folder') {
      const f = hit.node.folder;
      const folderName = isAr && f.name_ar ? f.name_ar : f.name;
      const visibleCount = hit.node.ring.fileNodes.filter(nodePassesFilter).length;
      tooltipEl.innerHTML = `
        <div class="rho-tip-title">🗂️ ${esc(folderName)}</div>
        <div class="rho-tip-meta">${esc(
          isAr ? `${visibleCount} ملفات في المدار` : `${visibleCount} file(s) in orbit`
        )}</div>
        <div class="rho-tip-hint">${esc(
          isAr ? 'انقر للتركيز وتوسيع المجلد' : 'Click hub → Focus orbit & expand folder'
        )}</div>
      `;
    } else if (hit.kind === 'file') {
      const file = hit.node.file;
      const title = (isAr && file.title_ar ? file.title_ar : file.title) || file.name;
      const folderName =
        isAr && hit.node.folder.name_ar ? hit.node.folder.name_ar : hit.node.folder.name;
      const sizeStr = formatFileSize(file.sizeBytes || file.file_size || file.size);
      const directUrl = getDirectFileUrl(file);
      let actionText;
      if (directUrl && rhoDirectOpen) {
        actionText = isAr ? 'انقر على الدائرة ← فتح ملف PDF ↗' : 'Click circle → Open PDF file ↗';
      } else {
        actionText = isAr ? 'انقر على الدائرة ← قراءة المذكرة' : 'Click circle → Read note';
      }
      tooltipEl.innerHTML = `
        <div class="rho-tip-title">${esc(title)}</div>
        <div class="rho-tip-meta">
          <span>${esc(folderName)}</span>
          ${sizeStr ? `<span> · ${esc(sizeStr)}</span>` : ''}
        </div>
        <div class="rho-tip-hint">${esc(actionText)}</div>
      `;
    }

    tooltipEl.classList.remove('hidden');
    const pad = 12;
    const tipW = tooltipEl.offsetWidth || 220;
    const tipH = tooltipEl.offsetHeight || 72;
    let left = hit.sx + 16;
    let top = hit.sy - tipH / 2;
    if (left + tipW + pad > viewW) {
      left = Math.max(pad, hit.sx - tipW - 16);
    }
    top = Math.max(pad, Math.min(viewH - tipH - pad, top));
    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  };

  const drawFrame = (nowTs) => {
    const dt = Math.min(50, Math.max(0, nowTs - lastFrameTs));
    lastFrameTs = nowTs;
    if (rhoAutoRotate && !isPointerDown) {
      orbitTime += dt;
    }

    const c2d = canvas.getContext('2d');
    if (!c2d) return;

    const cw = viewW;
    const ch = viewH;
    const isLight = ctx.state.theme === 'light';
    const isAr = ctx.state.lang === 'ar';
    const worldScale = Math.min(cw, ch) / (model.maxRadius * 2.15);

    c2d.save();
    c2d.scale(dpr, dpr);
    c2d.clearRect(0, 0, cw, ch);

    // Subtle cosmic backdrop stars (dark mode stronger, light mode delicate)
    stars.forEach((st) => {
      c2d.beginPath();
      c2d.arc(st.u * cw, st.v * ch, st.r, 0, Math.PI * 2);
      c2d.fillStyle = isLight
        ? `rgba(71, 85, 105, ${(st.a * 0.35).toFixed(3)})`
        : `rgba(226, 232, 240, ${st.a.toFixed(3)})`;
      c2d.fill();
    });

    const coreProj = projectPoint({ x: 0, y: 0, z: 0 }, cw, ch, worldScale);

    // Determine active visibility & connected highlight set
    const visibleFileIds = new Set();
    model.fileNodeMap.forEach((fNode, id) => {
      if (nodePassesFilter(fNode)) visibleFileIds.add(id);
    });

    const activeHoverId = hoveredItem?.node?.id || null;
    const highlightFocusId = activeHoverId || selectedFileId;
    const connectedIds = new Set();
    if (highlightFocusId) {
      connectedIds.add(highlightFocusId);
      model.edges.forEach((e) => {
        if (!visibleFileIds.has(e.source) || !visibleFileIds.has(e.target)) return;
        if (e.source === highlightFocusId) connectedIds.add(e.target);
        if (e.target === highlightFocusId) connectedIds.add(e.source);
      });
    }

    // 1. Draw Orbital Rings (3D projected ellipses)
    const ringSteps = 72;
    model.rings.forEach((ring) => {
      const visibleInRing = ring.fileNodes.filter((fn) => visibleFileIds.has(fn.id)).length;
      if ((rhoFilter !== 'all' || searchQuery) && visibleInRing === 0) return;

      const isRingFocused =
        focusedFolderId === ring.id ||
        hoveredItem?.node?.ring?.id === ring.id;
      const dimmedByFocus = focusedFolderId && focusedFolderId !== ring.id;

      c2d.beginPath();
      for (let i = 0; i <= ringSteps; i++) {
        const a = (i / ringSteps) * Math.PI * 2;
        const p = projectPoint(ringPoint3D(ring, a), cw, ch, worldScale);
        if (i === 0) c2d.moveTo(p.sx, p.sy);
        else c2d.lineTo(p.sx, p.sy);
      }

      if (isRingFocused) {
        c2d.strokeStyle =
          ring.kind === 'past_paper'
            ? 'rgba(46, 196, 182, 0.58)'
            : 'rgba(108, 99, 255, 0.58)';
        c2d.lineWidth = 1.6;
      } else {
        c2d.strokeStyle = isLight
          ? `rgba(71, 85, 105, ${dimmedByFocus ? 0.08 : 0.2})`
          : `rgba(148, 163, 184, ${dimmedByFocus ? 0.06 : 0.17})`;
        c2d.lineWidth = 1;
      }
      c2d.stroke();
    });

    // Project all visible nodes first so edges and z-sorting share exact coordinates
    const drawQueue = [];
    const fileProjMap = new Map();

    // Core Globe
    const coreRadius = Math.max(14, 21 * Math.min(1.45, Math.max(0.75, cameraState.zoom)));
    drawQueue.push({
      kind: 'core',
      id: root.id,
      z: coreProj.z,
      sx: coreProj.sx,
      sy: coreProj.sy,
      r: coreRadius,
      persp: coreProj.persp,
    });

    model.rings.forEach((ring) => {
      const visibleFiles = ring.fileNodes.filter((fn) => visibleFileIds.has(fn.id));
      if ((rhoFilter !== 'all' || searchQuery) && visibleFiles.length === 0) return;

      const rotOffset = orbitTime * ring.speed;

      // Folder hub node
      const hubAngle = ring.hubNode.baseAngle + rotOffset;
      const hubProj = projectPoint(ringPoint3D(ring, hubAngle), cw, ch, worldScale);
      drawQueue.push({
        kind: 'folder',
        id: ring.hubNode.id,
        node: ring.hubNode,
        z: hubProj.z,
        sx: hubProj.sx,
        sy: hubProj.sy,
        r: Math.max(4.5, ring.hubNode.baseRadius * hubProj.persp * Math.pow(cameraState.zoom, 0.45)),
        persp: hubProj.persp,
        visibleCount: visibleFiles.length,
      });

      // Planetary file nodes
      visibleFiles.forEach((fNode) => {
        const angle = fNode.baseAngle + rotOffset;
        const p = projectPoint(ringPoint3D(ring, angle), cw, ch, worldScale);
        const r = Math.max(4, fNode.baseRadius * p.persp * Math.pow(cameraState.zoom, 0.45));
        const item = {
          kind: 'file',
          id: fNode.id,
          node: fNode,
          z: p.z,
          sx: p.sx,
          sy: p.sy,
          r,
          persp: p.persp,
        };
        fileProjMap.set(fNode.id, item);
        drawQueue.push(item);
      });
    });

    // 2. Draw Inter-Orbit Curved Links
    model.edges.forEach((e) => {
      const a = fileProjMap.get(e.source);
      const b = fileProjMap.get(e.target);
      if (!a || !b) return;

      const isEdgeHighlighted =
        activeHoverId
          ? e.source === activeHoverId || e.target === activeHoverId
          : selectedFileId && (e.source === selectedFileId || e.target === selectedFileId);
      const dimmedByFocus =
        focusedFolderId &&
        a.node.ring.id !== focusedFolderId &&
        b.node.ring.id !== focusedFolderId;

      if (dimmedByFocus && !isEdgeHighlighted) return;

      // Curve smoothly inward around the Core Globe for genuine Rho Network arcs
      const midX = (a.sx + b.sx) * 0.5;
      const midY = (a.sy + b.sy) * 0.5;
      const pullFactor = e.sameOrbit ? 0.25 : 0.48;
      const ctrlX = midX + (coreProj.sx - midX) * pullFactor;
      const ctrlY = midY + (coreProj.sy - midY) * pullFactor;

      c2d.beginPath();
      c2d.moveTo(a.sx, a.sy);
      c2d.quadraticCurveTo(ctrlX, ctrlY, b.sx, b.sy);

      if (isEdgeHighlighted) {
        c2d.strokeStyle = 'rgba(245, 158, 11, 0.85)';
        c2d.lineWidth = 1.9;
        c2d.setLineDash([]);
      } else {
        c2d.strokeStyle = isLight
          ? 'rgba(46, 196, 182, 0.28)'
          : 'rgba(46, 196, 182, 0.22)';
        c2d.lineWidth = 0.95;
        c2d.setLineDash([4, 4]);
      }
      c2d.stroke();
    });
    c2d.setLineDash([]);

    // 3. Depth-sort back-to-front (higher z = farther from viewer)
    drawQueue.sort((a, b) => b.z - a.z);

    // Store front-to-back hit list for accurate clicking
    renderedHitTargets = [...drawQueue].reverse();

    const pulse = 0.5 + 0.5 * Math.sin(nowTs * 0.0024);

    drawQueue.forEach((item) => {
      if (item.kind === 'core') {
        const auraR = item.r * (1.85 + pulse * 0.25);
        const aura = c2d.createRadialGradient(
          item.sx,
          item.sy,
          item.r * 0.25,
          item.sx,
          item.sy,
          auraR
        );
        aura.addColorStop(0, 'rgba(108, 99, 255, 0.45)');
        aura.addColorStop(0.55, 'rgba(46, 196, 182, 0.18)');
        aura.addColorStop(1, 'rgba(46, 196, 182, 0)');
        c2d.beginPath();
        c2d.arc(item.sx, item.sy, auraR, 0, Math.PI * 2);
        c2d.fillStyle = aura;
        c2d.fill();

        const globeGrad = c2d.createRadialGradient(
          item.sx - item.r * 0.3,
          item.sy - item.r * 0.3,
          item.r * 0.15,
          item.sx,
          item.sy,
          item.r
        );
        globeGrad.addColorStop(0, '#c4b5fd');
        globeGrad.addColorStop(0.5, '#6C63FF');
        globeGrad.addColorStop(1, '#2EC4B6');
        c2d.beginPath();
        c2d.arc(item.sx, item.sy, item.r, 0, Math.PI * 2);
        c2d.fillStyle = globeGrad;
        c2d.fill();

        c2d.font = '700 11.5px "Space Grotesk", "Cairo", sans-serif';
        c2d.textAlign = 'center';
        c2d.fillStyle = isLight ? '#0f172a' : '#f8fafc';
        c2d.fillText(isAr ? 'خزنة النادي' : 'NSI Vault', item.sx, item.sy + item.r + 15);
        return;
      }

      if (item.kind === 'folder') {
        const isHovered = hoveredItem?.id === item.id;
        const isFocused = focusedFolderId === item.id;
        const dimmed = focusedFolderId && focusedFolderId !== item.id;
        c2d.globalAlpha = dimmed ? 0.35 : 0.95;

        const hubColor =
          item.node.folderKind === 'past_paper'
            ? isLight
              ? '#0f766e'
              : '#5eead4'
            : isLight
              ? '#4338ca'
              : '#a5b4fc';

        if (isHovered || isFocused) {
          c2d.beginPath();
          c2d.arc(item.sx, item.sy, item.r + 4.5, 0, Math.PI * 2);
          c2d.strokeStyle = '#F59E0B';
          c2d.lineWidth = 1.8;
          c2d.stroke();
        }

        c2d.beginPath();
        c2d.arc(item.sx, item.sy, item.r, 0, Math.PI * 2);
        c2d.fillStyle = hubColor;
        c2d.fill();

        const rawLabel = isAr ? item.node.labelAr : item.node.label;
        const shortLabel = rawLabel.length > 18 ? rawLabel.slice(0, 16) + '…' : rawLabel;
        c2d.font = '600 10.5px "Space Grotesk", "Cairo", sans-serif';
        c2d.textAlign = 'center';
        c2d.fillStyle = isLight ? '#1e293b' : '#cbd5e1';
        c2d.fillText(`${shortLabel} (${item.visibleCount})`, item.sx, item.sy - item.r - 7);
        c2d.globalAlpha = 1;
        return;
      }

      // File planet circle
      const isHovered = hoveredItem?.id === item.id;
      const isSelected = selectedFileId === item.id;
      const isPast = item.node.nodeType === 'past_paper';
      const baseColor = isPast ? '#2EC4B6' : '#6C63FF';

      const dimmedByHover = activeHoverId && !connectedIds.has(item.id);
      const dimmedByFocus = focusedFolderId && item.node.ring.id !== focusedFolderId;
      const depthAlpha = Math.max(0.58, Math.min(1, 0.85 - item.z / 700));
      c2d.globalAlpha = dimmedByHover || dimmedByFocus ? 0.22 : depthAlpha;

      // Soft planetary glow
      const glowR = item.r * (isHovered || isSelected ? 2.6 : 1.9);
      const glow = c2d.createRadialGradient(
        item.sx,
        item.sy,
        item.r * 0.2,
        item.sx,
        item.sy,
        glowR
      );
      glow.addColorStop(
        0,
        isHovered || isSelected
          ? 'rgba(245, 158, 11, 0.55)'
          : isPast
            ? 'rgba(46, 196, 182, 0.42)'
            : 'rgba(108, 99, 255, 0.42)'
      );
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c2d.beginPath();
      c2d.arc(item.sx, item.sy, glowR, 0, Math.PI * 2);
      c2d.fillStyle = glow;
      c2d.fill();

      // Golden halo for hovered or selected file
      if (isHovered || isSelected) {
        c2d.beginPath();
        c2d.arc(item.sx, item.sy, item.r + 3.5, 0, Math.PI * 2);
        c2d.strokeStyle = '#F59E0B';
        c2d.lineWidth = 2;
        c2d.stroke();
      }

      // Planet core circle
      c2d.beginPath();
      c2d.arc(item.sx, item.sy, item.r, 0, Math.PI * 2);
      c2d.fillStyle = baseColor;
      c2d.fill();

      // Crisp inner specular highlight
      c2d.beginPath();
      c2d.arc(item.sx - item.r * 0.28, item.sy - item.r * 0.28, item.r * 0.32, 0, Math.PI * 2);
      c2d.fillStyle = 'rgba(255, 255, 255, 0.55)';
      c2d.fill();

      // Label when hovered, selected, zoomed in, or connected
      if (isHovered || isSelected || cameraState.zoom >= 1.45) {
        const rawTitle = item.node.label || '';
        const shortTitle = rawTitle.length > 26 ? rawTitle.slice(0, 24) + '…' : rawTitle;
        c2d.font = `${isHovered || isSelected ? '600' : '500'} 10.5px "Space Grotesk", "Cairo", sans-serif`;
        c2d.textAlign = 'center';
        c2d.fillStyle = isLight ? '#0f172a' : '#f1f5f9';
        c2d.fillText(shortTitle, item.sx, item.sy + item.r + 14);
      }

      c2d.globalAlpha = 1;
    });

    c2d.restore();
  };

  const loop = (ts) => {
    drawFrame(ts);
    animId = requestAnimationFrame(loop);
  };
  animId = requestAnimationFrame(loop);

  const getPointerPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const findHitAt = (x, y) => {
    for (let i = 0; i < renderedHitTargets.length; i++) {
      const item = renderedHitTargets[i];
      const hitR = item.r + 7;
      const dx = item.sx - x;
      const dy = item.sy - y;
      if (dx * dx + dy * dy <= hitR * hitR) {
        return item;
      }
    }
    return null;
  };

  const onPointerDown = (e) => {
    const pos = getPointerPos(e);
    isPointerDown = true;
    dragMoved = false;
    downPos = pos;
    lastPos = pos;
    canvas.style.cursor = 'grabbing';
  };

  const onPointerMove = (e) => {
    const pos = getPointerPos(e);
    if (isPointerDown) {
      const totalDist = Math.hypot(pos.x - downPos.x, pos.y - downPos.y);
      if (totalDist > 4) dragMoved = true;
      const dx = pos.x - lastPos.x;
      const dy = pos.y - lastPos.y;
      lastPos = pos;
      cameraState.yaw += dx * 0.0075;
      cameraState.pitch = Math.max(-1.25, Math.min(1.25, cameraState.pitch + dy * 0.0065));
      if (dragMoved && tooltipEl) {
        tooltipEl.classList.add('hidden');
      }
      return;
    }

    const hit = findHitAt(pos.x, pos.y);
    hoveredItem = hit;
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    updateTooltip(hit);
  };

  const onPointerUp = (e) => {
    if (!isPointerDown) return;
    isPointerDown = false;
    const pos = getPointerPos(e);
    const hit = findHitAt(pos.x, pos.y);
    hoveredItem = hit;
    canvas.style.cursor = hit ? 'pointer' : 'grab';

    if (!dragMoved && hit) {
      if (hit.kind === 'file') {
        callbacks.onClickFile(hit.node.file);
      } else if (hit.kind === 'folder') {
        callbacks.onClickFolder(hit.node.folder);
      } else if (hit.kind === 'core') {
        callbacks.onClickCore();
      }
    }
  };

  const onPointerLeave = () => {
    if (!isPointerDown) {
      hoveredItem = null;
      updateTooltip(null);
      canvas.style.cursor = 'grab';
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.09 : 0.92;
    cameraState.zoom = Math.max(0.45, Math.min(2.8, cameraState.zoom * factor));
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('resize', resize);

  let ro = null;
  if (typeof ResizeObserver === 'function' && (stageEl || wrapEl)) {
    ro = new ResizeObserver(() => {
      resize();
    });
    if (stageEl) ro.observe(stageEl);
    if (wrapEl && wrapEl !== stageEl) ro.observe(wrapEl);
  }

  activeResizeHook = () => {
    resize();
    drawFrame(performance.now());
  };

  cleanupGraph = () => {
    if (animId) cancelAnimationFrame(animId);
    if (ro) ro.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('wheel', onWheel);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('resize', resize);
  };

  return {
    zoomBy: (factor) => {
      cameraState.zoom = Math.max(0.45, Math.min(2.8, cameraState.zoom * factor));
    },
    resetView: () => {
      cameraState.yaw = 0.35;
      cameraState.pitch = 0.56;
      cameraState.zoom = 1.0;
      focusedFolderId = null;
    },
    redrawNow: () => drawFrame(performance.now()),
  };
}

function updateBreadcrumbAndSelectionDOM(index, ctx) {
  const esc = ctx.esc || defaultEsc;
  const activeFile = selectedFileId ? index.byId.get(selectedFileId) : null;
  const breadcrumbParts = activeFile
    ? index.pathById.get(activeFile.id) || [activeFile.title]
    : [];

  const crumbEl = document.getElementById('vault-breadcrumb');
  if (crumbEl) {
    crumbEl.title = breadcrumbParts.join(' / ');
    crumbEl.innerHTML = `
      <span class="vault-crumb-root">NSI Vault</span>
      ${breadcrumbParts
        .map(
          (seg) =>
            `<span class="vault-crumb-sep">/</span><span class="vault-crumb-seg">${esc(seg)}</span>`
        )
        .join('')}
    `;
  }

  const treeList = document.getElementById('vault-tree-list');
  if (treeList) {
    treeList.querySelectorAll('[data-vault-file-id]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-vault-file-id') === selectedFileId);
    });
    treeList.querySelectorAll('[data-vault-folder-id]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-vault-folder-id') === focusedFolderId);
    });
  }
}

function renderWorkspaceDOM(root, tree, index, ctx) {
  const esc = ctx.esc || defaultEsc;
  const isAr = ctx.state.lang === 'ar';
  const isAdmin = ctx.state.user?.role === 'admin';

  if (!selectedFileId || !index.byId.has(selectedFileId)) {
    selectedFileId = index.files[0]?.id || null;
  }
  const activeFile = selectedFileId ? index.byId.get(selectedFileId) : null;
  const breadcrumbParts = activeFile
    ? index.pathById.get(activeFile.id) || [activeFile.title]
    : [];

  destroyGraph();

  root.innerHTML = `
    <div class="vault-workspace glass-card">
      <div class="vault-toolbar">
        <div class="vault-breadcrumb" id="vault-breadcrumb" title="${esc(breadcrumbParts.join(' / '))}">
          <span class="vault-crumb-root">NSI Vault</span>
          ${breadcrumbParts
            .map(
              (seg) =>
                `<span class="vault-crumb-sep">/</span><span class="vault-crumb-seg">${esc(seg)}</span>`
            )
            .join('')}
        </div>

        <div class="vault-toolbar-actions">
          <div class="vault-search-wrap">
            <input
              type="search"
              class="input vault-search-input"
              id="vault-search-input"
              value="${esc(searchQuery)}"
              placeholder="${esc(
                isAr ? 'ابحث باسم الملف أو #الوسم أو المادة...' : 'Search file, #tag, or subject...'
              )}"
            />
          </div>

          <div class="vault-mode-tabs" role="tablist">
            <button
              type="button"
              class="vault-mode-btn ${viewMode === 'graph' ? 'active' : ''}"
              id="vault-mode-graph"
            >
              ${esc(isAr ? '🪐 شبكة رو' : '🪐 Rho Network')}
            </button>
            <button
              type="button"
              class="vault-mode-btn ${viewMode === 'reader' ? 'active' : ''}"
              id="vault-mode-reader"
            >
              ${esc(isAr ? '📖 قارئ' : '📖 Reader')}
            </button>
          </div>

          <a
            href="${esc(cachedDriveUrl || CONFIG.DRIVE_ROOT_URL)}"
            target="_blank"
            rel="noopener"
            class="btn btn-glass btn-sm"
          >
            ${esc(isAr ? 'فتح Google Drive ↗' : 'Open Google Drive ↗')}
          </a>

          <a
            href="${esc(CONFIG.DRIVE_PAST_PAPERS_URL || CONFIG.DRIVE_ROOT_URL)}"
            target="_blank"
            rel="noopener"
            class="btn btn-glass btn-sm"
          >
            ${esc(isAr ? 'أوراق السنوات السابقة ↗' : 'Past Year Drive ↗')}
          </a>

          ${
            isAdmin
              ? `<button type="button" class="btn btn-primary btn-sm" id="vault-upload-btn">
                  ${esc(isAr ? '+ رفع مذكرة / امتحان' : '+ Upload Note / Paper')}
                </button>`
              : `<span class="vault-readonly-badge" title="${esc(
                  isAr ? 'الرفع مقتصر على مشرف النادي فقط' : 'Only NSI Admin can upload files'
                )}">${esc(isAr ? 'للقراءة فقط · رفع المشرف' : 'Read-only · Admin Upload')}</span>`
          }
        </div>
      </div>

      <div class="vault-body">
        <aside class="vault-explorer" aria-label="${esc(isAr ? 'مستكشف الخزنة' : 'Vault Explorer')}">
          <div class="vault-explorer-header">
            <span>${esc(isAr ? 'مجلدات DRIVE' : 'DRIVE FOLDERS')}</span>
            <span class="vault-count-pill">${index.files.length}</span>
          </div>
          <div class="vault-tree-scroll" id="vault-tree-list">
            ${
              renderTreeNodes(tree.children || [], searchQuery, ctx) ||
              `<div class="vault-tree-empty">${esc(
                isAr ? 'لا توجد ملفات مطابقة.' : 'No matching files found.'
              )}</div>`
            }
          </div>
        </aside>

        <main class="vault-viewer" id="vault-viewer">
          ${
            viewMode === 'graph'
              ? `
            <div class="vault-graph-wrap">
              <div class="vault-graph-legend">
                <span><i class="legend-dot legend-folder"></i> ${esc(isAr ? 'مدار المجلد' : 'Orbit Hub')}</span>
                <span><i class="legend-dot legend-note"></i> ${esc(isAr ? 'مذكرة' : 'Note')}</span>
                <span><i class="legend-dot legend-paper"></i> ${esc(isAr ? 'امتحان سابق' : 'Past Paper')}</span>
                <span class="vault-graph-hint">${esc(
                  isAr ? 'اسحب للتدوير · مرر للتكبير · انقر لفتح الملف' : 'Drag to orbit · Scroll to zoom · Click circle to open file'
                )}</span>
              </div>
              <div class="rho-controls">
                <button type="button" class="rho-pill ${rhoFilter === 'all' ? 'active' : ''}" data-rho-filter="all">
                  ${esc(isAr ? 'الكل' : 'All')}
                </button>
                <button type="button" class="rho-pill ${rhoFilter === 'past_paper' ? 'active' : ''}" data-rho-filter="past_paper">
                  ${esc(isAr ? 'امتحانات سابقة' : 'Past Papers')}
                </button>
                <button type="button" class="rho-pill ${rhoFilter === 'note' ? 'active' : ''}" data-rho-filter="note">
                  ${esc(isAr ? 'مذكرات' : 'Notes')}
                </button>
                <button type="button" class="rho-pill ${rhoAutoRotate ? 'active' : ''}" id="rho-orbit-toggle">
                  ${esc(rhoAutoRotate ? (isAr ? '⏸ إيقاف' : '⏸ Pause') : (isAr ? '▶ تشغيل' : '▶ Orbit'))}
                </button>
                <button type="button" class="rho-pill" id="rho-zoom-in" title="${esc(isAr ? 'تكبير' : 'Zoom in')}">+</button>
                <button type="button" class="rho-pill" id="rho-zoom-out" title="${esc(isAr ? 'تصغير' : 'Zoom out')}">−</button>
                <button type="button" class="rho-pill" id="rho-reset-view">${esc(isAr ? '⟲ إعادة' : '⟲ Reset')}</button>
                <label class="rho-direct-toggle">
                  <input type="checkbox" id="rho-direct-open" ${rhoDirectOpen ? 'checked' : ''} />
                  <span>${esc(isAr ? 'فتح الملف مباشرة عند النقر' : 'Open file directly on click')}</span>
                </label>
              </div>
              <div class="rho-canvas-stage">
                <canvas id="vault-graph-canvas"></canvas>
                <div class="rho-tooltip hidden" id="rho-tooltip"></div>
              </div>
            </div>
          `
              : renderReaderPane(activeFile, index, ctx)
          }
        </main>
      </div>
    </div>
  `;

  // Search input (preserve focus & cursor when re-rendering tree)
  const searchInput = document.getElementById('vault-search-input');
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    const treeList = document.getElementById('vault-tree-list');
    if (treeList) {
      treeList.innerHTML =
        renderTreeNodes(tree.children || [], searchQuery, ctx) ||
        `<div class="vault-tree-empty">${esc(
          isAr ? 'لا توجد ملفات مطابقة.' : 'No matching files found.'
        )}</div>`;
      bindTreeEvents(treeList, tree, index, ctx, root);
    }
  });

  document.getElementById('vault-mode-reader')?.addEventListener('click', () => {
    if (viewMode === 'reader') return;
    viewMode = 'reader';
    renderWorkspaceDOM(root, tree, index, ctx);
  });

  document.getElementById('vault-mode-graph')?.addEventListener('click', () => {
    if (viewMode === 'graph') return;
    viewMode = 'graph';
    renderWorkspaceDOM(root, tree, index, ctx);
  });

  document.getElementById('vault-upload-btn')?.addEventListener('click', () => {
    document.getElementById('open-upload-modal')?.click();
  });

  const treeList = document.getElementById('vault-tree-list');
  bindTreeEvents(treeList, tree, index, ctx, root);

  const viewer = document.getElementById('vault-viewer');
  viewer?.querySelectorAll('[data-vault-jump-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-vault-jump-id');
      if (targetId && index.byId.has(targetId)) {
        selectedFileId = targetId;
        viewMode = 'reader';
        renderWorkspaceDOM(root, tree, index, ctx);
      }
    });
  });

  viewer?.querySelectorAll('[data-vault-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.getAttribute('data-vault-tag');
      if (!tag) return;
      searchQuery = `#${tag}`;
      renderWorkspaceDOM(root, tree, index, ctx);
    });
  });

  if (viewMode === 'graph') {
    const canvas = document.getElementById('vault-graph-canvas');
    const rhoController = mountRhoCanvas(canvas, tree, index, ctx, {
      onClickFile: (file) => {
        if (!file) return;
        selectedFileId = file.id;
        updateBreadcrumbAndSelectionDOM(index, ctx);

        const directUrl = getDirectFileUrl(file);
        const directChk = document.getElementById('rho-direct-open');
        const shouldDirectOpen = directChk ? directChk.checked : rhoDirectOpen;

        if (directUrl && shouldDirectOpen) {
          window.open(directUrl, '_blank', 'noopener,noreferrer');
          const label = file.name || file.title || 'file';
          ctx.showToast?.(isAr ? `جاري فتح ${label}…` : `Opening ${label}…`, 'info');
          return;
        }

        viewMode = 'reader';
        renderWorkspaceDOM(root, tree, index, ctx);
      },
      onClickFolder: (folder) => {
        if (!folder) return;
        focusedFolderId = focusedFolderId === folder.id ? null : folder.id;
        expandedFolders.add(folder.id);
        const tl = document.getElementById('vault-tree-list');
        if (tl) {
          tl.innerHTML =
            renderTreeNodes(tree.children || [], searchQuery, ctx) ||
            `<div class="vault-tree-empty">${esc(
              isAr ? 'لا توجد ملفات مطابقة.' : 'No matching files found.'
            )}</div>`;
          bindTreeEvents(tl, tree, index, ctx, root);
        }
        updateBreadcrumbAndSelectionDOM(index, ctx);
      },
      onClickCore: () => {
        focusedFolderId = null;
        updateBreadcrumbAndSelectionDOM(index, ctx);
      },
    });

    viewer?.querySelectorAll('.rho-pill[data-rho-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        const nextFilter = pill.getAttribute('data-rho-filter') || 'all';
        rhoFilter = nextFilter;
        viewer.querySelectorAll('.rho-pill[data-rho-filter]').forEach((p) => {
          p.classList.toggle('active', p.getAttribute('data-rho-filter') === rhoFilter);
        });
        rhoController?.redrawNow();
      });
    });

    const orbitToggle = document.getElementById('rho-orbit-toggle');
    orbitToggle?.addEventListener('click', () => {
      rhoAutoRotate = !rhoAutoRotate;
      orbitToggle.classList.toggle('active', rhoAutoRotate);
      orbitToggle.textContent = rhoAutoRotate
        ? isAr
          ? '⏸ إيقاف'
          : '⏸ Pause'
        : isAr
          ? '▶ تشغيل'
          : '▶ Orbit';
    });

    document.getElementById('rho-zoom-in')?.addEventListener('click', () => {
      rhoController?.zoomBy(1.22);
    });
    document.getElementById('rho-zoom-out')?.addEventListener('click', () => {
      rhoController?.zoomBy(0.82);
    });
    document.getElementById('rho-reset-view')?.addEventListener('click', () => {
      rhoController?.resetView();
      updateBreadcrumbAndSelectionDOM(index, ctx);
    });

    const directOpenChk = document.getElementById('rho-direct-open');
    directOpenChk?.addEventListener('change', (e) => {
      rhoDirectOpen = Boolean(e.target.checked);
    });
  }
}

function bindTreeEvents(container, tree, index, ctx, root) {
  if (!container) return;

  container.querySelectorAll('[data-vault-folder-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fid = btn.getAttribute('data-vault-folder-id');
      if (!fid) return;
      if (expandedFolders.has(fid)) {
        expandedFolders.delete(fid);
      } else {
        expandedFolders.add(fid);
      }
      if (viewMode === 'graph') {
        const isAr = ctx.state.lang === 'ar';
        const esc = ctx.esc || defaultEsc;
        container.innerHTML =
          renderTreeNodes(tree.children || [], searchQuery, ctx) ||
          `<div class="vault-tree-empty">${esc(
            isAr ? 'لا توجد ملفات مطابقة.' : 'No matching files found.'
          )}</div>`;
        bindTreeEvents(container, tree, index, ctx, root);
      } else {
        renderWorkspaceDOM(root, tree, index, ctx);
      }
    });
  });

  container.querySelectorAll('[data-vault-file-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fileId = btn.getAttribute('data-vault-file-id');
      if (!fileId) return;
      selectedFileId = fileId;
      viewMode = 'reader';
      renderWorkspaceDOM(root, tree, index, ctx);
    });
  });
}

export async function renderVault(ctx) {
  lastCtx = ctx;
  const root = document.getElementById('vault-root');
  if (!root) return;

  const seq = ++renderSeq;
  const esc = ctx.esc || defaultEsc;
  const isAr = ctx.state.lang === 'ar';

  if (!cachedTree) {
    root.innerHTML = `<div class="glass-card"><p class="card-desc">${esc(
      isAr ? 'جاري تحميل خزنة المذكرات من Google Drive...' : 'Loading NSI Obsidian Drive Vault...'
    )}</p></div>`;
  }

  try {
    const res = await api.getVaultTree(ctx.state.idToken);
    if (seq !== renderSeq) return;
    cachedTree = normalizeTree(res?.tree);
    cachedDriveUrl = res?.driveRootUrl || CONFIG.DRIVE_ROOT_URL;
  } catch (err) {
    if (seq !== renderSeq) return;
    if (!cachedTree) {
      root.innerHTML = `<div class="glass-card"><p class="card-desc">${esc(
        err.message || 'Unable to load Drive Vault.'
      )}</p></div>`;
      return;
    }
  }

  const index = buildVaultIndex(cachedTree);
  renderWorkspaceDOM(root, cachedTree, index, ctx);
}
