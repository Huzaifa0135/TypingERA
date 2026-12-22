import { motion } from "framer-motion";
import { Panel, SectionHead } from "../ui/primitives";
import { riseIn, staggerParent } from "../ui/fx";
import { SessionRecord } from "../../data/progress-store";
import { GhostReplay } from "../../data/ghost-store";
import { formatDate } from "../../utils/format";

interface Props {
  sessions: SessionRecord[];
  ghosts: GhostReplay[];
}

function Row({
  rank,
  title,
  sub,
  score,
}: {
  rank: number;
  title: string;
  sub: string;
  score: string;
}) {
  const top = rank === 0;
  return (
    <motion.li
      variants={riseIn}
      className={`flex items-center justify-between gap-3 min-h-[52px] px-2 py-2.5 text-sm ${
        top ? "rounded-lg bg-matrix/[0.08]" : ""
      }`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-black ${
            top
              ? "bg-gradient-to-b from-matrix-bright to-matrix-dim text-black shadow-glow-sm"
              : "border border-white/10 bg-black/40 text-ash"
          }`}
        >
          {rank + 1}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-gray-100">{title}</span>
          <span className="block text-xs text-ash">{sub}</span>
        </span>
      </span>
      <span className="shrink-0 whitespace-nowrap font-mono font-bold tabular-nums text-matrix">
        {score}
      </span>
    </motion.li>
  );
}

/** V4 Leaderboard: two ranked cards side by side. */
export function Leaderboard({ sessions, ghosts }: Props) {
  const topSessions = [...sessions].sort((a, b) => b.wpm - a.wpm).slice(0, 10);
  const topGhosts = [...ghosts].sort((a, b) => b.wpm - a.wpm).slice(0, 10);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel>
        <SectionHead title="Top sessions" />
        {topSessions.length === 0 ? (
          <p className="pt-3 text-sm leading-relaxed text-ash">
            No sessions yet. Finish a practice run to claim rank 1.
          </p>
        ) : (
          <motion.ol
            variants={staggerParent}
            initial="hidden"
            animate="show"
            className="divide-y divide-white/[0.05] pt-1"
          >
            {topSessions.map((s, i) => (
              <Row
                key={s.id ?? i}
                rank={i}
                title={s.textId}
                sub={formatDate(s.completedAt)}
                score={`${s.wpm} WPM · ${s.accuracy}%`}
              />
            ))}
          </motion.ol>
        )}
      </Panel>

      <Panel>
        <SectionHead title="Fastest ghosts to beat" />
        {topGhosts.length === 0 ? (
          <p className="pt-3 text-sm leading-relaxed text-ash">
            No ghosts recorded yet. Every finished session saves one.
          </p>
        ) : (
          <motion.ol
            variants={staggerParent}
            initial="hidden"
            animate="show"
            className="divide-y divide-white/[0.05] pt-1"
          >
            {topGhosts.map((g, i) => (
              <Row
                key={g.id ?? i}
                rank={i}
                title={g.name}
                sub={`Elo ${g.elo}`}
                score={`${g.wpm} WPM · ${g.accuracy}%`}
              />
            ))}
          </motion.ol>
        )}
      </Panel>
    </div>
  );
}
