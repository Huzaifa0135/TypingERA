export interface EloState {
  rating: number;
  matchesPlayed: number;
}

export const INITIAL_ELO = 1000;

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function kFactor(matchesPlayed: number): number {
  return matchesPlayed < 30 ? 40 : 20;
}

export function updateElo(
  state: EloState,
  opponentRating: number,
  actualScore: number // 1 = win, 0.5 = draw, 0 = loss
): EloState {
  const expected = expectedScore(state.rating, opponentRating);
  const k = kFactor(state.matchesPlayed);
  const newRating = Math.round(state.rating + k * (actualScore - expected));
  return {
    rating: newRating,
    matchesPlayed: state.matchesPlayed + 1,
  };
}

export function compositeScore(wpm: number, accuracy: number): number {
  return wpm * (accuracy / 100);
}