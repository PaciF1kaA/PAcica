import * as FileSystem from 'expo-file-system';
import { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

const SYNC_ENDPOINT = process.env.EXAMPREP_SYNC_URL || 'https://example.com/sync';

export async function serializeDatabase(db: SQLiteDatabase) {
  const tables = await db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  const payload: Record<string, any[]> = {};
  for (const { name } of tables) {
    const rows = await db.getAllAsync<any>(`SELECT * FROM ${name}`);
    payload[name] = rows;
  }
  return { platform: Platform.OS, exportedAt: Date.now(), data: payload };
}

export async function writeDatabaseSnapshot(key: string, snapshot: any) {
  if (SYNC_ENDPOINT.startsWith('https://example.com')) {
    console.warn('Sync endpoint not configured; skipping upload');
    return;
  }
  await fetch(`${SYNC_ENDPOINT}/${key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(snapshot)
  });
}

export async function readDatabaseSnapshot(key: string) {
  const response = await fetch(`${SYNC_ENDPOINT}/${key}`);
  if (!response.ok) throw new Error('Bucket not found');
  return response.json();
}

export async function saveFileToCache(fileUri: string) {
  const info = await FileSystem.getInfoAsync(fileUri);
  if (!info.exists) throw new Error('File missing');
  const cacheDir = `${FileSystem.cacheDirectory}examprep/`;
  await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true });
  const dest = `${cacheDir}${Date.now()}-${fileUri.split('/').pop()}`;
  await FileSystem.copyAsync({ from: fileUri, to: dest });
  return dest;
}
