import { describe, expect, it } from "vitest";
import {
  dateKey,
  dailyIndex,
  dailyParagraph,
  streakFrom,
  levelInfo,
  titleForLevel,
  earnedBadgeIds,
  coachMessage,
  isPersonalBest,
  XP_AWARDS,
  type BadgeStats,
} from "./gamification";
import { TEST_PARAGRAPHS } from "../data/test-paragraphs";

const noStats: BadgeStats = {
  lessonsPassed: 0, testsPassed: 0, bestWpm: 0, streak: 0,
  dailyCompleted: 0, zeroMistake: false, battlesPlayed: 0, zenCompleted: 0,
};

describe("daily challenge selection", () => {
  it("dateKey uses the local calendar date", () => {
    expect(dateKey(new Date(2026, 11, 25, 23, 59))).toBe("2026-12-25");
    expect(dateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("same paragraph all day, deterministic across calls", () => {
    const morning = dailyParagraph(new Date(2026, 11, 25, 8, 0));
    const night = dailyParagraph(new Date(2026, 11, 25, 23, 59));
    expect(morning.id).toBe(night.id);
    expect(TEST_PARAGRAPHS).toContain(morning);
  });

  it("index stays inside the pool and varies by date", () => {
    const seen = new Set<number>();
    for (let d = 1; d <= 28; d++) {
      const i = dailyIndex(`2026-12-${String(d).padStart(2, "0")}`, TEST_PARAGRAPHS.length);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(TEST_PARAGRAPHS.length);
      seen.add(i);
    }
    expect(seen.size).toBeGreaterThan(10);
  });
});

describe("streak", () => {
  const today = new Date(2026, 11, 25);
  it("counts consecutive days ending today", () => {
    expect(streakFrom(["2026-12-23", "2026-12-24", "2026-12-25"], today)).toBe(3);
  });
  it("stays alive before today's challenge (ends yesterday)", () => {
    expect(streakFrom(["2026-12-23", "2026-12-24"], today)).toBe(2);
  });
  it("breaks after a missed day", () => {
    expect(streakFrom(["2026-12-20", "2026-12-21", "2026-12-25"], today)).toBe(1);
    expect(streakFrom(["2026-12-20"], today)).toBe(0);
    expect(streakFrom([], today)).toBe(0);
  });
  it("crosses month boundaries", () => {
    expect(streakFrom(["2026-11-29", "2026-11-30", "2026-12-01"], new Date(2026, 11, 1))).toBe(3);
  });
});

describe("XP and levels", () => {
  it("level 1 Beginner at zero XP", () => {
    const info = levelInfo(0);
    expect(info.level).toBe(1);
    expect(info.title).toBe("Beginner");
    expect(info.pct).toBe(0);
  });
  it("levels up on the sqrt curve with titles", () => {
    expect(levelInfo(100).level).toBe(2);
    expect(levelInfo(400).level).toBe(3);
    expect(levelInfo(400).title).toBe("Typist");
    expect(levelInfo(1600).title).toBe("Speedster"); // level 5
    expect(titleForLevel(12)).toBe("Master");
    expect(titleForLevel(99)).toBe("Grand Master");
  });
  it("progress within a level is bounded", () => {
    const info = levelInfo(250); // level 2, 150 into a 300 span
    expect(info.level).toBe(2);
    expect(info.intoLevel).toBe(150);
    expect(info.pct).toBe(50);
    expect(levelInfo(-50).xp).toBe(0);
  });
  it("awards are positive", () => {
    for (const v of Object.values(XP_AWARDS)) expect(v).toBeGreaterThan(0);
  });
});

describe("badges", () => {
  it("nothing earned with no activity", () => {
    expect(earnedBadgeIds(noStats)).toEqual([]);
  });
  it("earns the expected badges at thresholds", () => {
    const ids = earnedBadgeIds({
      lessonsPassed: 10, testsPassed: 1, bestWpm: 40, streak: 7,
      dailyCompleted: 7, zeroMistake: true, battlesPlayed: 1, zenCompleted: 5,
    });
    expect(ids).toContain("first-lesson");
    expect(ids).toContain("ten-lessons");
    expect(ids).toContain("first-test-pass");
    expect(ids).toContain("wpm-30");
    expect(ids).toContain("wpm-40");
    expect(ids).toContain("zero-mistake");
    expect(ids).toContain("first-daily");
    expect(ids).toContain("streak-7");
    expect(ids).toContain("first-battle");
    expect(ids).toContain("zen-5");
    expect(ids.length).toBe(10);
  });
  it("does not earn speed badges below threshold", () => {
    const ids = earnedBadgeIds({ ...noStats, bestWpm: 29 });
    expect(ids).not.toContain("wpm-30");
  });
});

describe("coach and personal best", () => {
  it("coach message is encouraging and state-aware", () => {
    expect(coachMessage({ ...noStats, xp: 0 })).toMatch(/Welcome/);
    expect(coachMessage({ ...noStats, streak: 9, xp: 500 })).toMatch(/9-day streak/);
    expect(coachMessage({ ...noStats, bestWpm: 35, lessonsPassed: 3, xp: 500 })).toMatch(/30 WPM club/);
  });
  it("personal best needs a previous best to beat", () => {
    expect(isPersonalBest(0, 50)).toBe(false);
    expect(isPersonalBest(30, 31)).toBe(true);
    expect(isPersonalBest(30, 30)).toBe(false);
  });
});
