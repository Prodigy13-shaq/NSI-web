import { CONFIG } from '../config.js';
import { api } from '../api.js';

let cachedTree = null;
let cachedDriveUrl = CONFIG.DRIVE_ROOT_URL;
let selectedFileId = null;
let viewMode = 'reader'; // 'reader' | 'graph'
let searchQuery = '';
const expandedFolders = new Set();
let hasSeededExpanded = false;
let renderSeq = 0;
let cleanupGraph = null;

function destroyGraph() {
  if (typeof cleanupGraph === 'function') {
    try {
      cleanupGraph();
    } catch (_) {
      // ignore cleanup error
    }
    cleanupGraph = null;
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

  function walk(node, ancestors) {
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
        walk(child, path);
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
        const k1 = normalizeKey(normalizedFile.title);
        const k2 = normalizeKey(normalizedFile.name);
        if (k1) byKey.set(k1, normalizedFile);
        if (k2) byKey.set(k2, normalizedFile);
      }
    });
  }

  walk(root, []);
  hasSeededExpanded = true;

  return { files, folders, byId, byKey, pathById };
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
  const fileTags = new Set((file.tags || []).map((t) => String(t).toLowerCase()));
  index.files.forEach((other) => {
    if (other.id === file.id || linkedMap.has(other.id) || backlinksMap.has(other.id)) return;
    const sameSubject = fileSubject && fileSubject !== 'general' && normalizeKey(other.subject) === fileSubject;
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
  const esc = ctx.esc || ((s) => String(s ?? ''));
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
              class="vault-folder-row ${isOpen ? 'open' : ''}"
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
  const esc = ctx.esc || ((s) => String(s ?? ''));
  const isAr = ctx.state.lang === 'ar';

  if (!file) {
    return `
      <div class="vault-empty-state">
        <div class="vault-empty-icon">📚</div>
        <h3>${esc(isAr ? 'اختر مذكرة أو ورقة امتحان سابقة' : 'Select a Note or Past Year Paper')}</h3>
        <p>${esc(
          isAr
            ? 'تصفح المجلدات في الشريط الجانبي أو انتقل إلى عرض الشبكة المعرفية.'
            : 'Browse folders in the left explorer or switch to Graph View to explore linked subjects.'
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

  const previewUrl = file.drive_file_id
    ? `https://drive.google.com/file/d/${encodeURIComponent(file.drive_file_id)}/preview`
    : '';
  const openUrl =
    file.drive_url ||
    (isPastPaper ? CONFIG.DRIVE_PAST_PAPERS_URL : '') ||
    cachedDriveUrl ||
    CONFIG.DRIVE_ROOT_URL;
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

      ${
        mdContent
          ? `<div class="vault-markdown-body">${mdContent}</div>`
          : ''
      }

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

      <div class="vault-preview-panel">
        <div class="vault-preview-bar">
          <span class="vault-section-label">${esc(
            isAr ? 'معاينة Google Drive' : 'GOOGLE DRIVE DOCUMENT PREVIEW'
          )}</span>
          <a href="${esc(openUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">
            ${esc(isAr ? 'فتح في Drive ↗' : 'Open in Drive ↗')}
          </a>
        </div>
        ${
          previewUrl
            ? `<iframe class="vault-drive-iframe" src="${esc(previewUrl)}" title="${esc(
                file.title || file.name
              )}" loading="lazy" allow="autoplay"></iframe>`
            : `
          <div class="vault-preview-placeholder">
            <p>${esc(
              isAr
                ? 'ملف معاينة تجريبي — اضغط "فتح في Drive ↗" لعرض مجلد نادي الأدب الإسلامي أو اربط ملف Drive الفعلي.'
                : 'Preview mode metadata item — click "Open in Drive ↗" to browse the live NSI Google Drive folder, or upload a PDF with a Drive File ID.'
            )}</p>
          </div>
        `
        }
      </div>
    </div>
  `;
}

function buildGraphModel(root, index) {
  const nodes = [];
  const edges = [];
  const nodeMap = new Map();

  function addNode(n) {
    if (nodeMap.has(n.id)) return nodeMap.get(n.id);
    nodes.push(n);
    nodeMap.set(n.id, n);
    return n;
  }

  function walk(folder, parentId) {
    const isPast = folder.folderKey === 'PAST_PAPERS' || /past/i.test(folder.name);
    addNode({
      id: folder.id,
      label: folder.name,
      nodeType: 'folder',
      folderKind: isPast ? 'past_paper' : 'note',
      radius: folder.id === root.id ? 14 : 10,
    });
    if (parentId) {
      edges.push({ source: parentId, target: folder.id, edgeType: 'hierarchy' });
    }
    (folder.children || []).forEach((child) => {
      if (isFolderNode(child)) {
        walk(child, folder.id);
      } else {
        const f = index.byId.get(child.id) || child;
        const kind = f.kind === 'past_paper' ? 'past_paper' : 'note';
        addNode({
          id: f.id,
          label: f.title || f.name,
          nodeType: kind,
          file: f,
          radius: 7,
        });
        edges.push({ source: folder.id, target: f.id, edgeType: 'hierarchy' });
      }
    });
  }

  walk(root, null);

  // Add wiki-links and shared-subject edges between files
  const edgeKeys = new Set();
  index.files.forEach((file) => {
    const rels = computeFileRelations(file, index);
    [...rels.linked, ...rels.related].forEach((other) => {
      const pair = [file.id, other.id].sort().join('::');
      if (!edgeKeys.has(pair)) {
        edgeKeys.add(pair);
        edges.push({ source: file.id, target: other.id, edgeType: 'knowledge' });
      }
    });
  });

  return { nodes, edges };
}

function mountGraphCanvas(canvas, root, index, ctx, onSelectFile) {
  destroyGraph();
  if (!canvas) return;

  const { nodes, edges } = buildGraphModel(root, index);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect() || { width: 680, height: 480 };
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(380, Math.floor(480 * dpr));
    canvas.style.width = `${Math.max(300, Math.floor(rect.width))}px`;
    canvas.style.height = '480px';
  };
  resize();

  const w = canvas.width / dpr;
  const h = canvas.height / dpr;
  nodes.forEach((n, i) => {
    const angle = (i / Math.max(1, nodes.length)) * Math.PI * 2;
    const dist = n.id === root.id ? 0 : n.nodeType === 'folder' ? 95 : 175 + (i % 3) * 28;
    n.x = w / 2 + Math.cos(angle) * dist;
    n.y = h / 2 + Math.sin(angle) * dist;
    n.vx = 0;
    n.vy = 0;
  });

  let hoveredNode = null;
  let draggedNode = null;
  let pointerMoved = false;
  let animId = null;
  let tick = 0;

  const getPointerPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const findNodeAt = (x, y) => {
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const dx = n.x - x;
      const dy = n.y - y;
      if (dx * dx + dy * dy <= (n.radius + 7) * (n.radius + 7)) {
        return n;
      }
    }
    return null;
  };

  const stepPhysics = () => {
    const cw = canvas.width / dpr;
    const ch = canvas.height / dpr;
    const cx = cw / 2;
    const cy = ch / 2;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (a === draggedNode) continue;
      // Gentle gravity toward center
      a.vx += (cx - a.x) * 0.0022;
      a.vy += (cy - a.y) * 0.0022;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy || 1;
        if (distSq < 18000) {
          const force = 260 / distSq;
          const fx = dx * force;
          const fy = dy * force;
          if (a !== draggedNode) {
            a.vx += fx;
            a.vy += fy;
          }
          if (b !== draggedNode) {
            b.vx -= fx;
            b.vy -= fy;
          }
        }
      }
    }

    edges.forEach((edge) => {
      const a = nodeById.get(edge.source);
      const b = nodeById.get(edge.target);
      if (!a || !b) return;
      const targetLen = edge.edgeType === 'hierarchy' ? 78 : 125;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = (dist - targetLen) * 0.014;
      const px = (dx / dist) * pull;
      const py = (dy / dist) * pull;
      if (a !== draggedNode) {
        a.vx += px;
        a.vy += py;
      }
      if (b !== draggedNode) {
        b.vx -= px;
        b.vy -= py;
      }
    });

    nodes.forEach((n) => {
      if (n === draggedNode) return;
      n.vx *= 0.84;
      n.vy *= 0.84;
      n.x = Math.max(28, Math.min(cw - 28, n.x + n.vx));
      n.y = Math.max(28, Math.min(ch - 28, n.y + n.vy));
    });
  };

  const draw = () => {
    const c2d = canvas.getContext('2d');
    if (!c2d) return;
    const cw = canvas.width / dpr;
    const ch = canvas.height / dpr;
    const isLight = ctx.state.theme === 'light';

    c2d.save();
    c2d.scale(dpr, dpr);
    c2d.clearRect(0, 0, cw, ch);

    const connectedSet = new Set();
    if (hoveredNode) {
      connectedSet.add(hoveredNode.id);
      edges.forEach((e) => {
        if (e.source === hoveredNode.id) connectedSet.add(e.target);
        if (e.target === hoveredNode.id) connectedSet.add(e.source);
      });
    }

    edges.forEach((e) => {
      const a = nodeById.get(e.source);
      const b = nodeById.get(e.target);
      if (!a || !b) return;
      const isHighlighted =
        hoveredNode && (e.source === hoveredNode.id || e.target === hoveredNode.id);
      c2d.beginPath();
      c2d.moveTo(a.x, a.y);
      c2d.lineTo(b.x, b.y);
      if (e.edgeType === 'knowledge') {
        c2d.strokeStyle = isHighlighted
          ? 'rgba(46, 196, 182, 0.95)'
          : isLight
            ? 'rgba(46, 196, 182, 0.45)'
            : 'rgba(46, 196, 182, 0.32)';
        c2d.setLineDash([4, 4]);
      } else {
        c2d.strokeStyle = isHighlighted
          ? 'rgba(108, 99, 255, 0.85)'
          : isLight
            ? 'rgba(100, 116, 139, 0.28)'
            : 'rgba(148, 163, 184, 0.22)';
        c2d.setLineDash([]);
      }
      c2d.lineWidth = isHighlighted ? 2 : 1;
      c2d.stroke();
    });
    c2d.setLineDash([]);

    nodes.forEach((n) => {
      const dimmed = hoveredNode && !connectedSet.has(n.id);
      const isActive = n.id === selectedFileId || n === hoveredNode;
      let fill = '#6C63FF';
      if (n.nodeType === 'past_paper') fill = '#2EC4B6';
      else if (n.nodeType === 'folder') fill = isLight ? '#475569' : '#94a3b8';

      c2d.globalAlpha = dimmed ? 0.28 : 1;
      c2d.beginPath();
      c2d.arc(n.x, n.y, isActive ? n.radius + 2.5 : n.radius, 0, Math.PI * 2);
      c2d.fillStyle = fill;
      c2d.fill();

      if (isActive) {
        c2d.strokeStyle = isLight ? '#0f172a' : '#f8fafc';
        c2d.lineWidth = 2;
        c2d.stroke();
      }

      if (n.nodeType === 'folder' || isActive || nodes.length <= 28) {
        const shortLabel =
          n.label.length > 22 ? n.label.slice(0, 20) + '…' : n.label;
        c2d.font = `${n.nodeType === 'folder' ? '600 11px' : '500 10.5px'} "Space Grotesk", "Cairo", sans-serif`;
        c2d.fillStyle = isLight ? '#0f172a' : '#e2e8f0';
        c2d.textAlign = 'center';
        c2d.fillText(shortLabel, n.x, n.y + n.radius + 13);
      }
    });

    c2d.globalAlpha = 1;
    c2d.restore();
  };

  const loop = () => {
    if (tick < 220 || draggedNode) {
      stepPhysics();
      tick++;
    }
    draw();
    animId = requestAnimationFrame(loop);
  };
  animId = requestAnimationFrame(loop);

  const onPointerMove = (e) => {
    const pos = getPointerPos(e);
    if (draggedNode) {
      pointerMoved = true;
      draggedNode.x = pos.x;
      draggedNode.y = pos.y;
      tick = 0;
      return;
    }
    const found = findNodeAt(pos.x, pos.y);
    hoveredNode = found;
    canvas.style.cursor = found ? (found.file ? 'pointer' : 'grab') : 'default';
  };

  const onPointerDown = (e) => {
    const pos = getPointerPos(e);
    const found = findNodeAt(pos.x, pos.y);
    if (found) {
      draggedNode = found;
      pointerMoved = false;
      canvas.style.cursor = 'grabbing';
    }
  };

  const onPointerUp = (e) => {
    const pos = getPointerPos(e);
    const wasDragging = draggedNode;
    draggedNode = null;
    canvas.style.cursor = hoveredNode?.file ? 'pointer' : 'default';
    if (wasDragging && !pointerMoved) {
      const clicked = findNodeAt(pos.x, pos.y);
      if (clicked?.file) {
        onSelectFile(clicked.file.id);
      }
    }
  };

  const onResize = () => {
    resize();
    tick = 0;
  };

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('resize', onResize);

  cleanupGraph = () => {
    if (animId) cancelAnimationFrame(animId);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('resize', onResize);
  };
}

function renderWorkspaceDOM(root, tree, index, ctx) {
  const esc = ctx.esc || ((s) => String(s ?? ''));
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
        <div class="vault-breadcrumb" title="${esc(breadcrumbParts.join(' / '))}">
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
              class="vault-mode-btn ${viewMode === 'reader' ? 'active' : ''}"
              id="vault-mode-reader"
            >
              ${esc(isAr ? '📖 قارئ' : '📖 Reader')}
            </button>
            <button
              type="button"
              class="vault-mode-btn ${viewMode === 'graph' ? 'active' : ''}"
              id="vault-mode-graph"
            >
              ${esc(isAr ? '🕸️ شبكة' : '🕸️ Graph')}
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
                <span><i class="legend-dot legend-folder"></i> ${esc(isAr ? 'مجلد' : 'Folder')}</span>
                <span><i class="legend-dot legend-note"></i> ${esc(isAr ? 'مذكرة' : 'Note')}</span>
                <span><i class="legend-dot legend-paper"></i> ${esc(isAr ? 'امتحان سابق' : 'Past Paper')}</span>
                <span class="vault-graph-hint">${esc(
                  isAr ? 'انقر على أي ملف لفتحه في القارئ' : 'Click any file node to open in Reader View'
                )}</span>
              </div>
              <canvas id="vault-graph-canvas"></canvas>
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
    mountGraphCanvas(canvas, tree, index, ctx, (fileId) => {
      selectedFileId = fileId;
      viewMode = 'reader';
      renderWorkspaceDOM(root, tree, index, ctx);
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
      renderWorkspaceDOM(root, tree, index, ctx);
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
  const root = document.getElementById('vault-root');
  if (!root) return;

  const seq = ++renderSeq;
  const esc = ctx.esc || ((s) => String(s ?? ''));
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
