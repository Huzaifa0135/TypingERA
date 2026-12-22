import { useEffect, useMemo } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";

/** Shared entrance variants: soft rise + fade, staggered by parent. */
export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};
export const riseIn = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 280, damping: 28 },
  },
};

/** Spring count-up number (integers or fixed decimals). */
export function CountUp({
  value,
  decimals = 0,
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const spring = useSpring(reduce ? value : 0, { stiffness: 90, damping: 22 });
  const text = useTransform(spring, (v) => `${v.toFixed(decimals)}${suffix}`);
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{text}</motion.span>;
}

/** Animated progress bar (no shimmer sweep — calm and professional). */
export function GlowBar({
  pct,
  tone = "green",
  className = "h-2",
}: {
  pct: number;
  tone?: "green" | "gray" | "red";
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const fill =
    tone === "red"
      ? "linear-gradient(90deg,#991b1b,#ef4444)"
      : tone === "gray"
        ? "linear-gradient(90deg,#3f4a44,#8fa398)"
        : "linear-gradient(90deg,#007a20,#00ff41 65%,#7dffb0)";
  return (
    <div
      className={`relative overflow-hidden rounded-full bg-black/70 ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className="h-full rounded-full"
        style={{
          background: fill,
          boxShadow: tone === "green" ? "0 0 12px rgba(0,255,65,0.6)" : undefined,
        }}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ type: "spring", stiffness: 150, damping: 26 }}
      />
    </div>
  );
}

/** Small green particle burst — used once, on the results reveal. */
export function ParticleBurst({ count = 18 }: { count?: number }) {
  const reduce = useReducedMotion();
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 70 + Math.random() * 130;
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 30,
          size: 3 + Math.random() * 4,
          delay: Math.random() * 0.12,
        };
      }),
    [count]
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      {parts.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-matrix"
          style={{ width: p.size, height: p.size, boxShadow: "0 0 8px rgba(0,255,65,0.9)" }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.3 }}
          transition={{ duration: 1, delay: p.delay, ease: [0.16, 0.84, 0.44, 1] }}
        />
      ))}
    </div>
  );
}

/** Animated ring gauge (accuracy / skill). */
export function RingGauge({
  pct,
  label,
  display,
}: {
  pct: number;
  label: string;
  display: string;
}) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-[76px] w-[76px]">
        <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
          <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(0,255,65,0.14)" strokeWidth="7" />
          <motion.circle
            cx="38"
            cy="38"
            r={r}
            fill="none"
            stroke="#00ff41"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c - (clamped / 100) * c }}
            transition={{ type: "spring", stiffness: 70, damping: 20, delay: 0.15 }}
            style={{ filter: "drop-shadow(0 0 6px rgba(0,255,65,0.7))" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-mono text-base font-bold text-matrix">
          {display}
        </div>
      </div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ash">{label}</div>
    </div>
  );
}
