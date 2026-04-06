import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import * as schema from "./schema";

const sqlite = SQLite.openDatabaseSync("tuckdaway.db");
export const db = drizzle(sqlite, { schema });

export function setupDatabase() {
  sqlite.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS labels (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contexts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      title TEXT,
      url TEXT,
      text_content TEXT,
      context_id TEXT REFERENCES contexts(id) ON DELETE SET NULL,
      reminder_at INTEGER,
      is_archived INTEGER NOT NULL DEFAULT 0,
      last_reviewed_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS item_labels (
      item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      label_id TEXT NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
      PRIMARY KEY (item_id, label_id)
    );

    CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_items_is_archived ON items(is_archived);
    CREATE INDEX IF NOT EXISTS idx_items_reminder_at ON items(reminder_at);
    CREATE INDEX IF NOT EXISTS idx_items_last_reviewed_at ON items(last_reviewed_at);

    CREATE VIRTUAL TABLE IF NOT EXISTS items_fts USING fts5(
      id UNINDEXED,
      title,
      text_content,
      content=items,
      content_rowid=rowid
    );

    CREATE TRIGGER IF NOT EXISTS items_fts_insert
    AFTER INSERT ON items BEGIN
      INSERT INTO items_fts(rowid, id, title, text_content)
      VALUES (new.rowid, new.id, new.title, new.text_content);
    END;

    CREATE TRIGGER IF NOT EXISTS items_fts_update
    AFTER UPDATE ON items BEGIN
      INSERT INTO items_fts(items_fts, rowid, id, title, text_content)
      VALUES ('delete', old.rowid, old.id, old.title, old.text_content);
      INSERT INTO items_fts(rowid, id, title, text_content)
      VALUES (new.rowid, new.id, new.title, new.text_content);
    END;

    CREATE TRIGGER IF NOT EXISTS items_fts_delete
    AFTER DELETE ON items BEGIN
      INSERT INTO items_fts(items_fts, rowid, id, title, text_content)
      VALUES ('delete', old.rowid, old.id, old.title, old.text_content);
    END;
  `);
}
