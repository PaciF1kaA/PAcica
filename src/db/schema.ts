import * as SQLite from 'expo-sqlite';

export const DB_NAME = 'examprep.db';

export function openDatabase() {
  return SQLite.openDatabaseSync(DB_NAME);
}

export function migrate(db: SQLite.SQLiteDatabase) {
  db.execAsync(
    `CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS materials (
      id TEXT PRIMARY KEY NOT NULL,
      subjectId TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('theory','practice')),
      title TEXT NOT NULL,
      content TEXT,
      tags TEXT,
      difficulty INTEGER,
      solved INTEGER DEFAULT 0,
      firstSolvedAt INTEGER,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      FOREIGN KEY(subjectId) REFERENCES subjects(id)
    );

    CREATE TABLE IF NOT EXISTS attachments (
      id TEXT PRIMARY KEY NOT NULL,
      materialId TEXT NOT NULL,
      name TEXT NOT NULL,
      uri TEXT NOT NULL,
      size INTEGER,
      mimeType TEXT,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY(materialId) REFERENCES materials(id)
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      level INTEGER NOT NULL,
      xp INTEGER NOT NULL,
      streak INTEGER NOT NULL,
      lastActivity INTEGER
    );

    INSERT OR IGNORE INTO profile (id, level, xp, streak, lastActivity) VALUES (1, 1, 0, 0, NULL);

    CREATE TABLE IF NOT EXISTS progress (
      id TEXT PRIMARY KEY NOT NULL,
      materialId TEXT NOT NULL,
      event TEXT NOT NULL,
      value INTEGER,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY(materialId) REFERENCES materials(id)
    );`
  );
}
