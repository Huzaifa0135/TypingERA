export function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** XP is earned per session from speed x accuracy; level grows on a sqrt curve. */
export function sessionXp(wpm: number, accuracy: number): number {
  return Math.round(wpm * (accuracy / 100) * 2);
}

export function levelFromXp(xp: number): { level: number; intoLevel: number; nextLevelAt: number } {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const levelStart = (level - 1) ** 2 * 100;
  const nextLevelAt = level ** 2 * 100;
  return { level, intoLevel: xp - levelStart, nextLevelAt: nextLevelAt - levelStart };
}
