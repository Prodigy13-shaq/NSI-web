import { CONFIG, isSupabaseConfigured } from './config.js';

const DEMO_USER_KEY = 'nsi_demo_user_v1';
const DEMO_DEMOGRAPHICS_KEY = 'nsi_demographics_v1';
const DEMO_CHAT_KEY = 'nsi_chat_messages_v1';
const BATCH_ORDER = ['Mansoura', 'Qaysar', 'Adraa', 'Ihtiyat'];
const VALID_ROLES = new Set(['student', 'lecturer', 'member', 'admin']);

let supabaseClient = null;
let supabaseInitPromise = null;
const demoAuthListeners = new Set();

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeChannel(channel) {
  const ch = String(channel || '#general').trim();
  if (!ch) return '#general';
  return ch.startsWith('#') ? ch : `#${ch}`;
}

function normalizeUser(raw) {
  if (!raw) return null;
  const name = raw.full_name || raw.name || raw.email?.split('@')[0] || 'NSI Member';
  return {
    id: raw.id || null,
    email: raw.email || '',
    name,
    full_name: name,
    role: raw.role || 'student',
    requested_role: raw.requested_role || raw.role || 'student',
    batch: raw.batch || '',
    status: raw.status || 'approved',
  };
}

function buildDemoAccount(role = 'student', status = 'approved') {
  const normalizedRole = VALID_ROLES.has(role) ? role : 'student';
  const normalizedStatus = status || 'approved';
  const presets = {
    admin: {
      id: 'demo-admin',
      email: 'ahmad.firdaus@nsi.demo',
      full_name: 'Ahmad Firdaus',
      role: 'admin',
      requested_role: 'admin',
      batch: 'Qaysar',
      status: normalizedStatus,
    },
    lecturer: {
      id: 'demo-lecturer',
      email: 'adiamzar@usim.edu.my',
      full_name: 'Dr. Mohd Adi Amzar',
      role: 'lecturer',
      requested_role: 'lecturer',
      batch: 'FPBU',
      status: normalizedStatus,
    },
    member: {
      id: 'demo-member',
      email: 'khadijah.omar@nsi.demo',
      full_name: 'Siti Khadijah',
      role: 'member',
      requested_role: 'student',
      batch: 'Qaysar',
      status: normalizedStatus,
    },
    student: {
      id: 'demo-student',
      email: 'aisyah.nsi@nsi.demo',
      full_name: 'Nur Aisyah',
      role: 'student',
      requested_role: 'student',
      batch: 'Adraa',
      status: normalizedStatus,
    },
  };
  return normalizeUser(presets[normalizedRole] || presets.student);
}

function notifyDemoAuthListeners(user) {
  demoAuthListeners.forEach((cb) => {
    try {
      cb(user);
    } catch {
      // Ignore listener errors so other subscribers still receive updates
    }
  });
}

function getDemoUserFromStorage() {
  const raw = localStorage.getItem(DEMO_USER_KEY);
  if (raw === null) {
    const initial = buildDemoAccount('admin', 'approved');
    safeWriteJson(DEMO_USER_KEY, initial);
    return initial;
  }
  if (raw === 'null') return null;
  try {
    return normalizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (supabaseClient) return supabaseClient;
  if (!supabaseInitPromise) {
    supabaseInitPromise = import('https://esm.sh/@supabase/supabase-js@2')
      .then(({ createClient }) => {
        supabaseClient = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
          },
        });
        return supabaseClient;
      })
      .catch((err) => {
        supabaseInitPromise = null;
        throw err;
      });
  }
  return supabaseInitPromise;
}

