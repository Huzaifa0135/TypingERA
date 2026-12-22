import { describe, it, expect, vi, afterEach } from "vitest";
import { evaluateTest } from "./test-report";
import { LessonEngine } from "./lesson-engine";
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  loadSettings,
  sanitizeSettings,
  saveSettings,
} from "../data/settings-store";

describe("evaluateTest", () => {
  const criteria = { minWpm: 30, minAccuracy: 90 };

  it("computes gross/net WPM, accuracy, mistakes and words typed", () => {
    // 300 chars in 1 minute = 60 gross WPM; 270 correct = 54 net, 90%.
    const report = evaluateTest({
      correctChars: 270,
      totalChars: 300,
      elapsedMs: 60000,
      criteria,
    });
    expect(report).toEqual({
      grossWpm: 60,
      netWpm: 54,
      accuracy: 90,
      mistakes: 30,
      wordsTyped: 60,
      passed: true,
    });
  });

  it("scales with elapsed time (30 seconds doubles the WPM)", () => {
    const report = evaluateTest({
      correctChars: 150,
      totalChars: 150,
      elapsedMs: 30000,
      criteria,
    });
    expect(report.grossWpm).toBe(60);
    expect(report.netWpm).toBe(60);
    expect(report.accuracy).toBe(100);
    expect(report.passed).toBe(true);
  });

  it("fails when net WPM or accuracy is below criteria", () => {
    const slow = evaluateTest({
      correctChars: 100,
      totalChars: 100,
      elapsedMs: 60000,
      criteria,
    });
    expect(slow.netWpm).toBe(20);
    expect(slow.passed).toBe(false);

    const sloppy = evaluateTest({
      correctChars: 200,
      totalChars: 300,
      elapsedMs: 60000,
      criteria,
    });
    expect(sloppy.netWpm).toBe(40);
    expect(sloppy.accuracy).toBeCloseTo(66.7);
    expect(sloppy.passed).toBe(false);
  });

  it("handles zero time, zero chars and impossible counts safely", () => {
    expect(
      evaluateTest({ correctChars: 0, totalChars: 0, elapsedMs: 60000, criteria })
    ).toEqual({
      grossWpm: 0,
      netWpm: 0,
      accuracy: 0,
      mistakes: 0,
      wordsTyped: 0,
      passed: false,
    });
    const noTime = evaluateTest({
      correctChars: 50,
      totalChars: 50,
      elapsedMs: 0,
      criteria,
    });
    expect(noTime.grossWpm).toBe(0);
    expect(noTime.netWpm).toBe(0);
    expect(noTime.passed).toBe(false);

    const clamped = evaluateTest({
      correctChars: 999,
      totalChars: 100,
      elapsedMs: 60000,
      criteria,
    });
    expect(clamped.accuracy).toBe(100);
    expect(clamped.mistakes).toBe(0);
  });
});

describe("LessonEngine.extendText", () => {
  it("extends the target when the new text starts with the current target", () => {
    const engine = new LessonEngine({ targetText: "ab" });
    engine.handleKey("a");
    expect(engine.extendText("abcd")).toBe(true);
    expect(engine.getTargetText()).toBe("abcd");
    expect(engine.getCurrentIndex()).toBe(1);
    engine.handleKey("b");
    expect(engine.isComplete()).toBe(false);
    engine.handleKey("c");
    engine.handleKey("d");
    expect(engine.isComplete()).toBe(true);
    expect(engine.getStats().correctChars).toBe(4);
  });

  it("ignores text that does not start with the current target", () => {
    const engine = new LessonEngine({ targetText: "ab" });
    expect(engine.extendText("xyz")).toBe(false);
    expect(engine.extendText("a")).toBe(false);
    expect(engine.getTargetText()).toBe("ab");
  });

  it("reopens a completed engine when extended (timed-test paragraph append)", () => {
    const engine = new LessonEngine({ targetText: "go" });
    engine.handleKey("g");
    engine.handleKey("o");
    expect(engine.isComplete()).toBe(true);
    expect(engine.extendText("go on")).toBe(true);
    expect(engine.isComplete()).toBe(false);
  });
});

describe("settings-store", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubStorage(initial: Record<string, string> = {}) {
    const store = new Map(Object.entries(initial));
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    });
    return store;
  }

  it("defaults are Huzaifa / TypingERA Institute / 30 WPM / 90%", () => {
    stubStorage();
    expect(DEFAULT_SETTINGS).toEqual({
      accountName: "Huzaifa",
      instituteName: "TypingERA Institute",
      minWpm: 30,
      minAccuracy: 90,
    });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it("save/load round-trips through localStorage", () => {
    stubStorage();
    const saved = saveSettings({
      accountName: "Ali",
      instituteName: "City Institute",
      minWpm: 40,
      minAccuracy: 95,
    });
    expect(saved.minWpm).toBe(40);
    expect(loadSettings()).toEqual(saved);
  });

  it("corrupt or invalid stored values fall back and clamp", () => {
    stubStorage({ [SETTINGS_STORAGE_KEY]: "{not json" });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    expect(
      sanitizeSettings({
        accountName: "   ",
        instituteName: "",
        minWpm: Number.NaN,
        minAccuracy: 250,
      })
    ).toEqual({ ...DEFAULT_SETTINGS, minAccuracy: 100 });
    expect(sanitizeSettings({ minWpm: -5 }).minWpm).toBe(1);
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});
