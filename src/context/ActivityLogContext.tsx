import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type LogStatus = 'ok' | 'erro';

export interface LogEntry {
  id: string;
  time: string;
  method: string;
  route: string;
  status: LogStatus;
  detail: string;
}

interface ActivityLogContextValue {
  entries: LogEntry[];
  log: (method: string, route: string, status: LogStatus, detail: string) => void;
  clear: () => void;
}

const ActivityLogContext = createContext<ActivityLogContextValue | undefined>(undefined);

const MAX_ENTRIES = 40;

export function ActivityLogProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<LogEntry[]>([]);

  const log = useCallback((method: string, route: string, status: LogStatus, detail: string) => {
    const entry: LogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time: new Date().toLocaleTimeString('pt-BR', { hour12: false }),
      method,
      route,
      status,
      detail,
    };

    setEntries((prev) => [entry, ...prev].slice(0, MAX_ENTRIES));
  }, []);

  const clear = useCallback(() => setEntries([]), []);

  const value = useMemo(() => ({ entries, log, clear }), [entries, log, clear]);

  return <ActivityLogContext.Provider value={value}>{children}</ActivityLogContext.Provider>;
}

export function useActivityLog() {
  const ctx = useContext(ActivityLogContext);
  if (!ctx) {
    throw new Error('useActivityLog precisa estar dentro de ActivityLogProvider.');
  }
  return ctx;
}
