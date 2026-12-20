import { useEffect, useRef, useState } from "react";
import { LessonEngine } from "../engine/lesson-engine";
import { VirtualKeyboard } from "./VirtualKeyboard";
import { playErrorSound, playKeySound } from "../data/audio-service";

interface Props {
  targetText: string;
  onComplete: (
    wpm: number,
    accuracy: number,
    errorCountByKey: Record<string, number>,
    events: { key: string; timestamp: number; correct: boolean }[]
  ) => void;
}

export function TypingArea({ targetText, onComplete }: Props) {
  const engineRef = useRef(new LessonEngine({ targetText }));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stats, setStats] = useState({ wpm: 0, accuracy: 100 });
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    engineRef.current.reset();
    setCurrentIndex(0);
    setStats({ wpm: 0, accuracy: 100 });
    setErrorIndex(null);
  }, [targetText]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return;
      e.preventDefault();

      const engine = engineRef.current;
      const beforeIndex = engine.getCurrentIndex();
      const expected = targetText[beforeIndex];
      const isWrong = e.key !== expected;

      engine.handleKey(e.key);

      const newIndex = engine.getCurrentIndex();
      setCurrentIndex(newIndex);

      const s = engine.getStats();
      setStats({ wpm: s.wpm, accuracy: s.accuracy });

      if (isWrong) {
        setErrorIndex(beforeIndex);
        if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
        errorTimerRef.current = window.setTimeout(() => {
          setErrorIndex(null);
        }, 400);
        playErrorSound();
      } else {
        playKeySound();
      }

      if (engine.isComplete()) {
        onComplete(s.wpm, s.accuracy, s.errorCountByKey, engine.getEvents());
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
    };
  }, [onComplete, targetText]);

  return (
    <div className="space-y-4">
      <div className="flex gap-6 text-sm text-gray-600">
        <span>WPM: <strong>{stats.wpm}</strong></span>
        <span>Accuracy: <strong>{stats.accuracy}%</strong></span>
      </div>
      <div className="font-mono text-xl leading-relaxed">
        {targetText.split("").map((char, i) => {
          let className = "text-gray-400";
          if (i < currentIndex) {
            className = "text-green-600";
          } else if (i === currentIndex) {
            className = "bg-yellow-200";
          }
          if (i === errorIndex) {
            className = "bg-red-500 text-white animate-pulse";
          }
          return (
            <span key={i} className={className}>
              {char}
            </span>
          );
        })}
      </div>
      <VirtualKeyboard nextKey={targetText[currentIndex] ?? null} />
    </div>
  );
}