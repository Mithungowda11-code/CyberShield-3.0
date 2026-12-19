import { UserProfile } from '../types/cyber';

interface UserAvatarProps {
  user: Pick<UserProfile, 'fullName' | 'avatarPreset' | 'avatarUrl'>;
  size?: 'sm' | 'md' | 'lg';
}

const PRESET_STYLES: Record<UserProfile['avatarPreset'], string> = {
  'shield-cyan': 'from-cyan-500/35 via-blue-600/40 to-slate-900 border-cyan-400/50 text-cyan-200',
  'orbit-blue': 'from-blue-500/40 via-indigo-600/35 to-slate-900 border-blue-400/50 text-blue-200',
  'node-violet': 'from-violet-500/35 via-blue-700/35 to-slate-900 border-violet-400/50 text-violet-200',
  'matrix-emerald': 'from-emerald-500/30 via-cyan-700/35 to-slate-900 border-emerald-400/50 text-emerald-200'
};

export function UserAvatar({ user, size = 'md' }: UserAvatarProps) {
  const initials = user.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CS';

  const sizeClasses =
    size === 'lg'
      ? 'w-20 h-20 text-xl rounded-2xl'
      : size === 'sm'
        ? 'w-8 h-8 text-xs rounded-lg'
        : 'w-9 h-9 text-xs rounded-lg';

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={`${user.fullName} avatar`}
        referrerPolicy="no-referrer"
        className={`${sizeClasses} object-cover border border-cyan-400/45 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} bg-gradient-to-br ${PRESET_STYLES[user.avatarPreset]} border flex items-center justify-center font-display font-bold tracking-tight shrink-0 select-none`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
