import { describe, it, expect } from "vitest";
import { computeConsistency, computeSkillScore } from "./skill-score";
import { KeystrokeEvent } from "./types";

describe("computeConsistency", () => {
  it("returns 1 for perfectly even intervals", () => {
    const events: KeystrokeEvent[] = Array.from({ length: 5 }, (_, i) => ({
      key: "a",
      timestamp: i * 100,
      correct: true,
    }));
    expect(computeConsistency(events)).toBe(1);
  });

  it("returns less than 1 for uneven intervals", () => {
    const events: KeystrokeEvent[] = [
      { key: "a", timestamp: 0, correct: true },
      { key: "a", timestamp: 100, correct: true },
      { key: "a", timestamp: 1000, correct: true },
    ];
    expect(computeConsistency(events)).toBeLessThan(1);
  });
});

describe("computeSkillScore", () => {
  it("returns 100 for perfect session", () => {
    const events: KeystrokeEvent[] = Array.from({ length: 10 }, (_, i) => ({
      key: "a",
      timestamp: i * 100,
      correct: true,
    }));
    const score = computeSkillScore({ wpm: 60, accuracy: 100, events });
    expect(score).toBe(100);
  });
});