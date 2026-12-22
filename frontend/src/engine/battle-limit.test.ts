import { describe, it, expect } from "vitest";
import {
  FREE_BATTLE_LIMIT,
  weekStartOf,
  battlesRemaining,
  canBattle,
} from "./battle-limit";

describe("battle limit — Module 5 criterion 6", () => {
  it("free limit is 3 battles per week", () => {
    expect(FREE_BATTLE_LIMIT).toBe(3);
    expect(battlesRemaining(0)).toBe(3);
    expect(battlesRemaining(2)).toBe(1);
    expect(battlesRemaining(3)).toBe(0);
    expect(battlesRemaining(9)).toBe(0);
    expect(canBattle(2)).toBe(true);
    expect(canBattle(3)).toBe(false);
  });

  it("week starts on Monday 00:00 local time", () => {
    // Wednesday 2026-12-23 -> Monday 2026-12-21
    const wed = new Date(2026, 11, 23, 15, 30);
    expect(new Date(weekStartOf(wed))).toEqual(new Date(2026, 11, 21, 0, 0, 0, 0));
    // Sunday belongs to the week that started the previous Monday
    const sun = new Date(2026, 11, 27, 10, 0);
    expect(new Date(weekStartOf(sun))).toEqual(new Date(2026, 11, 21, 0, 0, 0, 0));
    // Monday itself, and the next Monday is a new week
    const mon = new Date(2026, 11, 28, 0, 5);
    expect(new Date(weekStartOf(mon))).toEqual(new Date(2026, 11, 28, 0, 0, 0, 0));
  });
});
