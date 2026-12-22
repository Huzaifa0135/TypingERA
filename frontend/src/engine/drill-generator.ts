// Simple word list containing common patterns for weak-key embedding
const WORD_POOL = [
  "the", "that", "this", "with", "have", "from", "they", "will", "would", "there",
  "their", "about", "which", "when", "make", "like", "time", "just", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "over", "think", "also", "back",
  "after", "work", "first", "well", "even", "want", "because", "these", "give", "most",
  "quick", "jump", "quiz", "jazz", "zebra", "box", "fox", "exact", "vivid", "queue",
  "fix", "six", "mix", "next", "extra", "oxygen", "puzzle", "breeze", "freeze", "wizard",
];

export function generateDrillText(weakKeys: string[], wordCount = 25): string {
  if (weakKeys.length === 0) {
    return WORD_POOL.slice(0, wordCount).join(" ");
  }
  const weakSet = new Set(weakKeys.map((k) => k.toLowerCase()));

  const scored = WORD_POOL.map((w) => {
    const hits = [...w].filter((c) => weakSet.has(c)).length;
    return { word: w, hits };
  }).sort((a, b) => b.hits - a.hits);

  const topWords = scored.filter((s) => s.hits > 0).map((s) => s.word);
  const filler = scored.filter((s) => s.hits === 0).map((s) => s.word);

  const result: string[] = [];
  while (result.length < wordCount) {
    if (topWords.length > 0 && result.length % 3 !== 2) {
      result.push(topWords[result.length % topWords.length]);
    } else {
      result.push(filler[result.length % filler.length]);
    }
  }
  return result.join(" ");
}