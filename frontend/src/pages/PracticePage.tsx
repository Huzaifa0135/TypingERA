import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Panel, SectionHead } from "../components/ui/primitives";
import { TypingArea, TypingProgress } from "../components/typing/TypingArea";
import { ResultsPanel } from "../components/typing/ResultsPanel";
import { WeaknessHeatmap } from "../components/typing/WeaknessHeatmap";
import { SessionInsights, WeakKeyRow } from "../components/typing/SessionInsights";
import { SessionRecord } from "../data/progress-store";
import type { Tab } from "../components/layout/AppShell";
import { libraries, libraryLabels, TextEntry } from "../data/curriculum";
import { saveSession, getTopWeakKeys } from "../data/progress-store";
import { saveGhost } from "../data/ghost-store";
import { loadElo } from "../data/elo-store";
import {
  computeKeyErrorRates,
  computeBigramLatencies,
  getTopWeakKeys as getTopWeakByRate,
  KeyErrorRate,
  BigramLatency,
} from "../engine/error-attributor";
import { computeSkillScore } from "../engine/skill-score";
import { generateDrillText } from "../engine/drill-generator";
import { buildChallengeUrl } from "../utils/challenge";

interface FullResult {
  wpm: number;
  accuracy: number;
  errorCountByKey: Record<string, number>;
  keyRates: Record<string, KeyErrorRate>;
  bigrams: BigramLatency[];
  skillScore: number;
  drillText: string;
  weakKeys: string[];
}

interface Props {
  soundOn: boolean;
  showKeyboard: boolean;
  onSessionSaved: () => void;
  sessions: SessionRecord[];
  onNavigate: (tab: Tab) => void;
}

const MODE_ICONS: Record<string, string> = {
  sprint: "M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z",
  workplace: "M3 8h18v11H3zM9 8V5h6v3M3 13h18",
  programming: "M8 6l-6 6 6 6M16 6l6 6-6 6",
  daily: "M5 5h14v16H5zM5 9h14M8 3v4M16 3v4",
  "roman-urdu": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z",
  custom: "M5 8h9M18 8h1M5 16h3M12 16h7M14 5v6M8 13v6",
};

const MODE_OPTIONS = [
  ...Object.keys(libraries).map((lib) => ({ id: lib, label: libraryLabels[lib] ?? lib })),
  { id: "custom", label: "Custom" },
];

const STEPS = [
  { n: 1, title: "Choose a mode", sub: "Select your challenge" },
  { n: 2, title: "Click and type", sub: "Focus on the text" },
  { n: 3, title: "See your result", sub: "Track your progress" },
];

const IDLE_LIVE: TypingProgress = {
  wpm: 0,
  accuracy: 100,
  errors: 0,
  index: 0,
  progress: 0,
  elapsedMs: 0,
};

/**
 * V4 Practice workspace: main typing card (2/3) + insights column (1/3)
 * on xl screens; stacked in logical order below that.
 */
