/**
 * App settings for the typing test report header and pass criteria,
 * persisted in localStorage. Loading never throws: anything missing,
 * corrupt or out of range falls back to (or is clamped into) sane values.
 */

export interface AppSettings {
  accountName: string;
  instituteName: string;
  /** Minimum net WPM required to pass a timed test. */
  minWpm: number;
  /** Minimum accuracy (%) required to pass a timed test. */
  minAccuracy: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  accountName: "Huzaifa",
  instituteName: "TypingERA Institute",
  minWpm: 30,
  minAccuracy: 90,
};

export const SETTINGS_STORAGE_KEY = "typingera-settings";

function cleanName(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function cleanNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Validate arbitrary input into a complete, in-range AppSettings. */
export function sanitizeSettings(input: Partial<AppSettings> | null | undefined): AppSettings {
  const raw = input ?? {};
  return {
    accountName: cleanName(raw.accountName, DEFAULT_SETTINGS.accountName),
    instituteName: cleanName(raw.instituteName, DEFAULT_SETTINGS.instituteName),
    minWpm: cleanNumber(raw.minWpm, DEFAULT_SETTINGS.minWpm, 1, 200),
    minAccuracy: cleanNumber(raw.minAccuracy, DEFAULT_SETTINGS.minAccuracy, 1, 100),
  };
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Persist settings (sanitized first) and return what was saved. */
export function saveSettings(settings: AppSettings): AppSettings {
  const clean = sanitizeSettings(settings);
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // storage unavailable — settings simply won't persist
  }
  return clean;
}
