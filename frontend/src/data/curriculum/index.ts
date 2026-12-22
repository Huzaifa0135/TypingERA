import { workplaceTexts, TextEntry } from "./workplace";
import { programmingTexts } from "./programming";
import { dailyTexts } from "./daily";
import { sprintTexts } from "./sprint";
import { romanUrduTexts } from "./roman-urdu";

export type { TextEntry };

export const libraryLabels: Record<string, string> = {
  sprint: "Sprint",
  workplace: "Workplace",
  programming: "Code",
  daily: "Daily",
  "roman-urdu": "Roman Urdu",
};

export const libraries: Record<string, TextEntry[]> = {
  sprint: sprintTexts,
  workplace: workplaceTexts,
  programming: programmingTexts,
  daily: dailyTexts,
  "roman-urdu": romanUrduTexts,
};

