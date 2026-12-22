import { useState } from "react";
import { motion } from "framer-motion";
import { CountUp, GlowBar, ParticleBurst, RingGauge, riseIn, staggerParent } from "../ui/fx";
import { getTopWeakKeys } from "../../data/progress-store";

interface Props {
  wpm: number;
  accuracy: number;
  errorCountByKey: Record<string, number>;
  skillScore?: number;
  onTryAgain: () => void;
  onStartDrill?: () => void;
  onCopyChallenge?: () => Promise<boolean>;
}

/**
 * Results section — replaces the typing area inside the same panel.
 * Organized grid: score left, gauges right, weak keys, then actions.
 */
export function ResultsPanel({
  wpm,
  accuracy,
  errorCountByKey,
  skillScore,
  onTryAgain,
  onStartDrill,
  onCopyChallenge,
}: Props) {
  const weakKeys = getTopWeakKeys(errorCountByKey, 3);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  const rank =
    wpm >= 80 ? "Legend" : wpm >= 60 ? "Elite" : wpm >= 45 ? "Operative" : wpm >= 30 ? "Agent" : "Rookie";

  return (
    <motion.div
      variants={staggerParent}
      initial="hidden"
      animate="show"
      className="relative space-y-6"
    >
      <ParticleBurst />

      <motion.div variants={riseIn} className="section-head">
        <h2 className="text-lg font-black tracking-tight text-white sm:text-xl">Session complete</h2>
        <span className="rounded-full border border-matrix/45 bg-matrix/10 px-3 py-1 text-xs font-bold tracking-wide text-matrix">
          Rank: {rank}
        </span>
      </motion.div>

      <motion.div variants={riseIn} className="grid items-center gap-6 sm:grid-cols-[1fr_auto_auto]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ash">
            Words per minute
          </div>
          <div className="font-mono text-6xl font-black leading-none text-matrix text-glow sm:text-7xl">
            <CountUp value={wpm} />
          </div>
          <div className="mt-3 max-w-xs">
            <GlowBar pct={Math.min(100, wpm)} className="h-1.5" />
            <div className="mt-1.5 flex justify-between text-[10px] font-medium text-ash">
              <span>0</span>
              <span>speed scale</span>
              <span>100+</span>
            </div>
          </div>
        </div>
        <RingGauge pct={accuracy} label="Accuracy" display={`${accuracy}%`} />
        <RingGauge
          pct={skillScore ?? 0}
          label="Skill score"
          display={skillScore !== undefined ? String(skillScore) : "—"}
        />
      </motion.div>

      <motion.div variants={riseIn}>
        <h3 className="panel-title mb-2.5">Top 3 weak keys</h3>
        {weakKeys.length === 0 ? (
          <p className="text-sm font-semibold text-matrix">No errors — flawless run.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {weakKeys.map(({ key, errors }) => (
              <div
                key={key}
                className="rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-center"
              >
                <div className="font-mono text-xl font-black text-red-400">
                  {key === " " ? "Space" : key}
                </div>
                <div className="text-[11px] font-medium text-red-300/80">{errors} errors</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div variants={riseIn} className="space-y-2.5 border-t border-white/[0.06] pt-5">
        <div className="flex flex-wrap gap-2.5">
          <button onClick={onTryAgain} className="btn">
            Try again
          </button>
          {onStartDrill && (
            <button onClick={onStartDrill} className="btn">
              Start weak-key drill
            </button>
          )}
          {onCopyChallenge && (
            <button
              className="btn-ghost"
              onClick={async () => setCopied((await onCopyChallenge()) ? "ok" : "fail")}
            >
              {copied === "ok"
                ? "Challenge link copied"
                : copied === "fail"
                  ? "Copy failed — try again"
                  : "Copy challenge link"}
            </button>
          )}
        </div>
        {onCopyChallenge && (
          <p className="text-xs text-ash">
            Send the challenge link to a friend — they race your {wpm} WPM ghost on the same
            text. No account needed.
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}
