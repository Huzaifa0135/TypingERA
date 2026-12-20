export interface KeystrokeEvent {
  key: string;
  timestamp: number;
  correct: boolean;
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