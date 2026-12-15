import { chatService } from '../supabase-client.js';

const CHANNELS = [
  {
    id: '#general',
    label_en: 'General',
    label_ar: 'عام',
    desc_en: 'Announcements, club updates & open dialogue between lecturers, admins and students',
    desc_ar: 'الإعلانات وأخبار النادي والحوار المفتوح بين المحاضرين والإدارة والطلبة',
  },
  {
    id: '#academic-qa',
    label_en: 'Academic Q&A',
    label_ar: 'أسئلة أكاديمية',
    desc_en: 'Coursework, Balaghah, Nahu, Saraf, thesis & exam clarification with lecturers',
    desc_ar: 'استفسارات المواد الدراسية والبلاغة والنحو والصرف والامتحانات مع المحاضرين',
  },
  {
    id: '#mansoura',
    label_en: 'Mansoura',
    label_ar: 'المنصورة',
    desc_en: 'Tahun 4 · Legacy cohort & FYP thesis coordination',
    desc_ar: 'السنة الرابعة · دفعة المنصورة وتنسيق بحث التخرج',
  },
  {
    id: '#qaysar',
    label_en: 'Qaysar',
    label_ar: 'قيصر',
    desc_en: 'Tahun 3 · Leadership & literary fellows discussion',
    desc_ar: 'السنة الثالثة · نقاشات دفعة قيصر والأنشطة الأدبية',
  },
  {
    id: '#adraa',
    label_en: 'Adraa',
    label_ar: 'عذراء',
    desc_en: 'Tahun 2 · Creative collective & coursework notes',
    desc_ar: 'السنة الثانية · دفعة عذراء وتبادل الملخصات',
  },
  {
    id: '#ihtiyat',
    label_en: 'Ihtiyat',
    label_ar: 'احتياط',
    desc_en: 'Tahun 1 · Orientation, ePanduan & first-year guidance',
    desc_ar: 'السنة الأولى · دفعة احتياط والإرشاد الأكاديمي',
  },
];

let activeChannel = '#general';
let unsubscribeRealtime = null;
let renderSeq = 0;
let currentMessages = [];

function cleanupRealtime() {
  if (typeof unsubscribeRealtime === 'function') {
    try {
      unsubscribeRealtime();
    } catch (_) {
      // ignore cleanup error
    }
    unsubscribeRealtime = null;
  }
}

