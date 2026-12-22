import { describe, it, expect } from "vitest";
import {
  computeKeyErrorRates,
  computeBigramLatencies,
  getTopWeakKeys,
} from "./error-attributor";
import { KeystrokeEvent } from "./types";

describe("computeKeyErrorRates", () => {
  it("computes per-key error rates", () => {
    const events: KeystrokeEvent[] = [
      { key: "a", timestamp: 0, correct: true },
      { key: "x", timestamp: 100, correct: false },
      { key: "x", timestamp: 300, correct: false },
    ];
    const rates = computeKeyErrorRates(events, "abc");
    expect(rates["b"].errors).toBe(1);
    expect(rates["c"].errors).toBe(1);
    expect(rates["a"].errors).toBe(0);
  });

  it("returns the full 26-key matrix even for untyped keys", () => {
    const rates = computeKeyErrorRates([], "abc");
    for (const letter of "abcdefghijklmnopqrstuvwxyz") {
      expect(rates[letter]).toEqual({ errors: 0, total: 0, rate: 0 });
    }
  });

  it("attributes capital letters to the lowercase key", () => {
    const rates = computeKeyErrorRates(
      [{ key: "x", timestamp: 0, correct: false }],
      "A"
    );
    expect(rates["a"].errors).toBe(1);
    expect(rates["a"].total).toBe(1);
  });
});

describe("computeBigramLatencies", () => {
  it("computes average latency per bigram", () => {
    const events: KeystrokeEvent[] = [
      { key: "t", timestamp: 0, correct: true },
      { key: "h", timestamp: 100, correct: true },
      { key: "t", timestamp: 300, correct: true },
      { key: "h", timestamp: 400, correct: true },
    ];
    const bigrams = computeBigramLatencies(events, "thth", 1);
    expect(bigrams[0].bigram).toBe("ht");
    expect(bigrams[0].avgMs).toBe(200);
    expect(bigrams[0].count).toBe(1);
  });
});

describe("getTopWeakKeys", () => {
  it("returns top 3 weak keys by error count", () => {
    const rates = {
      a: { errors: 1, total: 10, rate: 0.1 },
      b: { errors: 5, total: 10, rate: 0.5 },
      c: { errors: 0, total: 10, rate: 0 },
      d: { errors: 3, total: 10, rate: 0.3 },
    };
    const top = getTopWeakKeys(rates, 3);
    expect(top.map((t) => t.key)).toEqual(["b", "d", "a"]); // 5, 3, 1 errors
  });
});