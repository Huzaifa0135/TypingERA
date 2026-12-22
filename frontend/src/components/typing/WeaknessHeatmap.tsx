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
  if (total === 0) return "border-edge bg-slate-50 text-slate-400";
  if (rate === 0) return "border-teal-200 bg-teal-50 text-[#0D9488]";
  if (rate < 0.1) return "border-amber-200 bg-amber-50 text-[#D97706]";
  if (rate < 0.25) return "border-red-200 bg-red-50 text-red-500";
  return "border-red-300 bg-red-100 text-[#DC2626]";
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
        <span><span className="text-[#0D9488]">■</span> 0% errors</span>
        <span><span className="text-[#D97706]">■</span> under 10%</span>
        <span><span className="text-red-400">■</span> under 25%</span>
        <span><span className="text-[#DC2626]">■</span> 25%+</span>
        <span><span className="text-slate-300">■</span> not typed</span>
      </div>
    </div>
  );
}
