import { KeystrokeEvent, LessonEngineConfig, SessionStats } from "./types";
import { calculateStats } from "./stats-calculator";

export class LessonEngine {
  private targetText: string;
  private events: KeystrokeEvent[] = [];
  private startTime: number | null = null;
  private currentIndex = 0;

  constructor(config: LessonEngineConfig) {
    this.targetText = config.targetText;
  }

  handleKey(key: string): void {
    if (this.startTime === null) this.startTime = Date.now();

    const expected = this.targetText[this.currentIndex];
    const correct = key === expected;

    this.events.push({ key, timestamp: Date.now(), correct, expectedKey: expected });
    this.currentIndex++;
  }

  isComplete(): boolean {
    return this.currentIndex >= this.targetText.length;
  }

  getStats(): SessionStats {
    const endTime = Date.now();
    const start = this.startTime ?? endTime;
    return calculateStats(this.events, start, endTime);
  }

  getEvents(): KeystrokeEvent[] {
    return [...this.events];
  }

  reset(): void {
    this.events = [];
    this.startTime = null;
    this.currentIndex = 0;
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  getTargetText(): string {
    return this.targetText;
  }

  /**
   * Grow the target text mid-session (e.g. append the next paragraph in a
   * timed test). The new text must start with the current target, so the
   * typed prefix and all recorded events stay valid; anything else is
   * ignored. Returns true when the target was extended.
   */
  extendText(fullText: string): boolean {
    if (!fullText.startsWith(this.targetText)) return false;
    this.targetText = fullText;
    return true;
  }
}