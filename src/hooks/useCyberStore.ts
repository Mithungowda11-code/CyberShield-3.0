import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_SCAN_HISTORY } from '../data/seedData';
import {
  deleteUserScan,
  fetchScanById,
  fetchUserScans,
  FLASK_API_BASE_URL,
  FlaskApiError,
  saveUserScan
} from '../services/flaskApi';
import { AuthSession, QuizAttempt, ScanRecord } from '../types/cyber';

const SCANS_STORAGE_KEY = 'cybershield_demo_scans_v1';
const COMPLETED_MODULES_KEY = 'cybershield_completed_modules_v1';
const QUIZ_ATTEMPTS_KEY = 'cybershield_quiz_attempts_v1';

export function useCyberStore(
  session: AuthSession | null,
  onSessionExpired?: () => void
) {
  const activeUserIdRef = useRef<string | null>(session?.user.id ?? null);
  activeUserIdRef.current = session?.user.id ?? null;

  const [scans, setScans] = useState<ScanRecord[]>(() => {
    if (FLASK_API_BASE_URL) {
      try {
        localStorage.removeItem(SCANS_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      return [];
    }

    try {
      const raw = localStorage.getItem(SCANS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_SCAN_HISTORY;
  });

  const [scansLoading, setScansLoading] = useState<boolean>(
    () => Boolean(FLASK_API_BASE_URL && session)
  );
  const [scansError, setScansError] = useState<string | null>(null);

  const [completedModules, setCompletedModules] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(COMPLETED_MODULES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return ['mod-digital-arrest', 'mod-phishing-urls'];
  });

  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() => {
    try {
      const raw = localStorage.getItem(QUIZ_ATTEMPTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      {
        id: 'QA-101',
        completedAt: '2026-11-12T10:00:00Z',
        score: 8,
        total: 10,
        categoryFilter: 'Full Assessment'
      }
    ];
  });

  const refreshScans = useCallback(async () => {
    if (!FLASK_API_BASE_URL) return;

    const requestedUserId = activeUserIdRef.current;
    if (!requestedUserId) {
      setScans([]);
      setScansLoading(false);
      setScansError(null);
      return;
    }

    setScansLoading(true);
    setScansError(null);

    try {
      const remoteScans = await fetchUserScans();
      if (activeUserIdRef.current !== requestedUserId) return;
      setScans(remoteScans);
    } catch (err) {
      if (activeUserIdRef.current !== requestedUserId) return;
      if (err instanceof FlaskApiError && err.status === 401) {
        onSessionExpired?.();
        return;
      }
      setScansError(
        err instanceof Error ? err.message : 'Unable to load scan history from Flask.'
      );
    } finally {
      if (activeUserIdRef.current === requestedUserId) {
        setScansLoading(false);
      }
    }
  }, [onSessionExpired]);

  useEffect(() => {
    if (!FLASK_API_BASE_URL) return;

    try {
      localStorage.removeItem(SCANS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }

    if (!session) {
      setScans([]);
      setScansLoading(false);
      setScansError(null);
      return;
    }

    void refreshScans();
  }, [session?.user.id, refreshScans]);

  useEffect(() => {
    if (FLASK_API_BASE_URL) return;
    try {
      localStorage.setItem(SCANS_STORAGE_KEY, JSON.stringify(scans));
    } catch {
      // ignore storage errors
    }
  }, [scans]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_MODULES_KEY, JSON.stringify(completedModules));
    } catch {
      // ignore storage errors
    }
  }, [completedModules]);

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_ATTEMPTS_KEY, JSON.stringify(quizAttempts));
    } catch {
      // ignore storage errors
    }
  }, [quizAttempts]);

  const addScan = useCallback(
    async (record: ScanRecord): Promise<ScanRecord> => {
      if (!FLASK_API_BASE_URL) {
        setScans((prev) => [record, ...prev]);
        return record;
      }

      try {
        const saved = await saveUserScan(record);
        setScans((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
        setScansError(null);
        return saved;
      } catch (err) {
        if (err instanceof FlaskApiError && err.status === 401) {
          onSessionExpired?.();
        }
        throw err;
      }
    },
    [onSessionExpired]
  );

  const deleteScan = useCallback(
    async (id: string): Promise<void> => {
      if (!FLASK_API_BASE_URL) {
        setScans((prev) => prev.filter((item) => item.id !== id));
        return;
      }

      try {
        await deleteUserScan(id);
        setScans((prev) => prev.filter((item) => item.id !== id));
      } catch (err) {
        if (err instanceof FlaskApiError && err.status === 401) {
          onSessionExpired?.();
        }
        throw err;
      }
    },
    [onSessionExpired]
  );

  const getScanDetails = useCallback(
    async (id: string): Promise<ScanRecord | null> => {
      if (!FLASK_API_BASE_URL) {
        return scans.find((item) => item.id === id) || null;
      }

      try {
        const detail = await fetchScanById(id);
        setScans((prev) => prev.map((item) => (item.id === detail.id ? detail : item)));
        return detail;
      } catch (err) {
        if (err instanceof FlaskApiError && err.status === 401) {
          onSessionExpired?.();
        }
        throw err;
      }
    },
    [onSessionExpired, scans]
  );

  const clearScans = useCallback(() => {
    setScans([]);
  }, []);

  const resetDemoScans = useCallback(async () => {
    if (!FLASK_API_BASE_URL) {
      setScans(INITIAL_SCAN_HISTORY);
      return;
    }

    setScansLoading(true);
    setScansError(null);
    try {
      for (const sample of [...INITIAL_SCAN_HISTORY].reverse()) {
        await saveUserScan(sample);
      }
      await refreshScans();
    } catch (err) {
      if (err instanceof FlaskApiError && err.status === 401) {
        onSessionExpired?.();
        return;
      }
      setScansError(
        err instanceof Error ? err.message : 'Unable to restore sample demonstration scans.'
      );
      setScansLoading(false);
    }
  }, [onSessionExpired, refreshScans]);

  const toggleModuleCompleted = useCallback((moduleId: string) => {
    setCompletedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
  }, []);

  const recordQuizAttempt = useCallback((attempt: QuizAttempt) => {
    setQuizAttempts((prev) => [attempt, ...prev]);
  }, []);

  return {
    scans,
    scansLoading,
    scansError,
    refreshScans,
    addScan,
    deleteScan,
    getScanDetails,
    clearScans,
    resetDemoScans,
    completedModules,
    quizAttempts,
    toggleModuleCompleted,
    recordQuizAttempt
  };
}
