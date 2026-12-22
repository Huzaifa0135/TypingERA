export interface KeystrokeEvent {
  key: string;
  timestamp: number;
  correct: boolean;
  /** The character that should have been typed (for weak-key attribution). */
  expectedKey?: string;
}

export interface SessionStats {
  wpm: number;
  accuracy: number;
  totalChars: number;
  correctChars: number;
  errorCountByKey: Record<string, number>;
}

export interface LessonEngineConfig {
  targetText: string;
}