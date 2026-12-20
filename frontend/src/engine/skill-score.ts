import { KeystrokeEvent } from "./types";

export interface SkillScoreInput {
  wpm: number;
  accuracy: number;
  events: KeystrokeEvent[];
}

export function computeConsistency(events: KeystrokeEvent[]): number {
  if (events.length < 2) return 1;
  const intervals: number[] = [];
  for (let i = 1; i < events.length; i++) {
    const d = events[i].timestamp - events[i - 1].timestamp;
    if (d > 0 && d < 5000) intervals.push(d);
  }
  if (intervals.length < 2) return 1;

  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance =
    intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length;
  const stdDev = Math.sqrt(variance);
  return Math.max(0, Math.min(1, 1 - stdDev / mean));
}

export function computeSkillScore(input: SkillScoreInput): number {
  const wpmNorm = Math.min(1, input.wpm / 60);
  const accNorm = Math.min(1, input.accuracy / 100);
  const consistency = computeConsistency(input.events);

  const score = wpmNorm * 40 + accNorm * 40 + consistency * 20;
  return Math.round(score * 10) / 10;
}