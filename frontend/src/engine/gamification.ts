/**
 * Gamification engine — pure TypeScript, zero React imports.
 *
 * Daily Challenge selection, streaks, XP/levels, badges and coach
 * messages. Everything here is deterministic and unit-tested; storage
 * lives in data/gamification-store.ts.
 */
import { TEST_PARAGRAPHS, type TestParagraph } from "../data/test-paragraphs";

/* ---------------- Daily Challenge ---------------- */

/** Local calendar date as YYYY-MM-DD (the user's day, not UTC). */
export function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Stable hash of a date key -> index into a pool. Same all day. */
export function dailyIndex(key: string, poolSize: number): number {
  if (poolSize <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % poolSize;
}

/** Today's challenge paragraph: same for everyone all day, new tomorrow. */
export function dailyParagraph(date: Date = new Date()): TestParagraph {
  return TEST_PARAGRAPHS[dailyIndex(dateKey(date), TEST_PARAGRAPHS.length)];
}

function shiftKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

/**
 * Consecutive-day streak ending today — or yesterday, so the streak is
 * still alive in the morning before today's challenge is done.
 */
export function streakFrom(completedKeys: Iterable<string>, today: Date = new Date()): number {
  const done = new Set(completedKeys);
  let cursor = dateKey(today);
  if (!done.has(cursor)) cursor = shiftKey(cursor, -1);
  let streak = 0;
  while (done.has(cursor)) {
    streak++;
    cursor = shiftKey(cursor, -1);
  }
  return streak;
}

/* ---------------- XP & levels ---------------- */

/** Bonus XP on top of the per-session XP (speed x accuracy). */
export const XP_AWARDS = {
  lessonPass: 50,
  testComplete: 40,
  testPassBonus: 20,
  battleComplete: 30,
  battleWinBonus: 20,
  dailyChallenge: 60,
  zenText: 10,
} as const;

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  intoLevel: number;
  /** XP needed to go from this level to the next. */
  levelSpan: number;
  pct: number;
  nextTitle: string | null;
}

const LEVEL_TITLES: Array<{ minLevel: number; title: string }> = [
  { minLevel: 1, title: "Beginner" },
  { minLevel: 2, title: "Learner" },
  { minLevel: 3, title: "Typist" },
  { minLevel: 5, title: "Speedster" },
  { minLevel: 8, title: "Keyboard Pro" },
  { minLevel: 12, title: "Master" },
  { minLevel: 16, title: "Grand Master" },
];

export function titleForLevel(level: number): string {
  let title = LEVEL_TITLES[0].title;
  for (const t of LEVEL_TITLES) if (level >= t.minLevel) title = t.title;
  return title;
}

/** Level grows on a sqrt curve: level n starts at (n-1)^2 * 100 XP. */
export function levelInfo(xp: number): LevelInfo {
  const safe = Math.max(0, Math.floor(xp));
  const level = Math.floor(Math.sqrt(safe / 100)) + 1;
  const start = (level - 1) ** 2 * 100;
  const next = level ** 2 * 100;
  const title = titleForLevel(level);
  const upcoming = LEVEL_TITLES.find((t) => t.minLevel > level);
  return {
    level,
    title,
    xp: safe,
    intoLevel: safe - start,
    levelSpan: next - start,
    pct: Math.min(100, Math.round(((safe - start) / (next - start)) * 100)),
    nextTitle: upcoming && upcoming.title !== title ? upcoming.title : null,
  };
}

/* ---------------- Badges ---------------- */

export interface BadgeStats {
  lessonsPassed: number;
  testsPassed: number;
  bestWpm: number;
  streak: number;
  dailyCompleted: number;
  zeroMistake: boolean;
  battlesPlayed: number;
  zenCompleted: number;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: (s: BadgeStats) => boolean;
}

export const BADGES: BadgeDef[] = [
  { id: "first-lesson", name: "First Steps", description: "Pass your first lesson", icon: "🌱", earned: (s) => s.lessonsPassed >= 1 },
  { id: "ten-lessons", name: "Course Climber", description: "Pass 10 lessons", icon: "🧗", earned: (s) => s.lessonsPassed >= 10 },
  { id: "first-test-pass", name: "Test Passed", description: "Pass a timed test", icon: "🏅", earned: (s) => s.testsPassed >= 1 },
  { id: "wpm-30", name: "30 WPM Club", description: "Reach 30 WPM", icon: "⚡", earned: (s) => s.bestWpm >= 30 },
  { id: "wpm-40", name: "40 WPM Club", description: "Reach 40 WPM", icon: "🚀", earned: (s) => s.bestWpm >= 40 },
  { id: "zero-mistake", name: "Flawless", description: "Finish a lesson or test with zero mistakes", icon: "💎", earned: (s) => s.zeroMistake },
  { id: "first-daily", name: "Daily Starter", description: "Complete a Daily Challenge", icon: "☀️", earned: (s) => s.dailyCompleted >= 1 },
  { id: "streak-7", name: "7-Day Streak", description: "Daily Challenge 7 days in a row", icon: "🔥", earned: (s) => s.streak >= 7 },
  { id: "first-battle", name: "Ghost Racer", description: "Finish a ghost battle", icon: "👻", earned: (s) => s.battlesPlayed >= 1 },
  { id: "zen-5", name: "Zen Mind", description: "Finish 5 Zen texts", icon: "🍃", earned: (s) => s.zenCompleted >= 5 },
];

/** Ids of every badge the stats currently qualify for. */
export function earnedBadgeIds(stats: BadgeStats): string[] {
  return BADGES.filter((b) => b.earned(stats)).map((b) => b.id);
}

/* ---------------- Coach ---------------- */

export function coachMessage(stats: BadgeStats & { xp: number }): string {
  if (stats.streak >= 7) return `A ${stats.streak}-day streak — your fingers are building a real habit. Keep it gentle and keep it daily.`;
  if (stats.streak >= 2) return `${stats.streak} days in a row. Small daily sessions beat one long tiring session.`;
  if (stats.dailyCompleted === 0 && stats.lessonsPassed === 0)
    return "Welcome. Start with one short lesson or today's Daily Challenge — five relaxed minutes is enough.";
  if (stats.bestWpm >= 40) return "40+ WPM is genuinely fast. Now let accuracy and calm carry you further.";
  if (stats.bestWpm >= 30) return "You are in the 30 WPM club. Next stop: smooth, mistake-free paragraphs.";
  if (stats.lessonsPassed >= 10) return "Ten lessons passed — the keyboard map is becoming yours. Try a Zen text to enjoy it.";
  if (stats.lessonsPassed >= 1) return "Good start. Continue the next lesson, or relax with a Zen text — no timer, no pressure.";
  return "Type a little every day. Enjoyment first, speed follows.";
}

export function isPersonalBest(previousBestWpm: number, newWpm: number): boolean {
  return previousBestWpm > 0 && newWpm > previousBestWpm;
}