export const authService = {
  async getSession() {
    const client = await getSupabaseClient();
    if (!client) {
      return getDemoUserFromStorage();
    }

    const { data: sessionData, error: sessionErr } = await client.auth.getSession();
    if (sessionErr) throw sessionErr;
    const authUser = sessionData?.session?.user;
    if (!authUser) return null;

    const { data: profile, error: profileErr } = await client
      .from('profiles')
      .select('id, email, full_name, role, requested_role, batch, status')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileErr && profileErr.code !== 'PGRST116') {
      throw profileErr;
    }

    const meta = authUser.user_metadata || {};
    return normalizeUser({
      id: authUser.id,
      email: profile?.email || authUser.email,
      full_name: profile?.full_name || meta.full_name || meta.name,
      role: profile?.role || 'student',
      requested_role: profile?.requested_role || meta.requested_role || 'student',
      batch: profile?.batch || meta.batch || '',
      status: profile?.status || 'approved',
    });
  },

  async signInWithPassword(email, password) {
    const cleanEmail = String(email || '').trim();
    if (!cleanEmail || !password) {
      throw new Error('Email and password are required.');
    }

    const client = await getSupabaseClient();
    if (!client) {
      const lower = cleanEmail.toLowerCase();
      let inferredRole = 'student';
      if (lower.includes('admin')) inferredRole = 'admin';
      else if (lower.includes('usim') || lower.includes('lecturer') || lower.includes('dr.')) inferredRole = 'lecturer';
      const demoUser = normalizeUser({
        id: `demo-${Date.now()}`,
        email: cleanEmail,
        full_name: cleanEmail.split('@')[0],
        role: inferredRole,
        requested_role: inferredRole,
        batch: inferredRole === 'lecturer' ? 'FPBU' : 'Adraa',
        status: 'approved',
      });
      safeWriteJson(DEMO_USER_KEY, demoUser);
      notifyDemoAuthListeners(demoUser);
      return demoUser;
    }

    const { error } = await client.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) throw error;
    return this.getSession();
  },

  async signUp({ email, password, fullName, role = 'student', batch = '' }) {
    const cleanEmail = String(email || '').trim();
    const cleanName = String(fullName || '').trim();
    if (!cleanEmail || !password) {
      throw new Error('Email and password are required.');
    }

    const requestedRole = VALID_ROLES.has(role) ? role : 'student';
    const client = await getSupabaseClient();
    if (!client) {
      const demoRole = requestedRole === 'admin' ? 'student' : requestedRole;
      const demoUser = normalizeUser({
        id: `demo-${Date.now()}`,
        email: cleanEmail,
        full_name: cleanName || cleanEmail.split('@')[0],
        role: demoRole,
        requested_role: requestedRole,
        batch: batch || (demoRole === 'lecturer' ? 'FPBU' : 'Ihtiyat'),
        status: 'approved',
      });
      safeWriteJson(DEMO_USER_KEY, demoUser);
      notifyDemoAuthListeners(demoUser);
      return { user: demoUser, needsEmailConfirmation: false };
    }

    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName || cleanEmail.split('@')[0],
          requested_role: requestedRole,
          batch: String(batch || '').trim(),
        },
      },
    });
    if (error) throw error;

    const sessionUser = data?.session ? await this.getSession() : null;
    return {
      user: sessionUser,
      needsEmailConfirmation: !data?.session,
    };
  },

  async signInWithGoogle() {
    const client = await getSupabaseClient();
    if (!client) {
      const demoUser = buildDemoAccount('student', 'approved');
      safeWriteJson(DEMO_USER_KEY, demoUser);
      notifyDemoAuthListeners(demoUser);
      return demoUser;
    }

    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const client = await getSupabaseClient();
    if (!client) {
      localStorage.setItem(DEMO_USER_KEY, 'null');
      notifyDemoAuthListeners(null);
      return;
    }
    const { error } = await client.auth.signOut();
    if (error) throw error;
  },

  onAuthStateChange(cb) {
    if (typeof cb !== 'function') return () => {};
    if (!isSupabaseConfigured()) {
      demoAuthListeners.add(cb);
      return () => demoAuthListeners.delete(cb);
    }

    let cancelled = false;
    let subscription = null;

    getSupabaseClient()
      .then((client) => {
        if (!client || cancelled) return;
        const { data } = client.auth.onAuthStateChange(async () => {
          try {
            const user = await authService.getSession();
            if (!cancelled) cb(user);
          } catch {
            if (!cancelled) cb(null);
          }
        });
        subscription = data?.subscription || null;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      subscription?.unsubscribe?.();
    };
  },

  setDemoAccount(role = 'student', status = 'approved') {
    const user = buildDemoAccount(role, status);
    safeWriteJson(DEMO_USER_KEY, user);
    notifyDemoAuthListeners(user);
    return user;
  },
};

