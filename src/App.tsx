/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CustomCyberCursor } from './components/CustomCyberCursor';
import { useCyberStore } from './hooks/useCyberStore';
import { AwarenessCenterPage } from './pages/AwarenessCenterPage';
import { DashboardPage } from './pages/DashboardPage';
import { DigitalArrestPage } from './pages/DigitalArrestPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MaliciousAppsPage } from './pages/MaliciousAppsPage';
import { PhishingPage } from './pages/PhishingPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage } from './pages/QuizPage';
import { RegisterPage } from './pages/RegisterPage';
import { RiskAnalysisPage } from './pages/RiskAnalysisPage';
import { ScanHistoryPage } from './pages/ScanHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { fetchFlaskSession, logoutUser, restorePreviewSession } from './services/authApi';
import { FLASK_API_BASE_URL } from './services/flaskApi';
import { AuthSession, PageId } from './types/cyber';

const VALID_PAGES: PageId[] = [
  'landing',
  'login',
  'register',
  'dashboard',
  'phishing',
  'digital-arrest',
  'malicious-apps',
  'risk-analysis',
  'awareness',
  'quiz',
  'history',
  'profile',
  'settings'
];

const PUBLIC_PAGES: PageId[] = ['landing', 'login', 'register'];

const PROTECTED_LABELS: Partial<Record<PageId, string>> = {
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

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'landing';
}

