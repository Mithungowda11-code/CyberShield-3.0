import { AuthSession, NotificationPreferences, UserProfile } from '../types/cyber';
import { FLASK_API_BASE_URL, FlaskApiError, flaskRequest } from './flaskApi';

export { FlaskApiError };

/**
 * CyberShield Authentication & Account API Client
 * ------------------------------------------------
 * Integrates with the Python Flask + SQLite REST API when VITE_FLASK_API_BASE_URL
 * is configured.
 *
 * Security Rules Enforced on Frontend:
 * 1. Passwords are NEVER stored in localStorage, sessionStorage, or persisted state.
 * 2. When VITE_FLASK_API_BASE_URL is configured, ALL auth and account requests use
 *    `credentials: 'include'` so Flask manages HttpOnly session cookies, and
 *    frontend preview fallbacks are completely disabled.
 */

const PREVIEW_PROFILE_KEY = 'cybershield_preview_session_v1';
const REMEMBERED_EMAIL_KEY = 'cybershield_remembered_email_v1';

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
}

export interface UpdateProfilePayload {
  fullName: string;
  email: string;
  roleLabel: string;
  avatarPreset: UserProfile['avatarPreset'];
  avatarUrl?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too Short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    length: boolean;
    mixedCase: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    length: password.length >= 8,
    mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };

  if (password.length < 6) {
    return { score: 0, label: 'Too Short', checks };
  }

  const passed = Object.values(checks).filter(Boolean).length;
  if (passed <= 1) return { score: 1, label: 'Weak', checks };
  if (passed === 2) return { score: 2, label: 'Fair', checks };
  if (passed === 3) return { score: 3, label: 'Good', checks };
  return { score: 4, label: 'Strong', checks };
}

export function getRememberedEmail(): string {
  try {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

function clearPreviewStorage() {
  try {
    sessionStorage.removeItem(PREVIEW_PROFILE_KEY);
    localStorage.removeItem(PREVIEW_PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function restorePreviewSession(): AuthSession | null {
  // Never restore preview sessions when the real Flask backend is configured.
  if (FLASK_API_BASE_URL) {
    clearPreviewStorage();
    return null;
  }

  try {
    const raw =
      sessionStorage.getItem(PREVIEW_PROFILE_KEY) ||
      localStorage.getItem(PREVIEW_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed && parsed.user && parsed.user.email) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function persistPreviewSession(session: AuthSession | null, rememberMe: boolean) {
  if (FLASK_API_BASE_URL) {
    clearPreviewStorage();
    return;
  }

  try {
    clearPreviewStorage();
    if (!session) return;

    // Never store passwords—only non-sensitive UI preview metadata
    const sanitized: AuthSession = {
      user: { ...session.user },
      mode: session.mode,
      authenticatedAt: session.authenticatedAt
    };

    if (rememberMe) {
      localStorage.setItem(PREVIEW_PROFILE_KEY, JSON.stringify(sanitized));
    } else {
      sessionStorage.setItem(PREVIEW_PROFILE_KEY, JSON.stringify(sanitized));
    }
  } catch {
    // ignore storage errors
  }
}

async function flaskFetch<T>(path: string, init: RequestInit): Promise<T> {
  return flaskRequest<T>(path, init);
}

export async function fetchFlaskSession(): Promise<{
  session: AuthSession | null;
  error?: string;
}> {
  if (!FLASK_API_BASE_URL) {
    return { session: null };
  }

  try {
    const data = await flaskFetch<{ user: UserProfile }>('/auth/me', { method: 'GET' });
    if (data && data.user) {
      return {
        session: {
          user: data.user,
          mode: 'flask-session',
          authenticatedAt: new Date().toISOString()
        }
      };
    }
    return { session: null };
  } catch (err) {
    if (err instanceof FlaskApiError && err.status === 401) {
      return { session: null };
    }
    return {
      session: null,
      error: err instanceof Error ? err.message : 'Unable to verify authentication session.'
    };
  }
}

export async function fetchAccountProfile(currentSession: AuthSession): Promise<AuthSession> {
  if (FLASK_API_BASE_URL) {
    const data = await flaskFetch<{ user: UserProfile }>('/account/profile', {
      method: 'GET'
    });
    return {
      ...currentSession,
      user: data.user,
      mode: 'flask-session'
    };
  }

  return currentSession;
}

export async function loginUser(payload: LoginPayload): Promise<AuthSession> {
  if (payload.rememberMe) {
    try {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, payload.email.trim());
    } catch {
      // ignore
    }
  } else {
    try {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    } catch {
      // ignore
    }
  }

  if (FLASK_API_BASE_URL) {
    clearPreviewStorage();
    const data = await flaskFetch<{ user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password,
        remember_me: payload.rememberMe
      })
    });
    return {
      user: data.user,
      mode: 'flask-session',
      authenticatedAt: new Date().toISOString()
    };
  }

  // Frontend Preview Mode (only active when VITE_FLASK_API_BASE_URL is unset)
  await delay(600);

  if (payload.email.trim().toLowerCase() === 'error@cybershield.test') {
    throw new Error('Invalid email or password (simulated authentication error).');
  }

  const namePart = payload.email.split('@')[0].replace(/[._-]+/g, ' ');
  const displayName =
    namePart
      .split(' ')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'Security Learner';

  const existing = restorePreviewSession();
  const user: UserProfile =
    existing && existing.user.email.toLowerCase() === payload.email.trim().toLowerCase()
      ? existing.user
      : {
          id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
          fullName: displayName,
          email: payload.email.trim(),
          avatarPreset: 'shield-cyan',
          createdAt: '2026-10-18T09:30:00Z',
          roleLabel: 'Security Awareness Member',
          twoFactorEnabled: false,
          notifications: {
            phishingAlerts: true,
            digitalArrestBulletins: true,
            weeklyDigest: true,
            quizReminders: false
          }
        };

  const session: AuthSession = {
    user,
    mode: 'frontend-preview',
    authenticatedAt: new Date().toISOString()
  };

  persistPreviewSession(session, payload.rememberMe);
  return session;
}

export async function registerUser(payload: RegisterPayload): Promise<AuthSession> {
  if (FLASK_API_BASE_URL) {
    clearPreviewStorage();
    const data = await flaskFetch<{ user: UserProfile }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: payload.fullName.trim(),
        email: payload.email.trim(),
        password: payload.password,
        accepted_terms: payload.acceptedTerms
      })
    });
    return {
      user: data.user,
      mode: 'flask-session',
      authenticatedAt: new Date().toISOString()
    };
  }

  await delay(650);

  const session: AuthSession = {
    user: {
      id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      avatarPreset: 'orbit-blue',
      createdAt: new Date().toISOString(),
      roleLabel: 'Security Awareness Member',
      twoFactorEnabled: false,
      notifications: {
        phishingAlerts: true,
        digitalArrestBulletins: true,
        weeklyDigest: true,
        quizReminders: true
      }
    },
    mode: 'frontend-preview',
    authenticatedAt: new Date().toISOString()
  };

  persistPreviewSession(session, false);
  return session;
}

