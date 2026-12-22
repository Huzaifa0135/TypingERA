import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LessonEngine } from "../../engine/lesson-engine";
import { VirtualKeyboard } from "./VirtualKeyboard";
import { GlowBar } from "../ui/fx";
import { StatItem } from "../ui/primitives";
import { playErrorSound, playKeySound } from "../../data/audio-service";
import { formatElapsed } from "../../utils/format";

export interface TypingProgress {
  wpm: number;
  accuracy: number;
  errors: number;
  index: number;
  progress: number; // 0-1
  elapsedMs: number;
}

interface Props {
  targetText: string;
  resetKey?: number;
  soundOn?: boolean;
  showKeyboard?: boolean;
  /** Practice page shows live stats in its insights column instead. */
  showStats?: boolean;
  onComplete: (
    wpm: number,
    accuracy: number,
    errorCountByKey: Record<string, number>,
    events: { key: string; timestamp: number; correct: boolean }[]
  ) => void;
  onProgress?: (p: TypingProgress) => void;
}

/**
 * The typing tool itself, designed to sit inside the page's single panel:
 * thin live-stats row, large text with sliding caret, backlit keyboard.
 */
export function TypingArea({
  targetText,
  resetKey = 0,
  soundOn = true,
  showKeyboard = true,
  showStats = true,
  onComplete,
  onProgress,
}: Props) {
  const engineRef = useRef(new LessonEngine({ targetText }));
  const callbacksRef = useRef({ onComplete, onProgress });
  callbacksRef.current = { onComplete, onProgress };
  const inputRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [wrongIndices, setWrongIndices] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState({ wpm: 0, accuracy: 100, errors: 0 });
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const [elapsedMs, setElapsedMs] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [lastPressed, setLastPressed] = useState<{ key: string; correct: boolean; nonce: number } | null>(null);
  const [lastWrong, setLastWrong] = useState<{ index: number; nonce: number } | null>(null);
  const [caret, setCaret] = useState<{ x: number; y: number; h: number; w: number } | null>(null);
  const doneRef = useRef(false);

  const reset = useCallback(() => {
    engineRef.current = new LessonEngine({ targetText });
    doneRef.current = false;
    setCurrentIndex(0);
    setWrongIndices(new Set());
    setStats({ wpm: 0, accuracy: 100, errors: 0 });
    setElapsedMs(0);
    setStartedAt(null);
    setLastPressed(null);
    setLastWrong(null);
  }, [targetText]);

  useEffect(reset, [reset, resetKey]);

  useEffect(() => {
    if (startedAt === null) return;
    const t = window.setInterval(() => {
      const ms = Date.now() - startedAt;
      setElapsedMs(ms);
      callbacksRef.current.onProgress?.({
        wpm: statsRef.current.wpm,
        accuracy: statsRef.current.accuracy,
        errors: statsRef.current.errors,
        index: engineRef.current.getCurrentIndex(),
        progress: targetText.length
          ? engineRef.current.getCurrentIndex() / targetText.length
          : 0,
        elapsedMs: ms,
      });
    }, 250);
    return () => window.clearInterval(t);
  }, [startedAt, targetText.length]);

  /* Sliding caret: measure the current character, spring to it. */
  const measureCaret = useCallback(() => {
    const container = textRef.current;
    const el = charRefs.current[currentIndex] ?? charRefs.current[targetText.length - 1];
    if (!container || !el) return;
    const c = container.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const atEnd = currentIndex >= targetText.length;
    setCaret({ x: r.left - c.left + (atEnd ? r.width : 0), y: r.top - c.top, h: r.height, w: Math.max(r.width, 10) });
  }, [currentIndex, targetText.length]);

  useLayoutEffect(measureCaret, [measureCaret, targetText]);
  useEffect(() => {
    window.addEventListener("resize", measureCaret);
    document.fonts?.ready.then(measureCaret).catch(() => undefined);
    return () => window.removeEventListener("resize", measureCaret);
  }, [measureCaret]);

  const handleChar = useCallback(
    (key: string) => {
      if (doneRef.current || key.length !== 1) return;
      const engine = engineRef.current;
      const beforeIndex = engine.getCurrentIndex();
      const expected = targetText[beforeIndex];
      if (expected === undefined) return;
      const correct = key === expected;

      if (startedAt === null) setStartedAt(Date.now());
      engine.handleKey(key);
      const newIndex = engine.getCurrentIndex();
      setCurrentIndex(newIndex);
      setLastPressed({ key, correct, nonce: Date.now() });
      if (!correct) {
        setWrongIndices((prev) => new Set(prev).add(beforeIndex));
        setLastWrong({ index: beforeIndex, nonce: Date.now() });
        if (soundOn) playErrorSound();
      } else if (soundOn) {
        playKeySound();
      }

      const s = engine.getStats();
      const errors = s.totalChars - s.correctChars;
      setStats({ wpm: s.wpm, accuracy: s.accuracy, errors });
      callbacksRef.current.onProgress?.({
        wpm: s.wpm,
        accuracy: s.accuracy,
        errors,
        index: newIndex,
        progress: targetText.length ? newIndex / targetText.length : 0,
        elapsedMs: startedAt ? Date.now() - startedAt : 0,
      });

      if (engine.isComplete()) {
        doneRef.current = true;
        callbacksRef.current.onComplete(s.wpm, s.accuracy, s.errorCountByKey, engine.getEvents());
      }
    },
    [targetText, soundOn, startedAt]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable || (target.tagName === "INPUT" && target !== inputRef.current))) return;
      if (target?.tagName === "BUTTON" && e.key === " ") return; // Space activates the focused button
      if (e.key.length !== 1) return;
      e.preventDefault();
      handleChar(e.key);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleChar]);

  const progress = targetText.length ? Math.round((currentIndex / targetText.length) * 100) : 0;

  const wordBounds = useMemo(() => {
    let start = currentIndex;
    while (start > 0 && targetText[start - 1] !== " ") start--;
    let end = currentIndex;
    while (end < targetText.length && targetText[end] !== " ") end++;
    return { start, end };
  }, [currentIndex, targetText]);

  return (
    <div className="space-y-5">
      {/* Thin live-stats row (hidden when page shows its own insights) */}
      {showStats && (
      <div>
        <div className="grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-5">
          <StatItem label="WPM" value={stats.wpm} />
          <StatItem label="Accuracy" value={`${stats.accuracy}%`} />
          <StatItem label="Errors" value={stats.errors} danger={stats.errors > 0} />
          <StatItem label="Time" value={formatElapsed(elapsedMs)} />
          <StatItem label="Progress" value={`${progress}%`} />
        </div>
        <div className="mt-3">
          <GlowBar pct={progress} className="h-1.5" />
        </div>
      </div>
      )}

      {/* Typing text */}
      <div
        className={`relative cursor-text rounded-xl border bg-[#070c10] px-4 pb-5 pt-4 transition-colors duration-200 sm:px-7 sm:pb-6 sm:pt-5 ${
          focused ? "border-matrix/50" : "border-[#1c262e]"
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Hidden input summons the on-screen keyboard on mobile; desktop uses global keydown. */}
        <input
          ref={inputRef}
          className="pointer-events-none absolute h-0 w-0 opacity-0"
          aria-label="Typing input"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const v = e.target.value;
            if (v) handleChar(v[v.length - 1]);
            e.target.value = "";
          }}
        />
        <div className="mb-3 flex items-center justify-end gap-3">
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest ${
              startedAt ? "bg-matrix/15 text-matrix" : "bg-white/5 text-ash"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${startedAt ? "animate-pulse bg-matrix shadow-glow-sm" : "bg-gray-500"}`} />
            {startedAt ? "LIVE" : "READY"}
          </span>
          <span className="font-mono text-sm tabular-nums text-red-300/90">
            {formatElapsed(elapsedMs)}
          </span>
        </div>
        <p
          ref={textRef}
          className="relative whitespace-pre-wrap break-words font-mono font-medium leading-[1.8] tracking-wide"
          style={{ fontSize: "clamp(16px, 2.1vw, 26px)" }}
        >
          {caret && (
            <motion.span
              aria-hidden="true"
              className="animate-caretglow pointer-events-none absolute left-0 top-0 rounded-[4px] border-2 border-matrix bg-matrix/10 shadow-glow-sm"
              initial={false}
              animate={{ x: caret.x - 1, y: caret.y + 2, height: Math.max(16, caret.h - 4), width: caret.w + 2 }}
              transition={{ type: "spring", stiffness: 700, damping: 42, mass: 0.6 }}
            />
          )}
          {targetText.split("").map((char, i) => {
            const inWord = i >= wordBounds.start && i < wordBounds.end;
            let className = inWord ? "text-gray-300" : "text-gray-500";
            if (i < currentIndex) {
              className = wrongIndices.has(i)
                ? "text-red-400 underline decoration-red-500 decoration-wavy underline-offset-4"
                : "text-matrix [text-shadow:0_0_10px_rgba(0,255,65,0.45)]";
            } else if (i === currentIndex) {
              className = "text-white";
            }
            const shake = lastWrong?.index === i;
            return (
              <motion.span
                key={`${i}-${shake ? lastWrong.nonce : 0}`}
                ref={(el) => {
                  charRefs.current[i] = el;
                }}
                className={`${className} ${inWord && i >= currentIndex ? "rounded-[4px] bg-matrix/[0.07]" : ""} transition-colors duration-100`}
                animate={shake ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
              >
                {char}
              </motion.span>
            );
          })}
        </p>
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs text-ash">
            <span className="flex items-center gap-1.5 font-mono tabular-nums">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2ee66b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12h4l2.5-6 4 12L16 12h5" />
              </svg>
              {stats.wpm} WPM
              {!startedAt && <span className="ml-2 font-sans">Click here and start typing</span>}
            </span>
            <span className="font-mono tabular-nums">{progress}%</span>
          </div>
          <div className="mt-2">
            <GlowBar pct={progress} className="h-[3px]" />
          </div>
        </div>
      </div>

      {/* Backlit keyboard */}
      <AnimatePresence initial={false}>
        {showKeyboard && (
          <motion.div
            key="keyboard"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 30 }}
            className="overflow-hidden"
          >
            <VirtualKeyboard nextKey={targetText[currentIndex] ?? null} lastPressed={lastPressed} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
