import { EloState, INITIAL_ELO } from "../engine/elo-calculator";

const ELO_KEY = "typingera-elo";
const LEGACY_ELO_KEY = "typeera-elo";

/** Elo rating (Module 5): starts at 1000, persisted across visits. */
export function loadElo(): EloState {
  try {
    const raw = localStorage.getItem(ELO_KEY) ?? localStorage.getItem(LEGACY_ELO_KEY);
    if (!raw) return { rating: INITIAL_ELO, matchesPlayed: 0 };
    const parsed = JSON.parse(raw) as EloState;
    return typeof parsed.rating === "number" && typeof parsed.matchesPlayed === "number"
      ? parsed
      : { rating: INITIAL_ELO, matchesPlayed: 0 };
  } catch {
    return { rating: INITIAL_ELO, matchesPlayed: 0 };
  }
}

export function saveElo(state: EloState): void {
  try {
    localStorage.setItem(ELO_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable — rating simply won't persist
  }
}