function getInitials(name) {
  const cleaned = String(name || 'NSI')
    .replace(/\b(Prof\.?|Madya|Dr\.?|Ustaz|Ustazah|Hj\.?)\b/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'NS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getRoleBadgeMeta(role, lang) {
  const isAr = lang === 'ar';
  if (role === 'lecturer') {
    return {
      cls: 'role-badge-lecturer',
      label: isAr ? 'محاضر' : 'Lecturer',
    };
  }
  if (role === 'admin') {
    return {
      cls: 'role-badge-admin',
      label: isAr ? 'مشرف' : 'Admin',
    };
  }
  return {
    cls: 'role-badge-student',
    label: isAr ? 'طالب' : 'Student',
  };
}

function formatTimestamp(iso, lang) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString(lang === 'ar' ? 'ar-MY' : 'en-MY', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

function renderMessagesMarkup(messages, ctx) {
  const isAr = ctx.state.lang === 'ar';
  const isAdmin = ctx.state.user?.role === 'admin';
  const esc = ctx.esc || ((s) => String(s ?? ''));

  if (!messages.length) {
    return `
      <div class="chat-empty">
        <p>${esc(
          isAr
            ? 'لا توجد رسائل في هذه القناة بعد. ابدأ النقاش أدناه!'
            : 'No messages in this channel yet. Start the conversation below!'
        )}</p>
      </div>
    `;
  }

  return messages
    .map((m) => {
      const role = m.sender_role || 'student';
      const badge = getRoleBadgeMeta(role, ctx.state.lang);
      const initials = getInitials(m.sender_name);
      const isOwn =
        ctx.state.user?.email &&
        m.sender_email &&
        ctx.state.user.email.toLowerCase() === m.sender_email.toLowerCase();

      return `
        <article class="chat-msg ${isOwn ? 'chat-msg-own' : ''} chat-msg-role-${esc(role)}" data-msg-id="${esc(m.id)}">
          <div class="chat-avatar chat-avatar-${esc(role)}" aria-hidden="true">${esc(initials)}</div>
          <div class="chat-msg-body-wrap">
            <div class="chat-msg-header">
              <span class="chat-sender-name">${esc(m.sender_name)}</span>
              <span class="chat-role-badge ${esc(badge.cls)}">${esc(badge.label)}</span>
              <span class="chat-msg-time">${esc(formatTimestamp(m.created_at, ctx.state.lang))}</span>
              ${
                isAdmin
                  ? `<button type="button" class="chat-delete-btn" data-delete-msg-id="${esc(m.id)}" title="${esc(
                      isAr ? 'حذف الرسالة' : 'Delete message'
                    )}">✕</button>`
                  : ''
              }
            </div>
            <div class="chat-msg-text">${esc(m.body)}</div>
          </div>
        </article>
      `;
    })
    .join('');
}

function bindFeedEvents(feedEl, ctx) {
  if (!feedEl) return;
  feedEl.querySelectorAll('[data-delete-msg-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-delete-msg-id');
      if (!id) return;
      try {
        await chatService.deleteMessage(id, ctx.state.user);
        currentMessages = currentMessages.filter((m) => String(m.id) !== String(id));
        feedEl.innerHTML = renderMessagesMarkup(currentMessages, ctx);
        bindFeedEvents(feedEl, ctx);
        ctx.showToast?.(ctx.state.lang === 'ar' ? 'تم حذف الرسالة.' : 'Message deleted.');
      } catch (err) {
        ctx.showToast?.(err.message);
      }
    });
  });
}

function scrollFeedToBottom(feedEl) {
  if (!feedEl) return;
  requestAnimationFrame(() => {
    feedEl.scrollTop = feedEl.scrollHeight;
  });
}

export async function renderChat(ctx) {
  const root = document.getElementById('chat-root');
  if (!root) return;

  cleanupRealtime();
  const seq = ++renderSeq;
  const isAr = ctx.state.lang === 'ar';
  const esc = ctx.esc || ((s) => String(s ?? ''));
  const user = ctx.state.user;
  const chObj = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];
  activeChannel = chObj.id;

  const userBadge = user ? getRoleBadgeMeta(user.role, ctx.state.lang) : null;

  root.innerHTML = `
    <div class="chat-workspace glass-card">
      <aside class="chat-channels-pane" aria-label="${esc(isAr ? 'قنوات النقاش' : 'Discussion Channels')}">
        <div class="chat-channels-title">${esc(isAr ? 'القنوات' : 'CHANNELS')}</div>
        <div class="chat-channel-pills">
          ${CHANNELS.map(
            (ch) => `
            <button
              type="button"
              class="chat-channel-btn ${ch.id === activeChannel ? 'active' : ''}"
              data-chat-channel="${esc(ch.id)}"
            >
              <span class="chat-channel-hash">${esc(ch.id)}</span>
              <span class="chat-channel-sub">${esc(isAr ? ch.label_ar : ch.label_en)}</span>
            </button>`
          ).join('')}
        </div>
      </aside>

      <div class="chat-main-pane">
        <div class="chat-channel-header">
          <div>
            <div class="chat-channel-heading">
              <span class="chat-channel-code">${esc(chObj.id)}</span>
              <span>· ${esc(isAr ? chObj.label_ar : chObj.label_en)}</span>
            </div>
            <p class="chat-channel-desc">${esc(isAr ? chObj.desc_ar : chObj.desc_en)}</p>
          </div>
          <div class="chat-header-meta">
            ${
              userBadge
                ? `<span class="chat-role-badge ${esc(userBadge.cls)}">${esc(user.name || user.email)} · ${esc(userBadge.label)}</span>`
                : ''
            }
          </div>
        </div>

        <div class="chat-feed" id="chat-feed" role="log" aria-live="polite">
          <div class="chat-loading">${esc(isAr ? 'جاري تحميل الرسائل...' : 'Loading messages...')}</div>
        </div>

        ${
          user
            ? `
          <form class="chat-composer" id="chat-composer-form">
            <input
              type="text"
              class="input chat-input"
              id="chat-message-input"
              name="body"
              maxlength="1000"
              autocomplete="off"
              placeholder="${esc(
                isAr
                  ? `أرسل رسالة إلى ${chObj.id} بصفتك ${userBadge.label}...`
                  : `Message ${chObj.id} as ${userBadge.label}...`
              )}"
              required
            />
            <button type="submit" class="btn btn-primary btn-sm chat-send-btn">
              ${esc(isAr ? 'إرسال' : 'Send')} ↗
            </button>
          </form>
        `
            : `
          <div class="chat-auth-lock" id="chat-auth-lock">
            <span class="chat-lock-text">${esc(
              isAr
                ? 'سجّل الدخول للمشاركة في النقاش الأكاديمي مع المحاضرين والطلبة.'
                : 'Sign in to join the academic discussion with Lecturers, Students & Admins.'
            )}</span>
            <button type="button" class="btn btn-primary btn-sm" id="chat-login-btn">
              ${esc(isAr ? 'تسجيل الدخول (طالب / محاضر / مشرف)' : 'Login as Student / Lecturer / Admin')}
            </button>
          </div>
        `
        }
      </div>
    </div>
  `;

  root.querySelectorAll('[data-chat-channel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextChannel = btn.getAttribute('data-chat-channel');
      if (!nextChannel || nextChannel === activeChannel) return;
      activeChannel = nextChannel;
      renderChat(ctx);
    });
  });

  document.getElementById('chat-login-btn')?.addEventListener('click', () => {
    ctx.openLoginModal?.('student');
  });

  const feedEl = document.getElementById('chat-feed');

  try {
    const messages = await chatService.fetchMessages(activeChannel);
    if (seq !== renderSeq) return;
    currentMessages = Array.isArray(messages) ? messages : [];
    if (feedEl) {
      feedEl.innerHTML = renderMessagesMarkup(currentMessages, ctx);
      bindFeedEvents(feedEl, ctx);
      scrollFeedToBottom(feedEl);
    }
  } catch (err) {
    if (seq !== renderSeq) return;
    if (feedEl) {
      feedEl.innerHTML = `<div class="chat-empty"><p>${esc(err.message || 'Failed to load chat.')}</p></div>`;
    }
  }

  unsubscribeRealtime = chatService.subscribeMessages(activeChannel, (newMsg) => {
    if (seq !== renderSeq || !newMsg) return;
    if (currentMessages.some((m) => String(m.id) === String(newMsg.id))) return;
    currentMessages.push(newMsg);
    const liveFeed = document.getElementById('chat-feed');
    if (liveFeed) {
      liveFeed.innerHTML = renderMessagesMarkup(currentMessages, ctx);
      bindFeedEvents(liveFeed, ctx);
      scrollFeedToBottom(liveFeed);
    }
  });

  const form = document.getElementById('chat-composer-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-message-input');
    const body = input?.value?.trim();
    if (!body) return;

    const sendBtn = form.querySelector('button[type="submit"]');
    if (sendBtn) sendBtn.disabled = true;

    try {
      const created = await chatService.sendMessage({
        channel: activeChannel,
        body,
        user: ctx.state.user,
      });
      if (input) input.value = '';
      if (created && !currentMessages.some((m) => String(m.id) === String(created.id))) {
        currentMessages.push(created);
        if (feedEl) {
          feedEl.innerHTML = renderMessagesMarkup(currentMessages, ctx);
          bindFeedEvents(feedEl, ctx);
          scrollFeedToBottom(feedEl);
        }
      }
    } catch (err) {
      ctx.showToast?.(err.message);
    } finally {
      if (sendBtn) sendBtn.disabled = false;
      input?.focus();
    }
  });
}
