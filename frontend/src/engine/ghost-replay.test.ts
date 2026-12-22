import { describe, it, expect } from "vitest";
import { timelineOffsets, ghostProgressAt, synthesizeTimeline } from "./ghost-replay";
import { KeystrokeEvent } from "./types";

describe("ghost replay timeline — Module 5 criterion 3", () => {
  const events: KeystrokeEvent[] = [
    { key: "a", timestamp: 1000, correct: true },
    { key: "b", timestamp: 1100, correct: true },
    { key: "c", timestamp: 3000, correct: true }, // long pause
    { key: "d", timestamp: 3100, correct: true },
  ];

  it("offsets are relative to the first keystroke", () => {
    expect(timelineOffsets(events)).toEqual([0, 100, 2000, 2100]);
    expect(timelineOffsets([])).toEqual([]);
  });

  it("progress follows the recorded timeline, including pauses", () => {
    const offsets = timelineOffsets(events);
    expect(ghostProgressAt(offsets, 0, 4)).toBe(0.25);
    expect(ghostProgressAt(offsets, 500, 4)).toBe(0.5);
    // Still 50% halfway through the pause — NOT linear interpolation
    expect(ghostProgressAt(offsets, 1500, 4)).toBe(0.5);
    expect(ghostProgressAt(offsets, 2100, 4)).toBe(1);
    expect(ghostProgressAt(offsets, 99999, 4)).toBe(1);
  });

  it("synthesized challenge timeline spans the full duration", () => {
    const offsets = synthesizeTimeline("hello world, this is a test.", 10000);
    expect(offsets).toHaveLength(28);
    expect(offsets[offsets.length - 1]).toBe(10000);
    expect(offsets.every((o, i) => i === 0 || o > offsets[i - 1])).toBe(true);
  });
});