export function PracticePage({ soundOn, showKeyboard, onSessionSaved, sessions, onNavigate }: Props) {
  const [mode, setMode] = useState<string>("sprint");
  const [activeText, setActiveText] = useState<TextEntry>(libraries.sprint[0]);
  const [result, setResult] = useState<FullResult | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [customText, setCustomText] = useState("");
  const [live, setLive] = useState<TypingProgress>(IDLE_LIVE);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* PNG footer shortcuts: Tab restarts, Esc resets. Ignored while
     typing in a form field so accessibility/navigation still works. */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target && (target.tagName === "TEXTAREA" || target.tagName === "SELECT" ||
          (target.tagName === "INPUT" && target.getAttribute("aria-label") !== "Typing input"));
      if (inField) return;
      // Only hijack Tab while actually typing (focus in the typing input
      // or on the page body). If focus is on a button/link, Tab must keep
      // its normal keyboard-navigation job.
      const typingFocus =
        !target || target === document.body ||
        (target.tagName === "INPUT" && target.getAttribute("aria-label") === "Typing input");
      if (e.key === "Tab" && typingFocus) {
        e.preventDefault();
        restart();
      } else if (e.key === "Escape") {
        restart();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeText.id]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const close = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [dropdownOpen]);

  const libTexts = useMemo(() => libraries[mode] ?? [], [mode]);

  const loadText = (t: TextEntry) => {
    setActiveText(t);
    setResult(null);
    setLive(IDLE_LIVE);
    setResetKey((k) => k + 1);
  };

  const restart = () => {
    setResult(null);
    setLive(IDLE_LIVE);
    setResetKey((k) => k + 1);
  };

  const changeMode = (next: string) => {
    setMode(next);
    if (next !== "custom" && libraries[next]?.[0]) loadText(libraries[next][0]);
  };

  const handleComplete = async (
    wpm: number,
    accuracy: number,
    errorCountByKey: Record<string, number>,
    events: { key: string; timestamp: number; correct: boolean }[]
  ) => {
    const keyRates = computeKeyErrorRates(events, activeText.text);
    const bigrams = computeBigramLatencies(events, activeText.text, 1);
    const skillScore = computeSkillScore({ wpm, accuracy, events });
    const weakKeys = getTopWeakByRate(keyRates, 3).map((w) => w.key);
    const drillText = generateDrillText(weakKeys, 25);

    setResult({ wpm, accuracy, errorCountByKey, keyRates, bigrams, skillScore, drillText, weakKeys });
    setLive((p) => ({ ...p, wpm, accuracy, progress: 1 }));

    try {
      await saveSession({
      textId: activeText.id,
      wpm,
      accuracy,
      errorCountByKey,
      skillScore,
      keyRates,
      completedAt: Date.now(),
      });
      await saveGhost({
        name: activeText.title,
        textId: activeText.id,
        targetText: activeText.text,
        events,
        wpm,
        accuracy,
        elo: loadElo().rating,
        createdAt: Date.now(),
      });
    } catch {
      // IndexedDB unavailable (private mode / file://): result still shows,
      // it just is not persisted.
    }
    onSessionSaved();
  };

  const startDrill = () => {
    if (!result) return;
    loadText({
      id: `drill-${Date.now()}`,
      title: `Weak-key drill (${result.weakKeys.join(" ") || "general"})`,
      category: "sprint",
      text: result.drillText,
    });
  };

  const copyChallenge = async (): Promise<boolean> => {
    if (!result) return false;
    const url = buildChallengeUrl({
      title: activeText.title,
      text: activeText.text,
      wpm: result.wpm,
      accuracy: result.accuracy,
    });
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      return false;
    }
  };

  const loadCustom = () => {
    const text = customText.replace(/\s+/g, " ").trim();
    if (text.length < 20) return;
    loadText({ id: `custom-${Date.now()}`, title: "Custom text", category: "daily", text: text.slice(0, 2000) });
  };

  const weakRows: WeakKeyRow[] = useMemo(() => {
    const rates = result?.keyRates ?? sessions.find((x) => x.keyRates)?.keyRates;
    if (rates) {
      return Object.entries(rates)
        .filter(([, r]) => r.errors > 0)
        .map(([key, r]) => ({ key, rate: r.rate, errors: r.errors }))
        .sort((a, b) => b.rate - a.rate)
        .slice(0, 3);
    }
    const agg: Record<string, number> = {};
    for (const sess of sessions) {
      for (const [k, v] of Object.entries(sess.errorCountByKey)) agg[k] = (agg[k] ?? 0) + v;
    }
    const total = Object.values(agg).reduce((a, b) => a + b, 0);
    return getTopWeakKeys(agg, 3).map(({ key, errors }) => ({
      key,
      errors,
      rate: total ? errors / total : 0,
    }));
  }, [result, sessions]);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2.05fr)_minmax(280px,1fr)] xl:grid-cols-[minmax(0,2.05fr)_minmax(320px,1fr)]">
      {/* Main typing card */}
      <Panel>
        <div className="space-y-5">
          {/* Toolbar from the approved PNG: mode pills + text dropdown */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-start gap-3">
              <div
                role="tablist"
                aria-label="Practice mode"
                className="no-scrollbar flex max-w-full flex-1 gap-2 overflow-x-auto pb-0.5"
              >
                {MODE_OPTIONS.map((opt) => {
                  const active = opt.id === mode;
                  return (
                    <button
                      key={opt.id}
                      role="tab"
                      aria-selected={active}
                      onClick={() => changeMode(opt.id)}
                      className={`relative flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] px-4 py-2 text-sm font-semibold transition-colors duration-150 ${
                        active
                          ? "text-black"
                          : "border border-[#1c262e] bg-[#0b1116] text-gray-300 hover:border-matrix/40 hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="practice-mode-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-[10px] bg-gradient-to-b from-[#4dff8a] to-[#2ee66b] shadow-glow-sm"
                        />
                      )}
                      <svg className="relative" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={MODE_ICONS[opt.id] ?? MODE_ICONS.custom} />
                      </svg>
                      <span className="relative">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {mode !== "custom" && (
                <div ref={dropdownRef} className="relative shrink-0">
                  <button
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-haspopup="listbox"
                    aria-expanded={dropdownOpen}
                    title="Choose a text"
                    className="flex min-h-[52px] items-center gap-3 rounded-xl border border-[#1c262e] bg-[#0b1116] px-3.5 py-1.5 text-left transition-colors hover:border-matrix/40"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 2h9l5 5v15H6z" />
                      <path d="M14 2v6h6" />
                    </svg>
                    <span className="min-w-0">
                      <span className="block max-w-[160px] truncate text-sm font-medium text-gray-100">
                        {activeText.title}
                      </span>
                      <span className="block text-xs text-ash">
                        {activeText.text.trim().split(/\s+/).length} words
                      </span>
                    </span>
                    <svg className={`shrink-0 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.ul
                        role="listbox"
                        aria-label="Choose a text"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-xl border border-[#1c262e] bg-[#0d141b] shadow-2xl"
                      >
                        {libTexts.map((t) => (
                          <li key={t.id}>
                            <button
                              role="option"
                              aria-selected={t.id === activeText.id}
                              onClick={() => {
                                loadText(t);
                                setDropdownOpen(false);
                              }}
                              className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-matrix/[0.08] ${
                                t.id === activeText.id ? "text-matrix" : "text-gray-200"
                              }`}
                            >
                              <span className="min-w-0 truncate">{t.title}</span>
                              <span className="shrink-0 text-xs text-ash">
                                {t.text.trim().split(/\s+/).length} words
                              </span>
                            </button>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* 3-step row from the PNG */}
            <ol className="flex flex-wrap items-center gap-x-5 gap-y-3" aria-label="How to use">
              {STEPS.map((step, i) => (
                <li key={step.n} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-matrix/60 font-mono text-sm font-bold text-matrix">
                    {step.n}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold leading-tight text-white">{step.title}</span>
                    <span className="block text-xs leading-tight text-ash">{step.sub}</span>
                  </span>
                  {i < STEPS.length - 1 && (
                    <span aria-hidden="true" className="ml-2 hidden w-14 border-t border-dashed border-gray-700 2xl:block" />
                  )}
                </li>
              ))}
            </ol>

            {mode === "custom" ? (
              <div className="space-y-2.5">
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  rows={3}
                  placeholder="Paste your own text here (minimum 20 characters) — an email, code, notes, anything."
                  className="w-full rounded-xl border border-edge bg-[#0a0e11] p-3.5 text-sm text-gray-100 outline-none transition-colors placeholder:text-gray-600 focus:border-matrix/60"
                />
                <button onClick={loadCustom} disabled={customText.trim().length < 20} className="btn">
                  Load custom text
                </button>
              </div>
            ) : null}
          </div>

          {/* Typing tool, or results in its place */}
          <AnimatePresence mode="wait" initial={false}>
            {result ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="space-y-6"
              >
                <ResultsPanel
                  wpm={result.wpm}
                  accuracy={result.accuracy}
                  errorCountByKey={result.errorCountByKey}
                  skillScore={result.skillScore}
                  onTryAgain={restart}
                  onStartDrill={startDrill}
                  onCopyChallenge={copyChallenge}
                />

                <div className="grid gap-6 border-t border-edge pt-6 md:grid-cols-2">
                  <div>
                    <SectionHead title="Error heatmap" />
                    <div className="pt-4">
                      <WeaknessHeatmap rates={result.keyRates} />
                    </div>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <SectionHead title="Slowest transitions" />
                      {result.bigrams.length === 0 ? (
                        <p className="pt-3 text-sm text-ash">
                          Not enough repeated letter pairs to measure.
                        </p>
                      ) : (
                        <ul className="divide-y divide-white/[0.05] pt-1 text-sm">
                          {result.bigrams.slice(0, 10).map((b) => (
                            <li key={b.bigram} className="flex items-center justify-between py-2">
                              <span className="font-mono text-matrix">
                                &quot;{b.bigram.replace(/ /g, "␣")}&quot;
                              </span>
                              <span className="tabular-nums text-ash">
                                {b.avgMs} ms avg · {b.count}x
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <SectionHead title="Generated weak-key drill" />
                      <p className="pt-3 font-mono text-sm leading-relaxed text-gray-300">
                        {result.drillText}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`typing-${activeText.id}-${resetKey}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <TypingArea
                  targetText={activeText.text}
                  resetKey={resetKey}
                  soundOn={soundOn}
                  showKeyboard={showKeyboard}
                  showStats={false}
                  onProgress={setLive}
                  onComplete={handleComplete}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#1c262e] pt-4">
            <button
              onClick={restart}
              title="Restart this session from the beginning"
              className="btn !rounded-[10px] !px-5"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
              Restart session
              <span className="rounded-md bg-black/25 px-1.5 py-0.5 font-mono text-[11px] font-bold">Tab</span>
            </button>
            <p className="flex flex-wrap items-center gap-2 text-sm text-ash">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
              </svg>
              Press
              <kbd className="rounded-md border border-[#1c262e] bg-[#161d24] px-2 py-0.5 font-mono text-xs text-gray-200">Tab</kbd>
              to restart
              <span aria-hidden="true">·</span>
              <kbd className="rounded-md border border-[#1c262e] bg-[#161d24] px-2 py-0.5 font-mono text-xs text-gray-200">Esc</kbd>
              to reset
            </p>
            <span className="ml-auto hidden text-xs text-ash md:inline">
              {activeText.text.length} characters · progress saves on this device
            </span>
          </div>
        </div>
      </Panel>

      <SessionInsights
        live={live}
        result={result}
        weakRows={weakRows}
        onStartDrill={startDrill}
        onViewAnalytics={() => onNavigate("analytics")}
      />
    </div>
  );
}
