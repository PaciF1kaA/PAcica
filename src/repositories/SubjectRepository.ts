import { v4 as uuidv4 } from 'uuid';
import { useMemo } from 'react';
import { useDatabase } from '@/src/db/SQLiteProvider';
import { Subject } from '@/src/types';

export function useSubjectRepository() {
  const db = useDatabase();

  return useMemo(() => ({
    async list(): Promise<Subject[]> {
      const result = await db.getAllAsync<Subject>('SELECT * FROM subjects ORDER BY updatedAt DESC');
      return result;
    },
    async create(name: string) {
      const now = Date.now();
      const subject: Subject = { id: uuidv4(), name, createdAt: now, updatedAt: now };
      await db.runAsync('INSERT INTO subjects (id, name, createdAt, updatedAt) VALUES (?, ?, ?, ?)', [
        subject.id,
        subject.name,
        subject.createdAt,
        subject.updatedAt
      ]);
      return subject;
    },
    async update(subject: Subject) {
      await db.runAsync('UPDATE subjects SET name = ?, updatedAt = ? WHERE id = ?', [subject.name, Date.now(), subject.id]);
    },
    async remove(id: string) {
      await db.runAsync('DELETE FROM materials WHERE subjectId = ?', [id]);
      await db.runAsync('DELETE FROM subjects WHERE id = ?', [id]);
    }
  }), [db]);
}