export async function requestPasswordReset(email: string): Promise<string> {
  if (FLASK_API_BASE_URL) {
    const data = await flaskFetch<{ message?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim() })
    });
    return data.message || 'Password reset instructions dispatched if the account exists.';
  }

  await delay(500);
  return `Frontend preview: When connected to Flask, a reset link will be sent to ${email.trim()}.`;
}

export async function updateUserProfile(
  currentSession: AuthSession,
  updates: UpdateProfilePayload
): Promise<AuthSession> {
  if (FLASK_API_BASE_URL) {
    const data = await flaskFetch<{ user: UserProfile }>('/account/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        full_name: updates.fullName.trim(),
        email: updates.email.trim(),
        role_label: updates.roleLabel.trim(),
        avatar_preset: updates.avatarPreset,
        avatar_url: updates.avatarUrl ?? null
      })
    });
    return { ...currentSession, mode: 'flask-session', user: data.user };
  }

  await delay(450);
  const nextSession: AuthSession = {
    ...currentSession,
    user: {
      ...currentSession.user,
      fullName: updates.fullName.trim(),
      email: updates.email.trim(),
      roleLabel: updates.roleLabel.trim() || 'Security Awareness Member',
      avatarPreset: updates.avatarPreset,
      avatarUrl: updates.avatarUrl
    }
  };
  const persistedInLocal = Boolean(localStorage.getItem(PREVIEW_PROFILE_KEY));
  persistPreviewSession(nextSession, persistedInLocal);
  return nextSession;
}

export async function changeUserPassword(
  _currentSession: AuthSession,
  payload: ChangePasswordPayload
): Promise<string> {
  if (FLASK_API_BASE_URL) {
    const data = await flaskFetch<{ message?: string }>('/account/change-password', {
      method: 'POST',
      body: JSON.stringify({
        current_password: payload.currentPassword,
        new_password: payload.newPassword
      })
    });
    return data.message || 'Password updated successfully.';
  }

  await delay(500);
  return 'Password change validated in frontend preview (no password stored locally; connect Flask API to persist password hashes in SQLite).';
}

export async function updateAccountPreferences(
  currentSession: AuthSession,
  notifications: NotificationPreferences,
  twoFactorEnabled: boolean
): Promise<AuthSession> {
  if (FLASK_API_BASE_URL) {
    const data = await flaskFetch<{ user: UserProfile }>('/account/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        notifications,
        two_factor_enabled: twoFactorEnabled
      })
    });
    return { ...currentSession, mode: 'flask-session', user: data.user };
  }

  await delay(350);
  const nextSession: AuthSession = {
    ...currentSession,
    user: {
      ...currentSession.user,
      notifications,
      twoFactorEnabled
    }
  };
  const persistedInLocal = Boolean(localStorage.getItem(PREVIEW_PROFILE_KEY));
  persistPreviewSession(nextSession, persistedInLocal);
  return nextSession;
}

export async function logoutUser(_currentSession: AuthSession | null): Promise<void> {
  try {
    if (FLASK_API_BASE_URL) {
      await flaskFetch<{ message?: string }>('/auth/logout', { method: 'POST' });
    }
  } finally {
    clearPreviewStorage();
  }
}

export async function deleteUserAccount(_currentSession: AuthSession): Promise<void> {
  if (FLASK_API_BASE_URL) {
    await flaskFetch<{ message?: string }>('/account', { method: 'DELETE' });
  } else {
    await delay(500);
  }
  clearPreviewStorage();
}
