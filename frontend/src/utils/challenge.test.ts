import { describe, expect, it } from "vitest";
import { decodeChallenge, encodeChallenge } from "./challenge";

describe("challenge link encode/decode", () => {
  it("round-trips a normal challenge", () => {
    const c = { title: "Sprint 1", text: "the quick brown fox jumps over the lazy dog", wpm: 55, accuracy: 97.5 };
    expect(decodeChallenge(encodeChallenge(c))).toEqual(c);
  });

  it("is unicode-safe (Urdu + symbols)", () => {
    const c = { title: "اردو چیلنج ⚡", text: "محنت کامیابی کی کنجی ہے — type fast! {code} [100%]", wpm: 42, accuracy: 99 };
    expect(decodeChallenge(encodeChallenge(c))).toEqual(c);
  });

  it("produces URL-safe output", () => {
    const encoded = encodeChallenge({ title: "x?y&z", text: "a+b/c=d?e&f#g ".repeat(3), wpm: 60, accuracy: 100 });
    expect(encoded).not.toMatch(/[+/=]/);
  });

  it("rejects malformed input", () => {
    expect(decodeChallenge(null)).toBeNull();
    expect(decodeChallenge("")).toBeNull();
    expect(decodeChallenge("!!!not-base64!!!")).toBeNull();
    expect(decodeChallenge(btoa(JSON.stringify({ text: "short", wpm: 50 })))).toBeNull();
    expect(decodeChallenge(btoa(JSON.stringify({ text: "long enough text here", wpm: 9999 })))).toBeNull();
  });
});
