import { ReactNode } from 'react';
import { SQLiteProvider } from '@/src/db/SQLiteProvider';
import { SyncProvider } from '@/src/services/SyncContext';

interface Props {
  children: ReactNode;
}

export function AppProviders({ children }: Props) {
  return (
    <SQLiteProvider>
      <SyncProvider>{children}</SyncProvider>
    </SQLiteProvider>
  );
}
