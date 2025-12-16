import { useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useDatabase } from '@/src/db/SQLiteProvider';
import { Profile } from '@/src/types';
import { grantXp, updateStreak } from '@/src/utils/progression';

export function useProfileRepository() {
  const db = useDatabase();

  return useMemo(() => ({
    async get(): Promise<Profile> {
      const profile = await db.getFirstAsync<Profile>('SELECT * FROM profile WHERE id = 1');
      if (!profile) throw new Error('Profile not initialized');
      return profile;
    },

    async recordSolved(materialId: string, gainedXp: number) {
      const now = Date.now();
      await db.withTransactionAsync(async () => {
        const profile = await db.getFirstAsync<Profile>('SELECT * FROM profile WHERE id = 1');
        if (!profile) throw new Error('Profile not initialized');
        const updated = updateStreak(grantXp(profile, gainedXp), now);
        await db.runAsync('UPDATE profile SET level = ?, xp = ?, streak = ?, lastActivity = ? WHERE id = 1', [
          updated.level,
          updated.xp,
          updated.streak,
          updated.lastActivity
        ]);
        await db.runAsync('INSERT INTO progress (id, materialId, event, value, createdAt) VALUES (?, ?, ?, ?, ?)', [
          uuidv4(),
          materialId,
          'solved',
          gainedXp,
          now
        ]);
      });
    }
  }), [db]);
}
