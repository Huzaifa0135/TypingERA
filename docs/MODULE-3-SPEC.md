# Module 3: Diagnosis Engine Upgrade — Spec

## Hypothesis
Precise keystroke-level diagnosis (full heatmap + bigram analysis) helps users improve faster than a basic Top 3 report.

## Input
- KeystrokeEvent[] from a session (key, timestamp, correct)
- targetText string

## Output
- keyErrorRates: Record<string, { errors: number; total: number; rate: number }>
- bigramLatencies: Array<{ bigram: string; avgMs: number; count: number }>
- skillScore: number (0–100 composite)
- generatedDrillText: string (embeds weak keys into real words)

## Acceptance Criteria
1. Full 26-key error-rate matrix computed for every session
2. Bigram transition latency computed for top 10 slowest pairs
3. Skill Score = weighted composite (WPM 40%, accuracy 40%, consistency 20%)
4. Weakness-driven drill text embeds the user's top 3 weak keys in real words
5. WeaknessHeatmap.tsx renders a color-coded keyboard (green→red by error rate)
6. Unit tests pass for error attribution, bigram analysis, and skill score