function updateUrlHash(page: PageId) {
  const nextHash = page === 'landing' ? '' : `#${page}`;
  if (window.location.hash !== nextHash) {
    if (nextHash) {
      window.location.hash = nextHash;
    } else {
      history.pushState(null, '', window.location.pathname + window.location.search);
    }
  }
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const [session, setSession] = useState<AuthSession | null>(() =>
    FLASK_API_BASE_URL ? null : restorePreviewSession()
  );
  const [authChecking, setAuthChecking] = useState<boolean>(() => Boolean(FLASK_API_BASE_URL));
  const [intendedPage, setIntendedPage] = useState<PageId | null>(null);
  const [redirectNotice, setRedirectNotice] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    const initial = getPageFromHash();
    if (!FLASK_API_BASE_URL) {
      const restored = restorePreviewSession();
      if (!restored && !PUBLIC_PAGES.includes(initial)) {
        return 'login';
      }
    }
    return initial;
  });

  // Verify Flask session on mount when Flask API is configured, or enforce protected route redirect
  useEffect(() => {
    const initial = getPageFromHash();

    if (FLASK_API_BASE_URL) {
      let active = true;
      void fetchFlaskSession().then(({ session: flaskSession, error }) => {
        if (!active) return;

        if (flaskSession) {
          setSession(flaskSession);
          setRedirectNotice(null);
          if (initial === 'login' || initial === 'register') {
            setCurrentPage('dashboard');
            updateUrlHash('dashboard');
          } else {
            setCurrentPage(initial);
          }
        } else {
          setSession(null);
          if (!PUBLIC_PAGES.includes(initial)) {
            setIntendedPage(initial);
            const label = PROTECTED_LABELS[initial] || 'that page';
            setRedirectNotice(
              error ? `${error} Sign in required to access ${label}.` : `Sign in required to access ${label}.`
            );
            setCurrentPage('login');
            updateUrlHash('login');
          } else if (error && initial === 'login') {
            setRedirectNotice(error);
          }
        }
        setAuthChecking(false);
      });

      return () => {
        active = false;
      };
    }

    if (!session && !PUBLIC_PAGES.includes(initial)) {
      setIntendedPage(initial);
      const label = PROTECTED_LABELS[initial] || 'that page';
      setRedirectNotice(`Sign in required to access ${label}.`);
      updateUrlHash('login');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSessionExpired = useCallback(() => {
    setSession(null);
    setIntendedPage(currentPage);
    setRedirectNotice('Your Flask session expired or could not be verified. Please sign in again.');
    setCurrentPage('login');
    updateUrlHash('login');
    window.scrollTo({ top: 0 });
  }, [currentPage]);

  const {
    scans,
    scansLoading,
    scansError,
    refreshScans,
    completedModules,
    quizAttempts,
    addScan,
    deleteScan,
    getScanDetails,
    resetDemoScans,
    toggleModuleCompleted,
    recordQuizAttempt
  } = useCyberStore(session, handleSessionExpired);

  const navigate = useCallback(
    (page: PageId) => {
      if (authChecking && !PUBLIC_PAGES.includes(page)) {
        setCurrentPage(page);
        updateUrlHash(page);
        window.scrollTo({ top: 0 });
        return;
      }

      if (!session && !PUBLIC_PAGES.includes(page)) {
        setIntendedPage(page);
        const label = PROTECTED_LABELS[page] || 'this workspace';
        setRedirectNotice(`Sign in required to access ${label}.`);
        setCurrentPage('login');
        updateUrlHash('login');
        window.scrollTo({ top: 0 });
        return;
      }

      if (session && (page === 'login' || page === 'register')) {
        setCurrentPage('dashboard');
        updateUrlHash('dashboard');
        window.scrollTo({ top: 0 });
        return;
      }

      if (page !== 'login') {
        setRedirectNotice(null);
      }
      setCurrentPage(page);
      updateUrlHash(page);
      window.scrollTo({ top: 0 });
    },
    [authChecking, session]
  );

  useEffect(() => {
    const onHashChange = () => {
      const target = getPageFromHash();
      navigate(target);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [navigate]);

  const handleAuthSuccess = useCallback(
    (newSession: AuthSession) => {
      setSession(newSession);
      setRedirectNotice(null);
      const destination = intendedPage && !PUBLIC_PAGES.includes(intendedPage) ? intendedPage : 'dashboard';
      setIntendedPage(null);
      setCurrentPage(destination);
      updateUrlHash(destination);
      window.scrollTo({ top: 0 });
    },
    [intendedPage]
  );

  const handleLogout = useCallback(async () => {
    await logoutUser(session);
    setSession(null);
    setIntendedPage(null);
    setRedirectNotice(null);
    setCurrentPage('landing');
    updateUrlHash('landing');
    window.scrollTo({ top: 0 });
  }, [session]);

  const handleAccountDeleted = useCallback(() => {
    setSession(null);
    setIntendedPage(null);
    setRedirectNotice(null);
    setCurrentPage('landing');
    updateUrlHash('landing');
    window.scrollTo({ top: 0 });
  }, []);

  const renderActiveView = () => {
    if (currentPage === 'landing') {
      return <LandingPage isAuthenticated={Boolean(session)} onNavigate={navigate} />;
    }

    if (authChecking && !PUBLIC_PAGES.includes(currentPage)) {
      return (
        <div className="min-h-screen cyber-canvas-bg text-slate-100 flex items-center justify-center px-4">
          <div className="glass-panel rounded-2xl p-8 max-w-sm w-full text-center space-y-4 glow-border">
            <div className="w-8 h-8 mx-auto border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <div className="space-y-1">
              <p className="font-display text-base font-semibold text-white">
                Verifying CyberShield Session
              </p>
              <p className="text-xs text-slate-400">
                Checking active authentication status with the Flask backend...
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (currentPage === 'login' || !session) {
      if (currentPage === 'register') {
        return <RegisterPage onSuccess={handleAuthSuccess} onNavigate={navigate} />;
      }
      return (
        <LoginPage
          redirectNotice={redirectNotice}
          onSuccess={handleAuthSuccess}
          onNavigate={navigate}
        />
      );
    }

    if (currentPage === 'register') {
      return <RegisterPage onSuccess={handleAuthSuccess} onNavigate={navigate} />;
    }

    return (
      <AppShell
        currentPage={currentPage}
        session={session}
        onNavigate={navigate}
        onLogout={() => void handleLogout()}
      >
        {currentPage === 'dashboard' && (
          <DashboardPage
            scans={scans}
            scansLoading={scansLoading}
            scansError={scansError}
            onRetryScans={() => void refreshScans()}
            completedModules={completedModules}
            quizAttempts={quizAttempts}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'phishing' && (
          <PhishingPage onSaveScan={addScan} onNavigate={navigate} />
        )}
        {currentPage === 'digital-arrest' && (
          <DigitalArrestPage onSaveScan={addScan} onNavigate={navigate} />
        )}
        {currentPage === 'malicious-apps' && (
          <MaliciousAppsPage onSaveScan={addScan} onNavigate={navigate} />
        )}
        {currentPage === 'risk-analysis' && (
          <RiskAnalysisPage
            scans={scans}
            scansLoading={scansLoading}
            scansError={scansError}
            onRetryScans={() => void refreshScans()}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'awareness' && (
          <AwarenessCenterPage
            completedModules={completedModules}
            onToggleCompleted={toggleModuleCompleted}
          />
        )}
        {currentPage === 'quiz' && (
          <QuizPage quizAttempts={quizAttempts} onRecordAttempt={recordQuizAttempt} />
        )}
        {currentPage === 'history' && (
          <ScanHistoryPage
            scans={scans}
            scansLoading={scansLoading}
            scansError={scansError}
            onRetryScans={() => void refreshScans()}
            onInspectScan={getScanDetails}
            onDeleteScan={deleteScan}
            onResetDemo={resetDemoScans}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'profile' && (
          <ProfilePage
            session={session}
            onUpdateSession={setSession}
            onSessionExpired={handleSessionExpired}
          />
        )}
        {currentPage === 'settings' && (
          <SettingsPage
            session={session}
            onUpdateSession={setSession}
            onLogout={() => void handleLogout()}
            onAccountDeleted={handleAccountDeleted}
            onSessionExpired={handleSessionExpired}
            onNavigate={navigate}
          />
        )}
      </AppShell>
    );
  };

  const topViewKey =
    currentPage === 'landing'
      ? 'landing'
      : currentPage === 'register' && !session
        ? 'register'
        : !session || currentPage === 'login'
          ? 'login'
          : 'workspace';

  return (
    <>
      <CustomCyberCursor />
      <AnimatePresence mode="wait">
        <motion.div
          key={topViewKey}
          initial={
            reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(6px)' }
          }
          animate={
            reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          exit={
            reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, filter: 'blur(4px)' }
          }
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {renderActiveView()}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
