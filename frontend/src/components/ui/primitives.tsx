import type { ReactNode } from "react";

/** White card on the light theme: #FFFFFF surface, #E2E8F0 border. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`panel p-4 sm:p-5 xl:p-6 ${className}`}>{children}</section>;
}

/** One small aligned stat: label over tabular value. No card, no decoration. */
export function StatItem({
  label,
  value,
  danger,
}: {
  label: string;
  value: ReactNode;
  danger?: boolean;
}) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ash">{label}</div>
      <div
        className={`mt-0.5 truncate font-mono text-lg font-bold tabular-nums sm:text-xl ${
          danger ? "text-[#DC2626]" : "text-[#0F1E3D]"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

/** Section heading inside a panel, with optional right-side content. */
export function SectionHead({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="section-head">
      <h3 className="card-title">{title}</h3>
      {right}
    </div>
  );
}
