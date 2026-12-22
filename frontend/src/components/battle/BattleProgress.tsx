import { motion } from "framer-motion";

interface Props {
  ghostWpm: number;
  ghostAccuracy: number;
  ghostName?: string;
  userWpm: number;
  userAccuracy: number;
  userProgress: number; // 0-1
  ghostProgress: number; // 0-1
}

function Lane({
  label,
  wpm,
  accuracy,
  progress,
  ghost,
}: {
  label: string;
  wpm: number;
  accuracy: number;
  progress: number;
  ghost?: boolean;
}) {
  const pct = Math.min(100, Math.max(0, progress * 100));
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className={`min-w-0 truncate font-semibold ${ghost ? "text-ash" : "text-[#0F1E3D]"}`}>
          {label}{" "}
          <span className="font-mono text-xs font-medium tabular-nums text-ash">
            {wpm} WPM · {accuracy}%
          </span>
        </span>
        <span className={`shrink-0 font-mono font-bold tabular-nums ${ghost ? "text-ash" : "text-[#4F46E5]"}`}>
          {Math.round(pct)}%
        </span>
      </div>
      <div className="relative h-3.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="relative h-full rounded-full"
          style={{
            background: ghost
              ? "linear-gradient(90deg,#94A3B8,#CBD5E1)"
              : "linear-gradient(90deg,#4338CA,#4F46E5 65%,#818CF8)",
            boxShadow: ghost ? undefined : "0 4px 12px -4px rgba(79,70,229,0.55)",
          }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 24 }}
        />
      </div>
    </div>
  );
}

/** You-vs-ghost lanes. Section inside the battle panel, not a panel itself. */
export function BattleProgress({
  ghostWpm,
  ghostAccuracy,
  ghostName,
  userWpm,
  userAccuracy,
  userProgress,
  ghostProgress,
}: Props) {
  const diff = Math.round((userProgress - ghostProgress) * 100);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="panel-title">Ghost race</h3>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
            diff > 0
              ? "bg-teal-50 text-[#0D9488]"
              : diff < 0
                ? "bg-red-50 text-[#DC2626]"
                : "bg-slate-100 text-ash"
          }`}
        >
          {diff > 0 ? `Leading +${diff}%` : diff < 0 ? `Behind ${diff}%` : "Neck and neck"}
        </span>
      </div>
      <Lane label="You" wpm={userWpm} accuracy={userAccuracy} progress={userProgress} />
      <Lane
        label={ghostName ?? "Ghost"}
        wpm={ghostWpm}
        accuracy={ghostAccuracy}
        progress={ghostProgress}
        ghost
      />
    </div>
  );
}
