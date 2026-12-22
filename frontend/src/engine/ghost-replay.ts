import { KeystrokeEvent } from "./types";

/**
 * Module 5, criterion 3: ghost replay plays back the recorded keystroke
 * TIMELINE — progress follows the actual timestamps of the original
 * session (pauses, bursts and slowdowns included), not linear motion.
 */

/** Millisecond offsets of each recorded keystroke, relative to the first. */
export function timelineOffsets(events: KeystrokeEvent[]): number[] {
  if (events.length === 0) return [];
  const start = events[0].timestamp;
  return events.map((e) => Math.max(0, e.timestamp - start));
}

/**
 * Ghost progress (0–1) after `elapsedMs` of playback: the fraction of the
 * target text the recorded session had typed by that point in its timeline.
 */
export function ghostProgressAt(
  offsets: number[],
  elapsedMs: number,
  textLength: number
): number {
  if (textLength <= 0 || offsets.length === 0) return 0;
  let typed = 0;
  for (const offset of offsets) {
    if (offset <= elapsedMs) typed++;
    else break;
  }
  return Math.min(1, typed / textLength);
}

/**
 * Challenge links carry no recorded timeline (only text + WPM), so build a
 * deterministic human-like timeline: per-character intervals vary smoothly
 * (faster mid-word, slower at spaces/punctuation) and sum to durationMs.
 */
export function synthesizeTimeline(text: string, durationMs: number): number[] {
  const n = text.length;
  if (n === 0) return [];
  const weights = [...text].map((ch, i) => {
    let w = 1 + 0.35 * Math.sin(i / 6); // natural speed waves
    if (ch === " ") w *= 1.25;
    if (".,;:!?".includes(ch)) w *= 1.5;
    return Math.max(0.3, w);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const offsets: number[] = [];
  let acc = 0;
  for (const w of weights) {
    acc += (w / total) * durationMs;
    offsets.push(Math.round(acc));
  }
  return offsets;
}
