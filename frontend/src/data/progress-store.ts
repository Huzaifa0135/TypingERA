import Dexie, { Table } from "dexie";

export interface SessionRecord {
  id?: number;
  textId: string;
  wpm: number;
  accuracy: number;
  errorCountByKey: Record<string, number>;
  skillScore?: number;
  /** Per-key error rates from the diagnosis engine (Module 3), for the Weak keys card. */
  keyRates?: Record<string, { errors: number; total: number; rate: number }>;
  completedAt: number; // timestamp
}

class TypingERADB extends Dexie {
  sessions!: Table<SessionRecord, number>;

  constructor() {
    super("typeera-db");
    this.version(1).stores({
      sessions: "++id, textId, completedAt",
    });
  }
}

export const db = new TypingERADB();

export async function saveSession(session: Omit<SessionRecord, "id">): Promise<number> {
  return db.sessions.add(session);
}

export async function getRecentSessions(limit = 10): Promise<SessionRecord[]> {
  return db.sessions.orderBy("completedAt").reverse().limit(limit).toArray();
}

export async function getAllSessions(): Promise<SessionRecord[]> {
  return db.sessions.orderBy("completedAt").reverse().toArray();
}

export async function clearSessions(): Promise<void> {
  await db.sessions.clear();
}

export function getTopWeakKeys(
  errorCountByKey: Record<string, number>,
  count = 3
): Array<{ key: string; errors: number }> {
  return Object.entries(errorCountByKey)
    .map(([key, errors]) => ({ key, errors }))
    .sort((a, b) => b.errors - a.errors)
    .slice(0, count);
}