import { motion } from "framer-motion";
import { Panel } from "../ui/primitives";
import { CountUp, GlowBar, riseIn, staggerParent } from "../ui/fx";
import { TypingProgress } from "./TypingArea";
import { formatElapsed } from "../../utils/format";

export interface WeakKeyRow {
  key: string;
  rate: number; // 0-1
  errors: number;
}

interface Props {
  live: TypingProgress;
  result: { wpm: number; accuracy: number } | null;
  weakRows: WeakKeyRow[];
  onStartDrill: () => void;
  onViewAnalytics: () => void;
}

function barColor(rate: number): string {
  if (rate >= 0.1) return "linear-gradient(90deg,#f87171,#ef4444)";
  if (rate >= 0.06) return "linear-gradient(90deg,#fbbf24,#f59e0b)";
  return "linear-gradient(90deg,#a3e635,#65a30d)";
}

/**
 * Right column from the approved PNG: "Your session", "Weak keys",
 * "How to use" cards. All values are real session/history data.
 */
export function SessionInsights({ live, result, weakRows, onStartDrill, onViewAnalytics }: Props) {
  const progressPct = Math.round(live.progress * 100);
  const wpm = result ? result.wpm : live.wpm;
  const accuracy = result ? result.accuracy : live.accuracy;

  return (
    <motion.div
      variants={staggerParent}
      initial="hidden"
      animate="show"
      className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-1"
    >
      {/* Your session */}
      <motion.div variants={riseIn}>
        <Panel>
          <div className="flex items-center justify-between gap-2">
            <h2 className="card-title">Your session</h2>
            <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-widest text-matrix">
              <span className={`h-1.5 w-1.5 rounded-full bg-matrix ${live.index > 0 && !result ? "animate-pulse shadow-glow-sm" : ""}`} />
              {result ? "COMPLETE" : live.index > 0 ? "LIVE" : "READY"}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-3">
            <div className="min-w-[120px]">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-[52px] font-black leading-none tabular-nums text-white">
                  {result ? <CountUp value={wpm} /> : wpm}
                </span>
                <span className="text-lg font-bold text-matrix">WPM</span>
              </div>
              <div className="mt-1.5 text-xs text-ash">words per minute</div>
            </div>

            <div className="ml-auto flex items-stretch">
              <div className="border-l border-[#1c262e] px-3.5">
                <div className="text-xs text-ash">Accuracy</div>
                <div className="mt-1 font-mono text-[22px] font-bold tabular-nums text-white">
                  {accuracy}%
                </div>
              </div>
              <div className="border-l border-[#1c262e] px-3.5">
                <div className="text-xs text-ash">Mistakes</div>
                <div
                  className={`mt-1 font-mono text-[22px] font-bold tabular-nums ${
                    live.errors > 0 ? "text-red-400" : "text-white"
                  }`}
                >
                  {live.errors}
                </div>
              </div>
              <div className="border-l border-[#1c262e] pl-3.5">
                <div className="text-xs text-ash">Time</div>
                <div className="mt-1 font-mono text-[22px] font-bold tabular-nums text-white">
                  {formatElapsed(live.elapsedMs)}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-[#1c262e] pt-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-gray-300">Session progress</span>
              <span className="font-mono font-semibold tabular-nums text-matrix">{progressPct}%</span>
            </div>
            <GlowBar pct={progressPct} className="h-2" />
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              onClick={onViewAnalytics}
              className="min-h-[44px] font-medium text-matrix transition-colors hover:text-matrix-bright"
            >
              View details →
            </button>
            <button
              onClick={onViewAnalytics}
              className="min-h-[44px] font-medium text-ash transition-colors hover:text-white"
            >
              History
            </button>
          </div>
        </Panel>
      </motion.div>

      {/* Weak keys */}
      <motion.div variants={riseIn}>
        <Panel>
          <div className="flex items-center justify-between gap-2">
            <h2 className="card-title">Weak keys</h2>
            <button
              onClick={onViewAnalytics}
              className="min-h-[44px] text-sm font-medium text-gray-300 transition-colors hover:text-matrix"
            >
              View all →
            </button>
          </div>

          {weakRows.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ash">
              No weak keys yet. Complete a session and your hardest keys will appear here with
              their error rates.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-white/[0.05]">
              {weakRows.map(({ key, rate, errors }) => {
                const pct = Math.round(rate * 100);
                return (
                  <li key={key} className="flex items-center gap-3.5 py-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1c262e] bg-[#161d24] font-mono text-base font-bold uppercase text-white">
                      {key === " " ? "␣" : key}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] text-gray-300">
                        {pct}% errors
                        <span className="text-ash"> · {errors} {errors === 1 ? "mistake" : "mistakes"}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, Math.max(4, pct * 4))}%` }}
                          transition={{ type: "spring", stiffness: 120, damping: 22 }}
                          className="h-full rounded-full"
                          style={{ background: barColor(rate) }}
                        />
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-sm tabular-nums text-ash">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-2 flex items-start gap-2.5 border-t border-[#1c262e] pt-3.5 text-[13px] leading-relaxed text-ash">
            <svg className="mt-0.5 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2ee66b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z" />
            </svg>
            <span>Practice words with these keys to improve.</span>
          </div>

          {result && weakRows.length > 0 && (
            <button onClick={onStartDrill} className="btn mt-4 w-full">
              Start weak-key drill
            </button>
          )}
        </Panel>
      </motion.div>

      {/* How to use */}
      <motion.div variants={riseIn} className="md:col-span-2 lg:col-span-1">
        <Panel className="border-l-2 !border-l-matrix/70">
          <div className="flex items-center justify-between gap-2">
            <h2 className="card-title">How to use</h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
          </div>
          <ul className="mt-4 space-y-3.5 text-sm leading-relaxed text-gray-300">
            <li className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-matrix/30 bg-matrix/[0.08] text-matrix">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 4l7 17 2.5-7.5L21 11z" />
                </svg>
              </span>
              <span>
                Click the text area and <strong className="font-semibold text-white">start typing</strong>
              </span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1c262e] bg-[#161d24] text-ash">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <rect x="2" y="6" width="20" height="12" rx="2" />
                  <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
                </svg>
              </span>
              <span>
                Follow the <strong className="font-semibold text-white">highlighted key</strong> on the keyboard
              </span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1c262e] bg-[#161d24] text-ash">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 17l6-6 4 4 8-8" />
                  <path d="M15 7h6v6" />
                </svg>
              </span>
              <span>
                Get <strong className="font-semibold text-white">instant feedback</strong> on speed and accuracy
              </span>
            </li>
          </ul>
        </Panel>
      </motion.div>
    </motion.div>
  );
}
