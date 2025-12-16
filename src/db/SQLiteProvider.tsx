import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SQLite from 'expo-sqlite';
import { migrate, openDatabase } from './schema';

const SQLiteContext = createContext<SQLite.SQLiteDatabase | null>(null);

export function SQLiteProvider({ children }: PropsWithChildren) {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);

  useEffect(() => {
    const database = openDatabase();
    migrate(database);
    setDb(database);
  }, []);

  const value = useMemo(() => db, [db]);

  if (!value) return null;
  return <SQLiteContext.Provider value={value}>{children}</SQLiteContext.Provider>;
}

export function useDatabase() {
  const context = useContext(SQLiteContext);
  if (!context) throw new Error('Database not initialized');
  return context;
}
