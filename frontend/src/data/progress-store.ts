import Dexie, { Table } from "dexie";
import { LessonProgress } from "../engine/course-progress";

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

/** One finished timed typing test, as shown on the test report. */
export interface TestResultRecord {
  id?: number;
  accountName: string;
  instituteName: string;
  durationMinutes: number;
  /** Net WPM (correct characters only). */
  wpm: number;
  grossWpm: number;
  accuracy: number;
  mistakes: number;
  totalChars: number;
  correctChars: number;
  weakKeys: string[];
  passed: boolean;
  completedAt: number; // timestamp
}

/** Course lesson progress, keyed by lessonId. Same shape as LessonProgress. */
export type CourseProgressRecord = LessonProgress;

class TypingERADB extends Dexie {
  sessions!: Table<SessionRecord, number>;
  testResults!: Table<TestResultRecord, number>;
  courseProgress!: Table<CourseProgressRecord, string>;

  constructor() {
    super("typeera-db");
    this.version(1).stores({
      sessions: "++id, textId, completedAt",
    });
    this.version(2).stores({
      sessions: "++id, textId, completedAt",
      testResults: "++id, completedAt",
      courseProgress: "lessonId, updatedAt",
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

export async function saveTestResult(result: Omit<TestResultRecord, "id">): Promise<number> {
  return db.testResults.add(result);
}

/** Most recent test results first. */
export async function getTestResults(limit = 50): Promise<TestResultRecord[]> {
  return db.testResults.orderBy("completedAt").reverse().limit(limit).toArray();
}

/**
 * Merge one finished lesson attempt into stored course progress and return
 * the merged record. Pass the attempt as a LessonProgress with
 * `attempts: 1`, `bestWpm`/`bestAccuracy` set to this attempt's scores, and
 * `completed: true`. Merging keeps the best scores, adds the attempts, and
 * completed/passed are sticky (once true, they stay true).
 */
export async function saveLessonProgress(
  attempt: CourseProgressRecord
): Promise<CourseProgressRecord> {
  return db.transaction("rw", db.courseProgress, async () => {
    const existing = await db.courseProgress.get(attempt.lessonId);
    const merged: CourseProgressRecord = {
      lessonId: attempt.lessonId,
      completed: (existing?.completed ?? false) || attempt.completed,
      passed: (existing?.passed ?? false) || attempt.passed,
      bestWpm: Math.max(existing?.bestWpm ?? 0, attempt.bestWpm),
      bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, attempt.bestAccuracy),
      attempts: (existing?.attempts ?? 0) + attempt.attempts,
      updatedAt: Math.max(existing?.updatedAt ?? 0, attempt.updatedAt),
    };
    await db.courseProgress.put(merged);
    return merged;
  });
}

/** All stored lesson progress as a map keyed by lessonId. */
export async function getCourseProgress(): Promise<Record<string, LessonProgress>> {
  const records = await db.courseProgress.toArray();
  return Object.fromEntries(records.map((r) => [r.lessonId, r]));
}