import { isSupabaseConfigured } from '../config.js';
import { authService } from '../supabase-client.js';

const VALID_MODAL_ROLES = new Set(['student', 'lecturer', 'admin']);
const VALID_MODES = new Set(['signin', 'signup']);

const AUTH_COPY = {
  en: {
    roles: { student: 'Student', lecturer: 'Lecturer', admin: 'Admin' },
    modes: { signin: 'Sign In', signup: 'Sign Up' },
    submitSignin: 'Sign In',
    submitSignup: 'Create Account',
    submitting: 'Please wait...',
    googleBtn: 'Continue with Google',
    quickLabels: {
      student: 'Student Preview',
      lecturer: 'Lecturer Preview',
      admin: 'Admin Preview',
    },
    roleHints: {
      student: 'Students can sign in or register with their cohort batch (Mansoura, Qaysar, Adraa, Ihtiyat).',
      lecturer: 'FPBU USIM lecturers can sign in or sign up to participate in academic discussions.',
      admin: 'NSI Committee Admins: sign in with your promoted admin account.',
    },
    signupConfirm: 'Account created! Please check your email inbox to confirm your address before signing in.',
    signedInToast: (name, role) => `Signed in as ${name} (${role})`,
    signedOutToast: 'Signed out.',
    previewSwitched: (role) => `Preview mode switched to ${role.toUpperCase()}`,
    signInBtn: 'Sign In / Portal',
  },
  ar: {
    roles: { student: 'طالب', lecturer: 'محاضر', admin: 'مشرف' },
    modes: { signin: 'تسجيل الدخول', signup: 'إنشاء حساب' },
    submitSignin: 'تسجيل الدخول',
    submitSignup: 'إنشاء حساب',
    submitting: 'يرجى الانتظار...',
    googleBtn: 'المتابعة عبر Google',
    quickLabels: {
      student: 'معاينة كطالب',
      lecturer: 'معاينة كمحاضر',
      admin: 'معاينة كمشرف',
    },
    roleHints: {
      student: 'يمكن للطلبة تسجيل الدخول أو إنشاء حساب مع تحديد الدفعة (المنصورة، قيصر، عذراء، احتياط).',
      lecturer: 'يمكن لمحاضري كلية الدراسات الإسلامية واللغة العربية تسجيل الدخول للمشاركة في الحوار الأكاديمي.',
      admin: 'مشرفو لجنة النادي: سجّل الدخول بحساب المشرف المعتمد.',
    },
    signupConfirm: 'تم إنشاء الحساب! يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول.',
    signedInToast: (name, role) => `تم تسجيل الدخول: ${name} (${role})`,
    signedOutToast: 'تم تسجيل الخروج.',
    previewSwitched: (role) => `تم التبديل إلى وضع المعاينة: ${role}`,
    signInBtn: 'تسجيل الدخول',
  },
};

let activeCtx = null;
let currentRole = 'student';
let currentMode = 'signin';
let authListenerUnsub = null;

function getCopy(ctx) {
  const lang = ctx?.state?.lang === 'ar' ? 'ar' : 'en';
  return AUTH_COPY[lang];
}

function setFeedback(message, tone = 'info') {
  const box = document.getElementById('auth-feedback');
  if (!box) return;
  box.textContent = message || '';
  box.dataset.tone = tone;
  box.classList.toggle('hidden', !message);
}

