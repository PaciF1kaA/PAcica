import { createContext, useContext, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { useDatabase } from '@/src/db/SQLiteProvider';
import { serializeDatabase, writeDatabaseSnapshot } from './sync';

interface SyncState {
  enabled: boolean;
  key?: string;
  loading: boolean;
  enable(key: string): Promise<void>;
  disable(): void;
  sync(): Promise<void>;
}

const Context = createContext<SyncState | null>(null);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const db = useDatabase();
  const [key, setKey] = useState<string>();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const value = useMemo<SyncState>(() => ({
    enabled,
    key,
    loading,
    async enable(newKey: string) {
      setKey(newKey);
      setEnabled(true);
    },
    disable() {
      setEnabled(false);
      setKey(undefined);
    },
    async sync() {
      if (!key || !enabled) return;
      setLoading(true);
      try {
        const snapshot = await serializeDatabase(db);
        await writeDatabaseSnapshot(key, snapshot);
      } finally {
        setLoading(false);
      }
    }
  }), [db, enabled, key, loading]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSync() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('Sync context missing');
  return ctx;
}
