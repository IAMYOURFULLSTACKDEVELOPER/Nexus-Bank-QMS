import { createContext, useCallback, useContext, useEffect, useReducer, useRef, type ReactNode } from 'react';
import type { QueueState, ServiceType } from '../types';
import { queueReducer } from '../utils/queueReducer';
import { DEFAULT_STATE } from '../utils/defaults';
import { generateId } from '../utils/id';

const STORAGE_KEY = 'nexus-qms:state';

function loadState(): QueueState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as QueueState;
    if (!parsed.tickets || !parsed.counters || !parsed.settings) return DEFAULT_STATE;
    return parsed;
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(state: QueueState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or unavailable (e.g. private browsing) — fail silently,
    // the in-memory state for this tab still works.
  }
}

interface QueueContextValue {
  state: QueueState;
  issueTicket: (serviceId: string, priority: boolean, counterId?: string, counterName?: string) => string;
  callNext: (counterId: string) => void;
  completeTicket: (counterId: string) => void;
  markNoShow: (counterId: string) => void;
  recallTicket: (counterId: string) => void;
  removeTicket: (ticketId: string) => void;
  resetQueue: () => void;
  addCounter: (name: string) => string;
  removeCounter: (counterId: string) => void;
  renameCounter: (counterId: string, name: string) => void;
  setServices: (services: ServiceType[]) => void;
  setNotifications: (notifications: string[]) => void;
}

const QueueContext = createContext<QueueContextValue | null>(null);

export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const incoming = JSON.parse(e.newValue) as QueueState;
        dispatch({ type: 'HYDRATE', state: incoming });
      } catch {
        // Ignore malformed payloads from other tabs.
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Fallback polling for environments where the storage event doesn't fire reliably.
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const interval = setInterval(() => {
      const fresh = loadState();
      if (JSON.stringify(stateRef.current) !== JSON.stringify(fresh)) {
        dispatch({ type: 'HYDRATE', state: fresh });
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const issueTicket = useCallback(
    (serviceId: string, priority: boolean, counterId?: string, counterName?: string) => {
      const ticketId = generateId('T');
      dispatch({ type: 'ISSUE_TICKET', ticketId, serviceId, priority, counterId, counterName });
      return ticketId;
    },
    []
  );

  const callNext = useCallback((counterId: string) => dispatch({ type: 'CALL_NEXT', counterId }), []);
  const completeTicket = useCallback((counterId: string) => dispatch({ type: 'COMPLETE_TICKET', counterId }), []);
  const markNoShow = useCallback((counterId: string) => dispatch({ type: 'MARK_NO_SHOW', counterId }), []);
  const recallTicket = useCallback((counterId: string) => dispatch({ type: 'RECALL_TICKET', counterId }), []);
  const removeTicket = useCallback((ticketId: string) => dispatch({ type: 'REMOVE_TICKET', ticketId }), []);
  const resetQueue = useCallback(() => dispatch({ type: 'RESET_QUEUE' }), []);

  const addCounter = useCallback((name: string) => {
    const counterId = generateId('C');
    dispatch({ type: 'ADD_COUNTER', counterId, name });
    return counterId;
  }, []);
  const removeCounter = useCallback((counterId: string) => dispatch({ type: 'REMOVE_COUNTER', counterId }), []);
  const renameCounter = useCallback(
    (counterId: string, name: string) => dispatch({ type: 'RENAME_COUNTER', counterId, name }),
    []
  );
  const setServices = useCallback((services: ServiceType[]) => dispatch({ type: 'SET_SERVICES', services }), []);
  const setNotifications = useCallback(
    (notifications: string[]) => dispatch({ type: 'SET_NOTIFICATIONS', notifications }),
    []
  );

  const value: QueueContextValue = {
    state,
    issueTicket,
    callNext,
    completeTicket,
    markNoShow,
    recallTicket,
    removeTicket,
    resetQueue,
    addCounter,
    removeCounter,
    renameCounter,
    setServices,
    setNotifications,
  };

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}

export function useQueue(): QueueContextValue {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue must be used within a QueueProvider');
  return ctx;
}
