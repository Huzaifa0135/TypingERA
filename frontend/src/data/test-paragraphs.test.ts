import { describe, it, expect } from "vitest";
import { TEST_PARAGRAPHS, pickRandomParagraph } from "./test-paragraphs";

describe("TEST_PARAGRAPHS pool", () => {
  it("has at least 32 unique paragraphs of 45-80 plain-ASCII words", () => {
    expect(TEST_PARAGRAPHS.length).toBeGreaterThanOrEqual(32);
    const ids = new Set(TEST_PARAGRAPHS.map((p) => p.id));
    const texts = new Set(TEST_PARAGRAPHS.map((p) => p.text));
    expect(ids.size).toBe(TEST_PARAGRAPHS.length);
    expect(texts.size).toBe(TEST_PARAGRAPHS.length);

    for (const paragraph of TEST_PARAGRAPHS) {
      const words = paragraph.text.trim().split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(45);
      expect(words).toBeLessThanOrEqual(80);
      // Plain ASCII only (straight apostrophes, no smart quotes/dashes).
      expect(/^[\x20-\x7E]+$/.test(paragraph.text)).toBe(true);
      expect(paragraph.title.length).toBeGreaterThan(0);
    }
  });

  it("covers varied categories", () => {
    const categories = new Set(TEST_PARAGRAPHS.map((p) => p.category));
    expect(categories.size).toBeGreaterThanOrEqual(6);
  });
});

describe("pickRandomParagraph", () => {
  it("returns a paragraph from the pool", () => {
    expect(TEST_PARAGRAPHS).toContain(pickRandomParagraph(undefined, () => 0));
    expect(TEST_PARAGRAPHS).toContain(pickRandomParagraph(undefined, () => 0.999999));
    expect(pickRandomParagraph(undefined, () => 0).id).toBe(TEST_PARAGRAPHS[0].id);
  });

  it("never returns the excluded paragraph", () => {
    for (const excluded of [TEST_PARAGRAPHS[0], TEST_PARAGRAPHS[10], TEST_PARAGRAPHS[TEST_PARAGRAPHS.length - 1]]) {
      for (let i = 0; i < 100; i++) {
        const picked = pickRandomParagraph(excluded.id, () => i / 100);
        expect(picked.id).not.toBe(excluded.id);
      }
      // Even a roll of exactly 0 skips the excluded first paragraph.
      expect(pickRandomParagraph(excluded.id, () => 0).id).not.toBe(excluded.id);
    }
  });

  it("ignores an unknown excludeId and clamps out-of-range rng values", () => {
    expect(TEST_PARAGRAPHS).toContain(pickRandomParagraph("nope", () => 0.5));
    expect(TEST_PARAGRAPHS).toContain(pickRandomParagraph(undefined, () => 1));
    expect(TEST_PARAGRAPHS).toContain(pickRandomParagraph(undefined, () => -5));
  });
});
