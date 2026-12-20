import { workplaceTexts, TextEntry } from "./workplace";
import { programmingTexts } from "./programming";
import { dailyTexts } from "./daily";

export type { TextEntry };

export const libraries: Record<string, TextEntry[]> = {
  workplace: workplaceTexts,
  programming: programmingTexts,
  daily: dailyTexts,
};

export function getAllTexts(): TextEntry[] {
  return [...workplaceTexts, ...programmingTexts, ...dailyTexts];
}