function syncModalControls(ctx) {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  const copy = getCopy(ctx);

  modal.querySelectorAll('[data-auth-role]').forEach((btn) => {
    const role = btn.getAttribute('data-auth-role');
    btn.classList.toggle('active', role === currentRole);
    if (copy.roles[role]) {
      btn.textContent = copy.roles[role];
    }
  });

  modal.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    const mode = btn.getAttribute('data-auth-mode');
    btn.classList.toggle('active', mode === currentMode);
    if (copy.modes[mode]) {
      btn.textContent = copy.modes[mode];
    }
  });

  const signupFields = document.getElementById('auth-signup-fields');
  if (signupFields) {
    const isSignup = currentMode === 'signup';
    signupFields.classList.toggle('hidden', !isSignup);
    const fullNameInput = signupFields.querySelector('[name="full_name"]');
    if (fullNameInput) {
      fullNameInput.required = isSignup;
    }
  }

  const submitBtn = modal.querySelector('#auth-form [type="submit"]');
  if (submitBtn && !submitBtn.disabled) {
    submitBtn.textContent = currentMode === 'signup' ? copy.submitSignup : copy.submitSignin;
  }

  const googleBtn = document.getElementById('auth-google-btn');
  if (googleBtn) {
    googleBtn.textContent = copy.googleBtn;
  }

  const demoQuick = document.getElementById('auth-demo-quick');
  if (demoQuick) {
    const live = isSupabaseConfigured();
    demoQuick.classList.toggle('hidden', live);
    const activeRole = ctx?.state?.user?.role || '';
    demoQuick.querySelectorAll('[data-quick-role]').forEach((btn) => {
      const qRole = btn.getAttribute('data-quick-role');
      btn.classList.toggle('active', qRole === activeRole);
      if (copy.quickLabels[qRole]) {
        btn.textContent = copy.quickLabels[qRole];
      }
    });
  }
}

export function renderAuthStatus(ctx) {
  if (ctx) activeCtx = ctx;
  const resolvedCtx = activeCtx;
  if (!resolvedCtx) return;

  const user = resolvedCtx.state?.user || null;
  const copy = getCopy(resolvedCtx);

  const userPill = document.getElementById('user-pill');
  const badge = document.getElementById('user-badge');
  const signInBox = document.getElementById('google-signin-container');
  const openModalBtn = document.getElementById('open-auth-modal-btn');

  if (user) {
    userPill?.classList.remove('hidden');
    signInBox?.classList.add('hidden');
    openModalBtn?.classList.add('hidden');
    if (badge) {
      const roleLabel = String(user.role || 'student').toUpperCase();
      const displayName = user.name || user.full_name || user.email || 'Member';
      badge.textContent = `${displayName} · ${roleLabel}`;
    }
  } else {
    userPill?.classList.add('hidden');
    signInBox?.classList.remove('hidden');
    if (openModalBtn) {
      openModalBtn.classList.remove('hidden');
      openModalBtn.textContent = copy.signInBtn;
    }
  }

  const navAdminLink = document.getElementById('nav-admin-link');
  if (navAdminLink) {
    navAdminLink.classList.toggle('hidden', user?.role !== 'admin');
  }

  syncModalControls(resolvedCtx);
}

export function openAuthModal(defaultRole = 'student') {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;

  currentRole = VALID_MODAL_ROLES.has(defaultRole) ? defaultRole : 'student';
  syncModalControls(activeCtx);

  const copy = getCopy(activeCtx);
  setFeedback(copy.roleHints[currentRole] || '', 'info');

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');

  const emailInput = modal.querySelector('#auth-form [name="email"]');
  if (emailInput) {
    setTimeout(() => emailInput.focus(), 40);
  }
}

export function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

