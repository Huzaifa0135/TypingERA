import { describe, it, expect } from "vitest";
import {
  expectedScore,
  kFactor,
  updateElo,
  compositeScore,
  INITIAL_ELO,
} from "./elo-calculator";

describe("expectedScore", () => {
  it("returns 0.5 for equal ratings", () => {
    expect(expectedScore(1000, 1000)).toBeCloseTo(0.5, 2);
  });

  it("returns higher for higher-rated player", () => {
    expect(expectedScore(1200, 1000)).toBeGreaterThan(0.5);
  });
});

describe("kFactor", () => {
  it("returns 40 for fewer than 30 matches", () => {
    expect(kFactor(0)).toBe(40);
    expect(kFactor(29)).toBe(40);
  });

  it("returns 20 after 30 matches", () => {
    expect(kFactor(30)).toBe(20);
    expect(kFactor(100)).toBe(20);
  });
});

describe("updateElo", () => {
  it("increases rating after win", () => {
    const state = { rating: 1000, matchesPlayed: 0 };
    const next = updateElo(state, 1000, 1);
    expect(next.rating).toBeGreaterThan(1000);
    expect(next.matchesPlayed).toBe(1);
  });

  it("decreases rating after loss", () => {
    const state = { rating: 1000, matchesPlayed: 0 };
    const next = updateElo(state, 1000, 0);
    expect(next.rating).toBeLessThan(1000);
  });

  it("starts at INITIAL_ELO 1000", () => {
    expect(INITIAL_ELO).toBe(1000);
  });
});

describe("compositeScore", () => {
  it("returns 0 for 0 WPM", () => {
    expect(compositeScore(0, 100)).toBe(0);
  });

  it("penalizes low accuracy", () => {
    expect(compositeScore(60, 50)).toBeLessThan(compositeScore(60, 100));
  });
});