import { CONFIG, isConfigured } from './config.js';

const STORAGE_KEY = 'nsi_session_v1';

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Initializes Google Identity Services Sign-In button if configured,
 * or wires a Demo Google Sign-In flow when in preview mode.
 */
export function initGoogleAuth(onCredential) {
  if (!isConfigured()) {
    return;
  }

  const waitForGIS = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.initialize({
        client_id: CONFIG.GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential) {
            onCredential(response.credential);
          }
        },
      });
      const btnTarget = document.getElementById('google-signin-container');
      if (btnTarget) {
        window.google.accounts.id.renderButton(btnTarget, {
          theme: 'filled_black',
          size: 'medium',
          shape: 'pill',
          text: 'signin_with',
        });
      }
    } else {
      setTimeout(waitForGIS, 250);
    }
  };
  waitForGIS();
}

export function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(base64))));
  } catch {
    return null;
  }
}
