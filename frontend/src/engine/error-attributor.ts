import { KeystrokeEvent } from "./types";

export interface KeyErrorRate {
  errors: number;
  total: number;
  rate: number;
}

export interface BigramLatency {
  bigram: string;
  avgMs: number;
  count: number;
}

export function computeKeyErrorRates(
  events: KeystrokeEvent[],
  targetText: string
): Record<string, KeyErrorRate> {
  // Full 26-key matrix: every a-z key exists for every session, even if
  // it was never typed (Module 3, criterion 1).
  const rates: Record<string, KeyErrorRate> = {};
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    rates[letter] = { errors: 0, total: 0, rate: 0 };
  }

  events.forEach((e, i) => {
    const raw = targetText[i];
    if (!raw) return;
    const expected = raw.toLowerCase();
    if (!rates[expected]) rates[expected] = { errors: 0, total: 0, rate: 0 };
    rates[expected].total++;
    if (!e.correct) rates[expected].errors++;
  });

  for (const key of Object.keys(rates)) {
    const r = rates[key];
    r.rate = r.total > 0 ? r.errors / r.total : 0;
  }

  return rates;
}

export function computeBigramLatencies(
  events: KeystrokeEvent[],
  targetText: string,
  minCount = 2
): BigramLatency[] {
  const buckets: Record<string, { totalMs: number; count: number }> = {};

  for (let i = 1; i < events.length; i++) {
    const prev = events[i - 1];
    const curr = events[i];
    if (!prev.correct || !curr.correct) continue;

    const bigram = (targetText[i - 1] ?? "") + (targetText[i] ?? "");
    if (bigram.length !== 2) continue;

    const delta = curr.timestamp - prev.timestamp;
    if (delta <= 0 || delta > 5000) continue;

    if (!buckets[bigram]) buckets[bigram] = { totalMs: 0, count: 0 };
    buckets[bigram].totalMs += delta;
    buckets[bigram].count++;
  }

  return Object.entries(buckets)
    .filter(([, b]) => b.count >= minCount)
    .map(([bigram, b]) => ({
      bigram,
      avgMs: Math.round(b.totalMs / b.count),
      count: b.count,
    }))
    .sort((a, b) => b.avgMs - a.avgMs)
    .slice(0, 10);
}

export function getTopWeakKeys(
  rates: Record<string, KeyErrorRate>,
  count = 3
): Array<{ key: string; rate: number; errors: number }> {
  return Object.entries(rates)
    .filter(([, r]) => r.errors > 0)
    .map(([key, r]) => ({ key, rate: r.rate, errors: r.errors }))
    .sort((a, b) => b.errors - a.errors || b.rate - a.rate)
    .slice(0, count);
}