const DEFAULT_DEMOGRAPHICS = [
  { batch: 'Mansoura', male: 21, female: 27, updated_at: '2026-10-01T08:00:00.000Z', updated_by: 'NSI Registry' },
  { batch: 'Qaysar', male: 24, female: 30, updated_at: '2026-10-01T08:00:00.000Z', updated_by: 'NSI Registry' },
  { batch: 'Adraa', male: 26, female: 35, updated_at: '2026-10-01T08:00:00.000Z', updated_by: 'NSI Registry' },
  { batch: 'Ihtiyat', male: 19, female: 24, updated_at: '2026-10-01T08:00:00.000Z', updated_by: 'NSI Registry' },
];

function sortDemographicsRows(rows) {
  return [...rows].sort((a, b) => {
    const ia = BATCH_ORDER.indexOf(a.batch);
    const ib = BATCH_ORDER.indexOf(b.batch);
    if (ia === -1 && ib === -1) return a.batch.localeCompare(b.batch);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

export const demographicsService = {
  async fetchDemographics() {
    const client = await getSupabaseClient();
    if (!client) {
      const stored = safeReadJson(DEMO_DEMOGRAPHICS_KEY, null);
      if (Array.isArray(stored) && stored.length) {
        return sortDemographicsRows(stored);
      }
      return DEFAULT_DEMOGRAPHICS.map((row) => ({ ...row }));
    }

    const { data, error } = await client
      .from('batch_demographics')
      .select('batch, male, female, updated_at, updated_by');
    if (error) throw error;
    if (!data || !data.length) {
      return DEFAULT_DEMOGRAPHICS.map((row) => ({ ...row }));
    }
    return sortDemographicsRows(data);
  },

  async saveDemographics(rows, user) {
    if (user?.role !== 'admin') {
      throw new Error('Admin access required to update batch demographics.');
    }
    if (!Array.isArray(rows) || !rows.length) {
      throw new Error('No demographic rows provided.');
    }

    const now = new Date().toISOString();
    const updatedBy = user.email || user.name || 'admin';
    const normalized = rows.map((row) => ({
      batch: String(row.batch || '').trim(),
      male: Math.max(0, Math.round(Number(row.male) || 0)),
      female: Math.max(0, Math.round(Number(row.female) || 0)),
      updated_by: updatedBy,
      updated_at: now,
    })).filter((row) => row.batch);

    if (!normalized.length) {
      throw new Error('Valid batch names are required.');
    }

    const client = await getSupabaseClient();
    if (!client) {
      const existing = await this.fetchDemographics();
      const map = new Map(existing.map((r) => [r.batch, r]));
      normalized.forEach((r) => map.set(r.batch, r));
      const merged = sortDemographicsRows(Array.from(map.values()));
      safeWriteJson(DEMO_DEMOGRAPHICS_KEY, merged);
      return merged;
    }

    const { data, error } = await client
      .from('batch_demographics')
      .upsert(normalized, { onConflict: 'batch' })
      .select('batch, male, female, updated_at, updated_by');
    if (error) throw error;
    return sortDemographicsRows(data || normalized);
  },
};

const STARTER_CHAT_MESSAGES = [
  {
    id: 'seed-gen-1',
    channel: '#general',
    user_id: null,
    sender_name: 'Dr. Mohd Adi Amzar',
    sender_email: 'adiamzar@usim.edu.my',
    sender_role: 'lecturer',
    body: 'Assalamualaikum semua pelajar NSI. Selamat datang ke ruang perbincangan rasmi! — أهلاً وسهلاً بطلبة نادي الأدب الإسلامي في هذه المنصة.',
    created_at: '2026-12-10T08:30:00.000Z',
  },
  {
    id: 'seed-gen-2',
    channel: '#general',
    user_id: null,
    sender_name: 'Ahmad Firdaus',
    sender_email: 'ahmad.firdaus@nsi.demo',
    sender_role: 'admin',
    body: 'Welcome! All Notes & Past Year Papers in the Obsidian Vault are synced to NSI Drive. Check #academic-qa for exam & credit queries.',
    created_at: '2026-12-10T09:15:00.000Z',
  },
  {
    id: 'seed-gen-3',
    channel: '#general',
    user_id: null,
    sender_name: 'Nur Aisyah',
    sender_email: 'aisyah.nsi@nsi.demo',
    sender_role: 'student',
    body: 'Waalaikumussalam Dr.! Excited for Malam Puisi & Sastera Islam 2026 next week.',
    created_at: '2026-12-10T10:02:00.000Z',
  },
  {
    id: 'seed-qa-1',
    channel: '#academic-qa',
    user_id: null,
    sender_name: 'Nur Aisyah',
    sender_email: 'aisyah.nsi@nsi.demo',
    sender_role: 'student',
    body: 'هل يشمل اختبار البلاغة ١ جميع أبواب علم البيان؟ (Does Balaghah 1 cover all chapters of Ilm al-Bayan?)',
    created_at: '2026-12-11T11:20:00.000Z',
  },
  {
    id: 'seed-qa-2',
    channel: '#academic-qa',
    user_id: null,
    sender_name: 'Dr. Mohd Adi Amzar',
    sender_email: 'adiamzar@usim.edu.my',
    sender_role: 'lecturer',
    body: 'نعم، التركيز على التشبيه والاستعارة والكناية مع الشواهد القرآنية والأدبية. راجعوا المذكرات في خزنة النادي.',
    created_at: '2026-12-11T12:05:00.000Z',
  },
  {
    id: 'seed-man-1',
    channel: '#mansoura',
    user_id: null,
    sender_name: 'Amirul Mukminin',
    sender_email: 'amirul.mansoura@nsi.demo',
    sender_role: 'student',
    body: 'Mansoura Tahun 4: Sastera Melayu Islam (12 Jan) & Stilistik Hadis (15 Jan). Good luck with FYP & finals!',
    created_at: '2026-12-12T14:00:00.000Z',
  },
  {
    id: 'seed-man-2',
    channel: '#mansoura',
    user_id: null,
    sender_name: 'Ahmad Firdaus',
    sender_email: 'ahmad.firdaus@nsi.demo',
    sender_role: 'admin',
    body: 'دفعة المنصورة: تم تحديث جدول الامتحانات ودليل الساعات المعتمدة (١٢٦ ساعة) في البوابة.',
    created_at: '2026-12-12T15:10:00.000Z',
  },
  {
    id: 'seed-qay-1',
    channel: '#qaysar',
    user_id: null,
    sender_name: 'Muhammad Luqman Hakim',
    sender_email: 'luqman.qaysar@nsi.demo',
    sender_role: 'student',
    body: 'Qaysar cohort check-in! Past year papers for Sastera Abbasi & Fiqh Bahasa are inside the Vault.',
    created_at: '2026-12-13T09:40:00.000Z',
  },
  {
    id: 'seed-adr-1',
    channel: '#adraa',
    user_id: null,
    sender_name: 'Nur Aisyah',
    sender_email: 'aisyah.nsi@nsi.demo',
    sender_role: 'student',
    body: 'دفعة عذراء: تذكير بمتابعة مواعيد امتحان الأدب الجاهلي (١٩ يناير) والنحو ٣ (٢٦ يناير).',
    created_at: '2026-12-13T16:15:00.000Z',
  },
  {
    id: 'seed-iht-1',
    channel: '#ihtiyat',
    user_id: null,
    sender_name: 'Dr. Mohd Adi Amzar',
    sender_email: 'adiamzar@usim.edu.my',
    sender_role: 'lecturer',
    body: 'أهلاً بدفعة احتياط (السنة الأولى)! ركّزوا على أساسيات النحو ١ والصرف ١ وحفظ السور المختارة.',
    created_at: '2026-12-14T08:45:00.000Z',
  },
  {
    id: 'seed-iht-2',
    channel: '#ihtiyat',
    user_id: null,
    sender_name: 'Ahmad Firdaus',
    sender_email: 'ahmad.firdaus@nsi.demo',
    sender_role: 'admin',
    body: 'Welcome Ihtiyat! Use the 126-credit calculator in ePanduan to track your Semester 1 courses.',
    created_at: '2026-12-14T09:10:00.000Z',
  },
];

function getDemoMessagesFromStorage() {
  const stored = safeReadJson(DEMO_CHAT_KEY, null);
  if (Array.isArray(stored)) return stored;
  const seeded = STARTER_CHAT_MESSAGES.map((m) => ({ ...m }));
  safeWriteJson(DEMO_CHAT_KEY, seeded);
  return seeded;
}

export const chatService = {
  async fetchMessages(channel = '#general') {
    const ch = normalizeChannel(channel);
    const client = await getSupabaseClient();
    if (!client) {
      return getDemoMessagesFromStorage()
        .filter((m) => normalizeChannel(m.channel) === ch)
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }

    const { data, error } = await client
      .from('chat_messages')
      .select('id, channel, user_id, sender_name, sender_email, sender_role, body, created_at')
      .eq('channel', ch)
      .order('created_at', { ascending: true })
      .limit(200);
    if (error) throw error;
    return data || [];
  },

  async sendMessage({ channel = '#general', body, user }) {
    if (!user || !VALID_ROLES.has(user.role)) {
      throw new Error('Please sign in with a valid Student, Lecturer, or Admin account to send messages.');
    }
    const trimmed = String(body || '').trim();
    if (!trimmed) {
      throw new Error('Message cannot be empty.');
    }

    const ch = normalizeChannel(channel);
    const dbRole = user.role === 'member' ? 'student' : user.role;
    const senderName = user.name || user.full_name || user.email || 'NSI Member';
    const senderEmail = user.email || '';

    const client = await getSupabaseClient();
    if (!client) {
      const messages = getDemoMessagesFromStorage();
      const created = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        channel: ch,
        user_id: user.id || null,
        sender_name: senderName,
        sender_email: senderEmail,
        sender_role: dbRole,
        body: trimmed,
        created_at: new Date().toISOString(),
      };
      messages.push(created);
      safeWriteJson(DEMO_CHAT_KEY, messages);
      return created;
    }

    const { data, error } = await client
      .from('chat_messages')
      .insert({
        channel: ch,
        user_id: user.id || null,
        sender_name: senderName,
        sender_email: senderEmail,
        sender_role: dbRole,
        body: trimmed,
      })
      .select('id, channel, user_id, sender_name, sender_email, sender_role, body, created_at')
      .single();
    if (error) throw error;
    return data;
  },

  async deleteMessage(id, user) {
    if (user?.role !== 'admin') {
      throw new Error('Admin access required to delete messages.');
    }

    const client = await getSupabaseClient();
    if (!client) {
      const messages = getDemoMessagesFromStorage();
      const next = messages.filter((m) => m.id !== id);
      safeWriteJson(DEMO_CHAT_KEY, next);
      return true;
    }

    const { error } = await client
      .from('chat_messages')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },

  subscribeMessages(channel = '#general', onInsert) {
    if (!isSupabaseConfigured() || typeof onInsert !== 'function') {
      return () => {};
    }

    const ch = normalizeChannel(channel);
    let cancelled = false;
    let activeChannel = null;
    let activeClient = null;

    getSupabaseClient()
      .then((client) => {
        if (!client || cancelled) return;
        activeClient = client;
        activeChannel = client
          .channel(`chat:${ch}:${Date.now()}`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'chat_messages',
              filter: `channel=eq.${ch}`,
            },
            (payload) => {
              if (!cancelled && payload?.new) {
                onInsert(payload.new);
              }
            }
          )
          .subscribe();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (activeClient && activeChannel) {
        activeClient.removeChannel(activeChannel);
      }
    };
  },
};
