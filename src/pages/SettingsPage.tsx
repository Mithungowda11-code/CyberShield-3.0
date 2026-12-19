import { Bell, CheckCircle2, LogOut, ShieldCheck, Trash2, User, X } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { MagneticButton } from '../components/MagneticButton';
import { ErrorFeedbackCard } from '../components/StateFeedback';
import {
  deleteUserAccount,
  fetchAccountProfile,
  FlaskApiError,
  updateAccountPreferences,
  updateUserProfile
} from '../services/authApi';
import { FLASK_API_BASE_URL } from '../services/flaskApi';
import { AuthSession, NotificationPreferences, PageId } from '../types/cyber';

interface SettingsPageProps {
  session: AuthSession;
  onUpdateSession: (next: AuthSession) => void;
  onLogout: () => void;
  onAccountDeleted: () => void;
  onSessionExpired?: () => void;
  onNavigate: (page: PageId) => void;
}

export function SettingsPage({
  session,
  onUpdateSession,
  onLogout,
  onAccountDeleted,
  onSessionExpired,
  onNavigate
}: SettingsPageProps) {
  const { user } = session;

  const [settingsLoading, setSettingsLoading] = useState(Boolean(FLASK_API_BASE_URL));
  const [settingsLoadError, setSettingsLoadError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [roleLabel, setRoleLabel] = useState(user.roleLabel);
  const [personalSaving, setPersonalSaving] = useState(false);
  const [personalError, setPersonalError] = useState<string | null>(null);
  const [personalSuccess, setPersonalSuccess] = useState<string | null>(null);

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user.twoFactorEnabled);
  const [notifications, setNotifications] = useState<NotificationPreferences>(user.notifications);
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefError, setPrefError] = useState<string | null>(null);
  const [prefSuccess, setPrefSuccess] = useState<string | null>(null);

  // Delete Account confirmation modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAccountSettings = useCallback(async () => {
    if (!FLASK_API_BASE_URL) {
      setSettingsLoading(false);
      return;
    }
    setSettingsLoading(true);
    setSettingsLoadError(null);
    try {
      const fresh = await fetchAccountProfile(session);
      onUpdateSession(fresh);
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired();
        return;
      }
      setSettingsLoadError(
        err instanceof Error ? err.message : 'Unable to retrieve account settings from Flask.'
      );
    } finally {
      setSettingsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadAccountSettings();
  }, [loadAccountSettings]);

  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email);
    setRoleLabel(user.roleLabel);
    setTwoFactorEnabled(user.twoFactorEnabled);
    setNotifications(user.notifications);
  }, [user.email, user.fullName, user.notifications, user.roleLabel, user.twoFactorEnabled]);

  useEffect(() => {
    if (!deleteModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) setDeleteModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteModalOpen, deleting]);

  const handleSavePersonal = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setPersonalError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setPersonalError('Enter a valid email address.');
      return;
    }
    setPersonalError(null);
    setPersonalSuccess(null);
    setPersonalSaving(true);
    try {
      const next = await updateUserProfile(session, {
        fullName,
        email,
        roleLabel,
        avatarPreset: user.avatarPreset,
        avatarUrl: user.avatarUrl
      });
      onUpdateSession(next);
      setPersonalSuccess('Personal information saved.');
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired();
        return;
      }
      setPersonalError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setPersonalSaving(false);
    }
  };

  const handleSavePreferences = async () => {
    setPrefSaving(true);
    setPrefError(null);
    setPrefSuccess(null);
    try {
      const next = await updateAccountPreferences(session, notifications, twoFactorEnabled);
      onUpdateSession(next);
      setPrefSuccess('Security & notification preferences updated.');
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired();
        return;
      }
      setPrefError(
        err instanceof Error ? err.message : 'Failed to save security & notification preferences.'
      );
    } finally {
      setPrefSaving(false);
    }
  };

  const handleDeleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (deleteConfirmText.trim() !== 'DELETE') {
      setDeleteError('Type DELETE in uppercase to confirm permanent account removal.');
      return;
    }
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteUserAccount(session);
      setDeleteModalOpen(false);
      onAccountDeleted();
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401 && onSessionExpired) {
        setDeleteModalOpen(false);
        onSessionExpired();
        return;
      }
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete account.');
    } finally {
      setDeleting(false);
    }
  };

  const toggleNotif = (key: keyof NotificationPreferences) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
    setPrefSuccess(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Account Settings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure personal information, security preferences, threat alerts, and session controls.
        </p>
      </div>

      {settingsLoading && (
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-cyan-300 flex items-center gap-2.5">
          <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
          <span>Syncing account settings from Flask...</span>
        </div>
      )}

      {settingsLoadError && (
        <ErrorFeedbackCard
          title="Account Retrieval Failed"
          message={settingsLoadError}
          retryLabel="Retry"
          onRetry={() => void loadAccountSettings()}
          onDismiss={() => setSettingsLoadError(null)}
        />
      )}

      {/* 1. Personal Information */}
      <section className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <User className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Personal Information</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Keep your CyberShield profile identity up to date.
            </p>
          </div>
        </div>

        <form onSubmit={handleSavePersonal} noValidate className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="set-name" className="block text-xs font-medium text-slate-300">
                Full name
              </label>
              <input
                id="set-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-email" className="block text-xs font-medium text-slate-300">
                Email address
              </label>
              <input
                id="set-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-role" className="block text-xs font-medium text-slate-300">
                Role / Organization
              </label>
              <input
                id="set-role"
                type="text"
                value={roleLabel}
                onChange={(e) => setRoleLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              />
            </div>
          </div>

          {personalError && (
            <ErrorFeedbackCard
              title="Update Failed"
              message={personalError}
              onDismiss={() => setPersonalError(null)}
            />
          )}

          {personalSuccess && (
            <p className="text-xs text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {personalSuccess}
            </p>
          )}

          <div className="flex justify-end">
            <MagneticButton
              type="submit"
              variant="primary"
              disabled={personalSaving}
              className="px-5 py-2 text-xs font-semibold"
            >
              {personalSaving ? 'Saving...' : 'Save Personal Info'}
            </MagneticButton>
          </div>
        </form>
      </section>

      {/* 2. Password & Security */}
      <section className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Password & Security</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Active mode: {session.mode === 'flask-session' ? 'Flask Server Session' : 'Frontend Preview Session'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-400/50 text-xs font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            Change Password
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          <div>
            <p className="text-sm font-medium text-slate-100">Two-Factor Verification (TOTP)</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Require an authenticator code during Flask login once server MFA is enabled.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={twoFactorEnabled}
            onClick={() => {
              setTwoFactorEnabled((v) => !v);
              setPrefSuccess(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer shrink-0 ${
              twoFactorEnabled
                ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            {twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      </section>

      {/* 3. Notification Preferences */}
      <section className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <Bell className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Notification Preferences
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Control which cybersecurity awareness alerts and digests are enabled for your account.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-800/80">
          {[
            {
              key: 'phishingAlerts' as const,
              title: 'Phishing Campaign Advisories',
              desc: 'Receive alerts on trending banking and delivery smishing domains.'
            },
            {
              key: 'digitalArrestBulletins' as const,
              title: 'Digital Arrest Scam Bulletins',
              desc: 'Updates on emerging fake law-enforcement video-call coercion tactics.'
            },
            {
              key: 'weeklyDigest' as const,
              title: 'Weekly Risk Summary Digest',
              desc: 'Summary of your demonstration scan activity and top flagged indicators.'
            },
            {
              key: 'quizReminders' as const,
              title: 'Readiness Quiz Reminders',
              desc: 'Periodic prompts to refresh your scenario assessment score.'
            }
          ].map((item) => {
            const active = notifications[item.key];
            return (
              <div key={item.key} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-100">{item.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggleNotif(item.key)}
                  className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-blue-600/25 border-cyan-400/50 text-cyan-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  {active ? 'On' : 'Off'}
                </button>
              </div>
            );
          })}
        </div>

        {prefError && (
          <ErrorFeedbackCard
            title="Preferences Update Failed"
            message={prefError}
            retryLabel="Retry"
            onRetry={() => void handleSavePreferences()}
            onDismiss={() => setPrefError(null)}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          {prefSuccess ? (
            <span className="text-xs text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {prefSuccess}
            </span>
          ) : (
            <span />
          )}
          <MagneticButton
            type="button"
            variant="primary"
            disabled={prefSaving}
            onClick={() => void handleSavePreferences()}
            className="px-5 py-2 text-xs font-semibold"
          >
            {prefSaving ? 'Saving...' : 'Save Preferences'}
          </MagneticButton>
        </div>
      </section>

      {/* 4. Session & Account Termination */}
      <section className="glass-panel rounded-xl p-6 space-y-4 border-rose-500/25">
        <h2 className="font-display text-lg font-semibold text-white">Session & Account Actions</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          <div>
            <p className="text-sm font-medium text-slate-100">Sign Out</p>
            <p className="text-xs text-slate-400">
              End your active CyberShield session on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Log Out
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
          <div>
            <p className="text-sm font-medium text-rose-300">Delete Account</p>
            <p className="text-xs text-slate-400">
              Permanently remove your profile and clear local demonstration preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText('');
              setDeleteError(null);
              setDeleteModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-500/15 border border-rose-500/40 hover:bg-rose-500/25 text-xs font-semibold text-rose-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Delete Account
          </button>
        </div>
      </section>

      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-acct-title"
        >
          <div className="glass-panel rounded-xl max-w-md w-full p-6 space-y-4 border-rose-500/40">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="delete-acct-title" className="font-display text-lg font-semibold text-rose-300">
                  Confirm Account Deletion
                </h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  This action permanently deletes your account session and cannot be undone. Type{' '}
                  <code className="text-rose-300 font-mono">DELETE</code> below to confirm.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close confirmation dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDeleteAccount} className="space-y-4">
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => {
                  setDeleteConfirmText(e.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                placeholder="Type DELETE to confirm"
                aria-label="Type DELETE to confirm account deletion"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-rose-500/40 focus:border-rose-400 text-sm font-mono text-slate-100"
              />

              {deleteError && <p className="text-xs text-rose-400">{deleteError}</p>}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleting}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
