import { KeystrokeEvent, SessionStats } from "./types";

export function calculateStats(
  events: KeystrokeEvent[],
  startTime: number,
  endTime: number
): SessionStats {
  const totalChars = events.length;
  const correctChars = events.filter((e) => e.correct).length;
  const elapsedMinutes = (endTime - startTime) / 60000;

  const wpm = elapsedMinutes > 0 ? correctChars / 5 / elapsedMinutes : 0;
  const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 0;

  // Weak keys are attributed to the EXPECTED character (the key the user
  // needs to practise), not the wrong key they happened to press.
  const errorCountByKey: Record<string, number> = {};
  for (const e of events) {
    if (!e.correct) {
      const expected = (e.expectedKey ?? e.key).toLowerCase();
      errorCountByKey[expected] = (errorCountByKey[expected] ?? 0) + 1;
    }
  }

  return {
    wpm: Math.round(wpm),
    accuracy: Math.round(accuracy * 10) / 10,
    totalChars,
    correctChars,
    errorCountByKey,
  };
}