export function initAuthUI(ctx) {
  activeCtx = ctx;

  if (!authListenerUnsub) {
    authListenerUnsub = authService.onAuthStateChange((user) => {
      if (!activeCtx) return;
      activeCtx.state.user = user || null;
      renderAuthStatus(activeCtx);
      activeCtx.onDataChanged?.({ user: activeCtx.state.user });
    });
  }

  const openModalBtn = document.getElementById('open-auth-modal-btn');
  if (openModalBtn && openModalBtn.dataset.authBound !== '1') {
    openModalBtn.dataset.authBound = '1';
    openModalBtn.addEventListener('click', () => openAuthModal('student'));
  }

  const modal = document.getElementById('auth-modal');
  if (!modal) {
    renderAuthStatus(ctx);
    return;
  }

  if (modal.dataset.authBound !== '1') {
    modal.dataset.authBound = '1';

    document.getElementById('close-auth-modal')?.addEventListener('click', () => {
      closeAuthModal();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAuthModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeAuthModal();
      }
    });

    modal.querySelectorAll('[data-auth-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-auth-role');
        if (!VALID_MODAL_ROLES.has(role)) return;
        currentRole = role;
        syncModalControls(activeCtx);
        const copy = getCopy(activeCtx);
        setFeedback(copy.roleHints[currentRole] || '', 'info');
      });
    });

    modal.querySelectorAll('[data-auth-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-auth-mode');
        if (!VALID_MODES.has(mode)) return;
        currentMode = mode;
        syncModalControls(activeCtx);
        const copy = getCopy(activeCtx);
        setFeedback(copy.roleHints[currentRole] || '', 'info');
      });
    });

    const form = document.getElementById('auth-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const copy = getCopy(activeCtx);
      const submitBtn = form.querySelector('[type="submit"]');
      const fd = new FormData(form);
      const email = String(fd.get('email') || '').trim();
      const password = String(fd.get('password') || '');
      const fullName = String(fd.get('full_name') || '').trim();
      const batch = String(fd.get('batch') || '').trim();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = copy.submitting;
      }
      setFeedback('', 'info');

      try {
        if (currentMode === 'signup') {
          const res = await authService.signUp({
            email,
            password,
            fullName,
            role: currentRole,
            batch,
          });
          if (res?.needsEmailConfirmation) {
            setFeedback(copy.signupConfirm, 'success');
            activeCtx?.showToast?.(copy.signupConfirm);
          } else if (res?.user) {
            if (activeCtx) {
              activeCtx.state.user = res.user;
              renderAuthStatus(activeCtx);
              activeCtx.showToast?.(copy.signedInToast(res.user.name, res.user.role));
              activeCtx.onDataChanged?.({ user: res.user });
            }
            form.reset();
            closeAuthModal();
          }
        } else {
          const user = await authService.signInWithPassword(email, password);
          if (activeCtx) {
            activeCtx.state.user = user;
            renderAuthStatus(activeCtx);
            if (user) {
              activeCtx.showToast?.(copy.signedInToast(user.name, user.role));
            }
            activeCtx.onDataChanged?.({ user });
          }
          form.reset();
          closeAuthModal();
        }
      } catch (err) {
        const msg = err?.message || 'Authentication failed.';
        setFeedback(msg, 'error');
        activeCtx?.showToast?.(msg);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = currentMode === 'signup' ? copy.submitSignup : copy.submitSignin;
        }
      }
    });

    document.getElementById('auth-google-btn')?.addEventListener('click', async () => {
      const copy = getCopy(activeCtx);
      try {
        const res = await authService.signInWithGoogle();
        if (!isSupabaseConfigured() && res) {
          if (activeCtx) {
            activeCtx.state.user = res;
            renderAuthStatus(activeCtx);
            activeCtx.showToast?.(copy.signedInToast(res.name, res.role));
            activeCtx.onDataChanged?.({ user: res });
          }
          closeAuthModal();
        }
      } catch (err) {
        const msg = err?.message || 'Google sign-in failed.';
        setFeedback(msg, 'error');
        activeCtx?.showToast?.(msg);
      }
    });

    modal.querySelectorAll('[data-quick-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-quick-role') || 'student';
        const copy = getCopy(activeCtx);
        const user = authService.setDemoAccount(role, 'approved');
        if (activeCtx) {
          activeCtx.state.user = user;
          renderAuthStatus(activeCtx);
          activeCtx.showToast?.(copy.previewSwitched(user.role));
          activeCtx.onDataChanged?.({ user });
        }
        closeAuthModal();
      });
    });
  }

  renderAuthStatus(ctx);
}
