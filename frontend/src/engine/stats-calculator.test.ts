import { describe, it, expect } from "vitest";
import { calculateStats } from "./stats-calculator";
import { KeystrokeEvent } from "./types";

function events(correct: number, wrong: number): KeystrokeEvent[] {
  const list: KeystrokeEvent[] = [];
  for (let i = 0; i < correct; i++)
    list.push({ key: "a", timestamp: i * 100, correct: true, expectedKey: "a" });
  for (let i = 0; i < wrong; i++)
    list.push({ key: "x", timestamp: (correct + i) * 100, correct: false, expectedKey: "b" });
  return list;
}

describe("calculateStats — Module 1 criteria 1 & 2", () => {
  it("WPM = (correctChars / 5) / elapsedMinutes with known inputs", () => {
    expect(calculateStats(events(50, 0), 0, 60000).wpm).toBe(10);
    expect(calculateStats(events(25, 0), 0, 30000).wpm).toBe(10);
    expect(calculateStats(events(150, 0), 1000, 61000).wpm).toBe(30);
  });

  it("Accuracy = (correctChars / totalChars) * 100 with known inputs", () => {
    expect(calculateStats(events(90, 10), 0, 60000).accuracy).toBe(90);
    expect(calculateStats(events(3, 1), 0, 60000).accuracy).toBe(75);
    expect(calculateStats(events(10, 0), 0, 60000).accuracy).toBe(100);
  });

  it("wrong keystrokes do not count toward WPM", () => {
    const stats = calculateStats(events(50, 50), 0, 60000);
    expect(stats.wpm).toBe(10);
    expect(stats.accuracy).toBe(50);
    expect(stats.totalChars).toBe(100);
    expect(stats.correctChars).toBe(50);
  });

  it("errorCountByKey attributes errors to the expected key, not the pressed key", () => {
    expect(calculateStats(events(5, 3), 0, 60000).errorCountByKey).toEqual({ b: 3 });
  });

  it("handles an empty session without dividing by zero", () => {
    const stats = calculateStats([], 0, 0);
    expect(stats.wpm).toBe(0);
    expect(stats.accuracy).toBe(0);
    expect(stats.errorCountByKey).toEqual({});
  });
});
