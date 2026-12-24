/**
 * Gamification state in localStorage: bonus XP, Daily Challenge
 * completions, unlocked badges, Zen count. Session XP itself is derived
 * from saved sessions (see utils/format sessionXp), so nothing here can
 * double-count a lesson/test/battle.
 */
import { BADGES, dateKey } from "../engine/gamification";

export interface DailyRecord {
  wpm: number;
  accuracy: number;
  completedAt: number;
}

export interface GamificationState {
  bonusXp: number;
  daily: Record<string, DailyRecord>;
  badges: Record<string, number>; // badgeId -> unlockedAt
  zenCompleted: number;
}

const KEY = "typingera-gamification";
const EMPTY: GamificationState = { bonusXp: 0, daily: {}, badges: {}, zenCompleted: 0 };

export function loadGamification(): GamificationState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, daily: {}, badges: {} };
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      bonusXp: typeof parsed.bonusXp === "number" && parsed.bonusXp > 0 ? parsed.bonusXp : 0,
      daily: parsed.daily && typeof parsed.daily === "object" ? parsed.daily : {},
      badges: parsed.badges && typeof parsed.badges === "object" ? parsed.badges : {},
      zenCompleted:
        typeof parsed.zenCompleted === "number" && parsed.zenCompleted > 0 ? parsed.zenCompleted : 0,
    };
  } catch {
    return { ...EMPTY, daily: {}, badges: {} };
  }
}

function save(state: GamificationState): GamificationState {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage unavailable — progress simply won't persist
  }
  return state;
}

/** Small toast bus so any page can celebrate without prop drilling. */
export function toast(message: string) {
  try {
    window.dispatchEvent(new CustomEvent("typingera-toast", { detail: message }));
  } catch {
    // non-browser environment
  }
}

export function awardBonusXp(amount: number): GamificationState {
  const state = loadGamification();
  state.bonusXp += Math.max(0, Math.round(amount));
  return save(state);
}

/** Record today's Daily Challenge. Returns false if already done today. */
export function recordDaily(wpm: number, accuracy: number): boolean {
  const state = loadGamification();
  const key = dateKey(new Date());
  if (state.daily[key]) return false;
  state.daily[key] = { wpm, accuracy, completedAt: Date.now() };
  save(state);
  return true;
}

export function recordZen(): GamificationState {
  const state = loadGamification();
  state.zenCompleted += 1;
  return save(state);
}

/**
 * Unlock any newly-earned badges and toast each one.
 * Returns the newly unlocked badge ids.
 */
export function unlockBadges(earnedIds: string[]): string[] {
  const state = loadGamification();
  const fresh = earnedIds.filter((id) => !state.badges[id]);
  if (fresh.length === 0) return [];
  const now = Date.now();
  for (const id of fresh) state.badges[id] = now;
  save(state);
  for (const id of fresh) {
    const badge = BADGES.find((b) => b.id === id);
    if (badge) toast(`${badge.icon} Badge unlocked: ${badge.name} — ${badge.description}`);
  }
  return fresh;
}
