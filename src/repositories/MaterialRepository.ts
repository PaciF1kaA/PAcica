import { useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useDatabase } from '@/src/db/SQLiteProvider';
import { Attachment, Material, MaterialType } from '@/src/types';

const CONTENT_LIMIT = 200000;
const ATTACHMENT_TOTAL_LIMIT = 100 * 1024 * 1024;
const ATTACHMENT_SIZE_LIMIT = 25 * 1024 * 1024;

export function useMaterialRepository() {
  const db = useDatabase();

  return useMemo(() => ({
    async list(subjectId?: string, type?: MaterialType) {
      let query = 'SELECT * FROM materials';
      const conditions: string[] = [];
      const params: any[] = [];
      if (subjectId) {
        conditions.push('subjectId = ?');
        params.push(subjectId);
      }
      if (type) {
        conditions.push('type = ?');
        params.push(type);
      }
      if (conditions.length) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      query += ' ORDER BY updatedAt DESC';
      return db.getAllAsync<Material>(query, params);
    },

    async find(id: string) {
      return db.getFirstAsync<Material>('SELECT * FROM materials WHERE id = ?', [id]);
    },

    async attachments(materialId: string) {
      return db.getAllAsync<Attachment>('SELECT * FROM attachments WHERE materialId = ?', [materialId]);
    },

    async create(data: Omit<Material, 'id' | 'createdAt' | 'updatedAt' | 'solved' | 'firstSolvedAt'>) {
      if (data.content.length > CONTENT_LIMIT) throw new Error('Content is too long');
      const now = Date.now();
      const material: Material = {
        ...data,
        id: uuidv4(),
        solved: false,
        firstSolvedAt: null,
        createdAt: now,
        updatedAt: now
      };
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'INSERT INTO materials (id, subjectId, type, title, content, tags, difficulty, solved, firstSolvedAt, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            material.id,
            material.subjectId,
            material.type,
            material.title,
            material.content,
            material.tags ?? '',
            material.difficulty ?? null,
            material.solved ? 1 : 0,
            material.firstSolvedAt,
            material.createdAt,
            material.updatedAt
          ]
        );
      });
      return material;
    },

    async update(material: Material) {
      if (material.content.length > CONTENT_LIMIT) throw new Error('Content is too long');
      const updatedAt = Date.now();
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          'UPDATE materials SET title = ?, content = ?, tags = ?, difficulty = ?, solved = ?, firstSolvedAt = ?, updatedAt = ? WHERE id = ?',
          [
            material.title,
            material.content,
            material.tags ?? '',
            material.difficulty ?? null,
            material.solved ? 1 : 0,
            material.firstSolvedAt ?? null,
            updatedAt,
            material.id
          ]
        );
      });
    },

    async toggleSolved(material: Material, solved: boolean, xpHandler?: (gained: number) => Promise<void>) {
      const now = Date.now();
      const firstSolvedAt = material.firstSolvedAt ?? (solved ? now : null);
      const gainedXp = solved && !material.solved ? 10 : 0;
      await db.withTransactionAsync(async () => {
        await db.runAsync('UPDATE materials SET solved = ?, firstSolvedAt = ?, updatedAt = ? WHERE id = ?', [
          solved ? 1 : 0,
          firstSolvedAt,
          now,
          material.id
        ]);
        await db.runAsync('INSERT INTO progress (id, materialId, event, value, createdAt) VALUES (?, ?, ?, ?, ?)', [
          uuidv4(),
          material.id,
          'solved',
          solved ? 1 : 0,
          now
        ]);
        if (gainedXp > 0 && xpHandler) await xpHandler(gainedXp);
      });
    },

    async saveAttachment(materialId: string, attachment: Omit<Attachment, 'id' | 'createdAt'>) {
      if (attachment.size && attachment.size > ATTACHMENT_SIZE_LIMIT) throw new Error('File too large');
      const total = await db.getFirstAsync<{ total: number }>(
        'SELECT IFNULL(SUM(size),0) as total FROM attachments WHERE materialId = ?',
        [materialId]
      );
      if ((total?.total ?? 0) + (attachment.size ?? 0) > ATTACHMENT_TOTAL_LIMIT) throw new Error('Attachment quota exceeded');

      const now = Date.now();
      const row: Attachment = { ...attachment, id: uuidv4(), materialId, createdAt: now };
      await db.runAsync('INSERT INTO attachments (id, materialId, name, uri, size, mimeType, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)', [
        row.id,
        row.materialId,
        row.name,
        row.uri,
        row.size ?? null,
        row.mimeType ?? null,
        row.createdAt
      ]);
      return row;
    }
  }), [db]);
}
