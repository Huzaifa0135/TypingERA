import { describe, it, expect } from "vitest";
import { generateDrillText } from "./drill-generator";

describe("generateDrillText — Module 3 criterion 4", () => {
  it("embeds each of the top 3 weak keys in real words", () => {
    const drill = generateDrillText(["q", "z", "j"], 25);
    for (const key of ["q", "z", "j"]) {
      expect(drill).toContain(key);
    }
    expect(drill.split(" ")).toHaveLength(25);
  });

  it("still produces a drill with no weak keys", () => {
    expect(generateDrillText([], 10).split(" ")).toHaveLength(10);
  });
});

describe("generateDrillText — every letter can be drilled", () => {
  it("embeds any single weak key a-z in the drill", () => {
    for (const key of "abcdefghijklmnopqrstuvwxyz") {
      expect(generateDrillText([key], 25)).toContain(key);
    }
  });
});
