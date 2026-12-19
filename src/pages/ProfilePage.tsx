import { Calendar, CheckCircle2, Eye, EyeOff, KeyRound, Mail, Pencil, Upload } from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { MagneticButton } from '../components/MagneticButton';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { ErrorFeedbackCard } from '../components/StateFeedback';
import { UserAvatar } from '../components/UserAvatar';
import {
  changeUserPassword,
  evaluatePasswordStrength,
  fetchAccountProfile,
  FlaskApiError,
  updateUserProfile
} from '../services/authApi';
import { FLASK_API_BASE_URL } from '../services/flaskApi';
import { AuthSession, UserProfile } from '../types/cyber';

interface ProfilePageProps {
  session: AuthSession;
  onUpdateSession: (next: AuthSession) => void;
  onSessionExpired?: () => void;
}

const AVATAR_PRESETS: { id: UserProfile['avatarPreset']; label: string }[] = [
  { id: 'shield-cyan', label: 'Cyan Shield' },
  { id: 'orbit-blue', label: 'Electric Blue' },
  { id: 'node-violet', label: 'Violet Node' },
  { id: 'matrix-emerald', label: 'Emerald Matrix' }
];

export function ProfilePage({ session, onUpdateSession, onSessionExpired }: ProfilePageProps) {
  const { user } = session;

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [roleLabel, setRoleLabel] = useState(user.roleLabel);
  const [avatarPreset, setAvatarPreset] = useState<UserProfile['avatarPreset']>(user.avatarPreset);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user.avatarUrl);

  const [profileLoading, setProfileLoading] = useState(Boolean(FLASK_API_BASE_URL));
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Change Password State (never persisted to storage)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const loadLatestProfile = useCallback(async () => {
    if (!FLASK_API_BASE_URL) {
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    setProfileLoadError(null);
    try {
      const freshSession = await fetchAccountProfile(session);
      onUpdateSession(freshSession);
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired();
        return;
      }
      setProfileLoadError(
        err instanceof Error ? err.message : 'Unable to retrieve profile from Flask.'
      );
    } finally {
      setProfileLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadLatestProfile();
  }, [loadLatestProfile]);

  useEffect(() => {
    if (!editing) {
      setFullName(user.fullName);
      setEmail(user.email);
      setRoleLabel(user.roleLabel);
      setAvatarPreset(user.avatarPreset);
      setAvatarUrl(user.avatarUrl);
    }
  }, [editing, user.avatarPreset, user.avatarUrl, user.email, user.fullName, user.roleLabel]);

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileError('Please select a valid PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setProfileError('Profile image must be smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        setProfileError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError('Enter a valid email address.');
      return;
    }

    setProfileError(null);
    setProfileSuccess(null);
    setProfileSaving(true);

    try {
      const updated = await updateUserProfile(session, {
        fullName,
        email,
        roleLabel,
        avatarPreset,
        avatarUrl
      });
      onUpdateSession(updated);
      setEditing(false);
      setProfileSuccess('Profile details updated in SQLite.');
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401 && onSessionExpired) {
        onSessionExpired();
        return;
      }
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (currentPassword.length < 6) {
      setPwError('Enter your current password (minimum 6 characters).');
      return;
    }
    const strength = evaluatePasswordStrength(newPassword);
    if (newPassword.length < 8 || strength.score < 2) {
      setPwError('New password must be at least 8 characters and Fair or stronger.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setPwError(null);
    setPwSuccess(null);
    setPwSaving(true);

    try {
      const msg = await changeUserPassword(session, {
        currentPassword,
        newPassword
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwSuccess(msg);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Password update failed.');
    } finally {
      setPwSaving(false);
    }
  };

  const createdFormatted = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            User Profile
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your avatar, personal identity details, and account password.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing((v) => !v);
            setProfileError(null);
            setProfileSuccess(null);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-cyan-400/50 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Pencil className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
          {editing ? 'Cancel Editing' : 'Edit Profile'}
        </button>
      </div>

      {/* Profile Overview / Edit Card */}
      <section className="glass-panel rounded-xl p-6 space-y-6 glow-border">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-slate-800/80 pb-6">
          <UserAvatar
            user={{ fullName, avatarPreset, avatarUrl }}
            size="lg"
          />

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-cyan-400">{user.id}</span>
              <span aria-hidden="true">·</span>
              <span>
                {session.mode === 'flask-session' ? 'Flask Authenticated' : 'Frontend Preview Session'}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-white truncate">{user.fullName}</h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                {user.email}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                Joined {createdFormatted}
              </span>
            </div>
          </div>
        </div>

        {profileLoading && (
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-cyan-300 flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
            <span>Loading latest profile details from Flask...</span>
          </div>
        )}

        {profileLoadError && (
          <ErrorFeedbackCard
            title="Profile Retrieval Failed"
            message={profileLoadError}
            retryLabel="Retry"
            onRetry={() => void loadLatestProfile()}
            onDismiss={() => setProfileLoadError(null)}
          />
        )}

        {profileSuccess && (
          <div className="p-3.5 rounded-lg bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {profileError && (
          <ErrorFeedbackCard
            title="Profile Update Failed"
            message={profileError}
            onDismiss={() => setProfileError(null)}
          />
        )}

        {editing ? (
          <form onSubmit={handleSaveProfile} noValidate className="space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-300">Avatar Appearance</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAvatarPreset(preset.id);
                      setAvatarUrl(undefined);
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      avatarPreset === preset.id && !avatarUrl
                        ? 'bg-blue-600/20 border-cyan-400 text-cyan-200'
                        : 'bg-[#050812] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-cyan-400/50 text-xs text-slate-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="prof-name" className="block text-xs font-medium text-slate-300">
                  Full name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-email" className="block text-xs font-medium text-slate-300">
                  Email address
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-role" className="block text-xs font-medium text-slate-300">
                  Role / Team Label
                </label>
                <input
                  id="prof-role"
                  type="text"
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setFullName(user.fullName);
                  setEmail(user.email);
                  setRoleLabel(user.roleLabel);
                  setAvatarPreset(user.avatarPreset);
                  setAvatarUrl(user.avatarUrl);
                }}
                className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <MagneticButton
                type="submit"
                variant="primary"
                disabled={profileSaving}
                className="px-5 py-2 text-xs font-semibold"
              >
                {profileSaving ? 'Saving...' : 'Save Changes'}
              </MagneticButton>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="text-xs text-slate-400">Full Name</p>
              <p className="text-slate-100 font-medium mt-1">{user.fullName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Email Address</p>
              <p className="text-slate-100 font-medium mt-1 break-all">{user.email}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Role</p>
              <p className="text-slate-100 font-medium mt-1">{user.roleLabel}</p>
            </div>
          </div>
        )}
      </section>

      {/* Change Password Card */}
      <section className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <KeyRound className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Change Password</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Update your account credentials. Passwords are sent directly to Flask and never cached in local storage.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} noValidate className="space-y-4 max-w-xl">
          <div className="space-y-1.5">
            <label htmlFor="pw-current" className="block text-xs font-medium text-slate-300">
              Current password
            </label>
            <div className="relative">
              <input
                id="pw-current"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-slate-400 hover:text-white cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pw-new" className="block text-xs font-medium text-slate-300">
              New password
            </label>
            <div className="relative">
              <input
                id="pw-new"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new strong password"
                className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-slate-400 hover:text-white cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthMeter password={newPassword} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pw-confirm" className="block text-xs font-medium text-slate-300">
              Confirm new password
            </label>
            <input
              id="pw-confirm"
              type={showNew ? 'text' : 'password'}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
            />
          </div>

          {pwError && (
            <p className="text-xs text-rose-400" role="alert">
              {pwError}
            </p>
          )}

          {pwSuccess && (
            <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{pwSuccess}</span>
            </div>
          )}

          <MagneticButton
            type="submit"
            variant="primary"
            disabled={pwSaving}
            className="px-5 py-2.5 text-xs font-semibold"
          >
            {pwSaving ? 'Updating...' : 'Update Password'}
          </MagneticButton>
        </form>
      </section>
    </div>
  );
}
