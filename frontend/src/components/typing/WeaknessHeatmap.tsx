import { motion } from "framer-motion";
import { KeyErrorRate } from "../../engine/error-attributor";

interface Props {
  rates: Record<string, KeyErrorRate>;
}

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

function styleFor(rate: number, total: number): string {
  if (total === 0) return "border-white/[0.06] bg-white/[0.02] text-gray-600";
  if (rate === 0) return "border-matrix/50 bg-matrix/15 text-matrix";
  if (rate < 0.1) return "border-matrix/25 bg-matrix/[0.07] text-matrix/80";
  if (rate < 0.25) return "border-red-500/40 bg-red-950/50 text-red-300";
  return "border-red-500 bg-red-900/70 text-red-200";
}

export function WeaknessHeatmap({ rates }: Props) {
  return (
    <div className="space-y-1.5">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex justify-center gap-1.5" style={{ paddingLeft: `${ri * 4}%`, paddingRight: `${ri * 4}%` }}>
          {row.map((k, ki) => {
            const r = rates[k];
            return (
              <motion.div
                key={k}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 24, delay: (ri * 10 + ki) * 0.012 }}
                className={`flex h-9 max-w-11 min-w-0 flex-1 items-center justify-center rounded-lg border font-mono text-[13px] font-bold uppercase sm:h-10 ${styleFor(r?.rate ?? 0, r?.total ?? 0)}`}
                title={`${k}: ${r?.errors ?? 0} errors / ${r?.total ?? 0} presses`}
              >
                {k}
              </motion.div>
            );
          })}
        </div>
      ))}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-2 text-[11px] text-ash">
        <span><span className="text-matrix">■</span> 0% errors</span>
        <span><span className="text-matrix/50">■</span> under 10%</span>
        <span><span className="text-red-300">■</span> under 25%</span>
        <span><span className="text-red-500">■</span> 25%+</span>
        <span><span className="text-gray-600">■</span> not typed</span>
      </div>
    </div>
  );
}
