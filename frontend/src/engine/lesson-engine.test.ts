import { describe, it, expect } from "vitest";
import { LessonEngine } from "./lesson-engine";

describe("LessonEngine — Module 1/2 core loop", () => {
  it("advances index, tracks correctness, completes at end of text", () => {
    const e = new LessonEngine({ targetText: "ab" });
    expect(e.isComplete()).toBe(false);
    e.handleKey("a");
    expect(e.getCurrentIndex()).toBe(1);
    e.handleKey("x"); // expected "b"
    expect(e.isComplete()).toBe(true);
    const stats = e.getStats();
    expect(stats.totalChars).toBe(2);
    expect(stats.correctChars).toBe(1);
    expect(stats.accuracy).toBe(50);
    expect(stats.errorCountByKey).toEqual({ b: 1 });
    expect(e.getEvents()).toHaveLength(2);
    expect(e.getEvents()[1].expectedKey).toBe("b");
  });

  it("reset clears events, index and completion", () => {
    const e = new LessonEngine({ targetText: "a" });
    e.handleKey("a");
    expect(e.isComplete()).toBe(true);
    e.reset();
    expect(e.isComplete()).toBe(false);
    expect(e.getCurrentIndex()).toBe(0);
    expect(e.getEvents()).toEqual([]);
    expect(e.getStats().accuracy).toBe(0);
  });
});
