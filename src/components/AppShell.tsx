import {
  Activity,
  BookOpen,
  ChevronDown,
  Database,
  GraduationCap,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  PhoneCall,
  Settings,
  Shield,
  Smartphone,
  User,
  X
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { FLASK_API_BASE_URL, FLASK_ENDPOINT_SPEC } from '../services/flaskApi';
import { AuthSession, PageId } from '../types/cyber';
import { CursorSpotlight } from './CursorSpotlight';
import { AmbientNetworkCanvas } from './three/AmbientNetworkCanvas';
import { UserAvatar } from './UserAvatar';

interface AppShellProps {
  currentPage: PageId;
  session: AuthSession;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  children: ReactNode;
}

const PAGE_LABELS: Record<PageId, string> = {
  landing: 'Home',
  login: 'Login',
  register: 'Create Account',
  dashboard: 'Security Overview',
  phishing: 'Phishing Detection',
  'digital-arrest': 'Digital Arrest Analyzer',
  'malicious-apps': 'Malicious App Checker',
  'risk-analysis': 'Risk Analysis',
  awareness: 'Awareness Center',
  quiz: 'Interactive Quiz',
  history: 'Scan History',
  profile: 'User Profile',
  settings: 'Account Settings'
};

interface NavGroup {
  label: string;
  items: { id: PageId; label: string; icon: typeof LayoutDashboard }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'risk-analysis', label: 'Risk Analysis', icon: Activity }
    ]
  },
  {
    label: 'Threat Analyzers',
    items: [
      { id: 'phishing', label: 'Phishing Detection', icon: Link2 },
      { id: 'digital-arrest', label: 'Digital Arrest Scam', icon: PhoneCall },
      { id: 'malicious-apps', label: 'Malicious App Checker', icon: Smartphone }
    ]
  },
  {
    label: 'Training & Logs',
    items: [
      { id: 'awareness', label: 'Awareness Center', icon: BookOpen },
      { id: 'quiz', label: 'Interactive Quiz', icon: GraduationCap },
      { id: 'history', label: 'Scan History', icon: History }
    ]
  },
  {
    label: 'Account',
    items: [
      { id: 'profile', label: 'Profile', icon: User },
      { id: 'settings', label: 'Settings', icon: Settings }
    ]
  }
];

export function AppShell({
  currentPage,
  session,
  onNavigate,
  onLogout,
  children
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAvatarMenuOpen(false);
        setApiModalOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setAvatarMenuOpen(false);
  };

  return (
    <div className="min-h-screen cyber-canvas-bg text-slate-100 flex relative">
      <AmbientNetworkCanvas className="fixed inset-0 w-full h-full opacity-25 z-0" nodeCount={22} />
      <CursorSpotlight />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-800/80 bg-[#070B17]/88 backdrop-blur-md sticky top-0 h-screen z-20">
        <div className="h-16 px-6 flex items-center border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNav('landing')}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shield className="w-5 h-5 text-cyan-400 shrink-0" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              CyberShield
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Workspace navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-xs font-medium text-slate-400 mb-2">{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      active
                        ? 'text-cyan-200'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="sidebar-active-pill"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 380, damping: 32 }
                        }
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600/25 via-cyan-500/15 to-violet-600/15 border border-cyan-400/45 shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`relative z-10 w-4 h-4 shrink-0 ${
                        active ? 'text-cyan-400' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="relative z-10 truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setApiModalOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Database className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {FLASK_API_BASE_URL ? 'Flask API Connected' : 'Flask + SQLite Contract'}
              </span>
            </span>
            <span className="text-cyan-400 font-medium shrink-0">View</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#070B17] border-r border-slate-800 flex flex-col h-full z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <button
                type="button"
                onClick={() => handleNav('landing')}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <Shield className="w-5 h-5 text-cyan-400" aria-hidden="true" />
                <span className="font-display text-lg font-bold text-white">CyberShield</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <p className="px-3 text-xs font-medium text-slate-400 mb-1.5">{group.label}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-600/20 text-cyan-300 border border-cyan-500/35'
                            : 'text-slate-300 hover:bg-slate-800/60 border border-transparent'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setApiModalOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 cursor-pointer"
              >
                <span>Flask + SQLite Contract</span>
                <span className="text-cyan-400">View</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Log Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="h-16 px-4 sm:px-8 border-b border-slate-800/80 bg-[#060914]/82 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 -ml-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleNav('landing')}
                className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                CyberShield
              </button>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-100 truncate">
                {PAGE_LABELS[currentPage]}
              </span>
            </div>
          </div>

          {/* Top-Right User Avatar & Dropdown */}
          <div className="relative shrink-0" ref={avatarMenuRef}>
            <button
              type="button"
              onClick={() => setAvatarMenuOpen((v) => !v)}
              aria-expanded={avatarMenuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
              className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl border border-slate-800/90 bg-slate-900/70 hover:border-cyan-400/50 transition-colors cursor-pointer min-h-[40px]"
            >
              <UserAvatar user={session.user} size="sm" />
              <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[140px] truncate">
                {session.user.fullName}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  avatarMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {avatarMenuOpen && (
              <div
                role="menu"
                aria-label="User account menu"
                className="absolute right-0 mt-2 w-64 glass-panel rounded-xl py-2 shadow-2xl border border-slate-700/80 z-50"
              >
                <div className="px-4 py-2.5 border-b border-slate-800/80 space-y-0.5">
                  <p className="text-sm font-semibold text-white truncate">
                    {session.user.fullName}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{session.user.email}</p>
                  <p className="text-[11px] text-cyan-400 pt-0.5">
                    {session.mode === 'flask-session'
                      ? 'Flask Authenticated'
                      : 'Frontend Preview Session'}
                  </p>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav('profile')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-slate-800/70 hover:text-white flex items-center gap-2.5 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                    Profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav('settings')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-slate-800/70 hover:text-white flex items-center gap-2.5 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                    Settings
                  </button>
                </div>

                <div className="pt-1 border-t border-slate-800/80">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAvatarMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-rose-300 hover:bg-rose-950/30 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-7 max-w-[1240px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, filter: 'blur(5px)' }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, filter: 'blur(0px)' }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, filter: 'blur(4px)' }
              }
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Flask + SQLite Integration Contract Modal */}
      {apiModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-labelledby="flask-modal-title"
        >
          <div className="glass-panel rounded-xl max-w-2xl w-full p-6 space-y-5 glow-border max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="flask-modal-title" className="text-lg font-semibold text-white">
                  Planned Python Flask & SQLite Integration
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Frontend API clients in <code className="text-cyan-300">src/services/flaskApi.ts</code> &{' '}
                  <code className="text-cyan-300">src/services/authApi.ts</code> route to Flask when{' '}
                  <code className="text-cyan-300">VITE_FLASK_API_BASE_URL</code> is configured.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApiModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Method</th>
                    <th className="py-2.5 px-3 font-medium">Endpoint</th>
                    <th className="py-2.5 px-3 font-medium">SQLite / Handler Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {FLASK_ENDPOINT_SPEC.map((ep) => (
                    <tr key={ep.path} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 font-mono text-cyan-400">{ep.method}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-200">{ep.path}</td>
                      <td className="py-2.5 px-3 text-slate-400">{ep.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setApiModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer"
              >
                Close Reference
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
