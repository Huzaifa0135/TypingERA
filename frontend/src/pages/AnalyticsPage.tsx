import { motion } from "framer-motion";
import { Panel, SectionHead } from "../components/ui/primitives";
import { CountUp, GlowBar, riseIn, staggerParent } from "../components/ui/fx";
import { SessionRecord, getTopWeakKeys } from "../data/progress-store";
import { formatDate, levelFromXp, sessionXp } from "../utils/format";
import { loadElo } from "../data/elo-store";

interface Props {
  sessions: SessionRecord[];
}

/** V4 Analytics: 4 summary cards, chart + weak keys side by side, history card. */
export function AnalyticsPage({ sessions }: Props) {
  if (sessions.length === 0) {
    return (
      <Panel>
        <div className="space-y-2 py-6 text-center">
          <p className="text-sm text-ash">
            No data yet — complete a practice session and your stats will appear here.
          </p>
          <p className="pt-2 font-mono text-sm text-matrix">
            Elo {loadElo().rating} · Skill score —
          </p>
        </div>
      </Panel>
    );
  }

  const best = Math.max(...sessions.map((s) => s.wpm));
  const avgWpm = Math.round(sessions.reduce((a, s) => a + s.wpm, 0) / sessions.length);
  const avgAcc = Math.round((sessions.reduce((a, s) => a + s.accuracy, 0) / sessions.length) * 10) / 10;
  const xp = sessions.reduce((a, s) => a + sessionXp(s.wpm, s.accuracy), 0);
  // Dashboard (Module 5, criterion 5): Elo + Skill Score, front and centre.
  const elo = loadElo();
  const scored = sessions.filter((s) => typeof s.skillScore === "number");
  const latestSkill = scored[0]?.skillScore;
  const bestSkill = scored.length ? Math.max(...scored.map((s) => s.skillScore!)) : undefined;
  const { level, intoLevel, nextLevelAt } = levelFromXp(xp);

  const aggregatedErrors: Record<string, number> = {};
  for (const s of sessions)
    for (const [k, v] of Object.entries(s.errorCountByKey))
      aggregatedErrors[k] = (aggregatedErrors[k] ?? 0) + v;
  const weakKeys = getTopWeakKeys(aggregatedErrors, 8);
  const maxWeak = weakKeys[0]?.errors ?? 1;

  const recent = [...sessions].slice(0, 20).reverse();
  const maxWpm = Math.max(...recent.map((s) => s.wpm), 1);

  const summary = [
    { label: "Elo rating", value: <CountUp value={elo.rating} />, sub: "Ghost battle rating" },
    {
      label: "Skill score",
      value:
        latestSkill !== undefined ? <CountUp value={latestSkill} decimals={1} /> : "—",
      sub: bestSkill !== undefined ? `Best ${bestSkill} / 100` : "Finish a session",
    },
    { label: "Best WPM", value: <CountUp value={best} />, sub: `Avg ${avgWpm} WPM` },
    {
      label: "Level",
      value: <CountUp value={level} />,
      sub: `${xp} XP · ${sessions.length} sessions`,
    },
  ];

  return (
    <motion.div variants={staggerParent} initial="hidden" animate="show" className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {summary.map((card) => (
          <motion.div key={card.label} variants={riseIn}>
            <Panel className="h-full">
              <div className="label">{card.label}</div>
              <div className="mt-2 font-mono text-4xl font-black tabular-nums text-matrix text-glow-soft">
                {card.value}
              </div>
              <div className="mt-1.5 text-xs text-ash">{card.sub}</div>
              {card.label === "Level" && (
                <div className="mt-3">
                  <GlowBar pct={(intoLevel / nextLevelAt) * 100} className="h-1.5" />
                  <div className="mt-1.5 text-[11px] tabular-nums text-ash">
                    {intoLevel}/{nextLevelAt} XP to level {level + 1}
                  </div>
                </div>
              )}
            </Panel>
          </motion.div>
        ))}
      </div>

      {/* Chart + weak keys */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <motion.div variants={riseIn}>
          <Panel>
            <SectionHead
              title={`WPM — last ${recent.length} sessions`}
              right={<span className="text-xs text-ash">Avg accuracy {avgAcc}%</span>}
            />
            <div className="flex h-36 items-end gap-1 pt-4">
              {recent.map((s, i) => (
                <div
                  key={s.id ?? i}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  title={`${s.wpm} WPM · ${s.accuracy}% · ${formatDate(s.completedAt)}`}
                >
                  <span className="font-mono text-[10px] font-bold tabular-nums text-matrix">
                    {s.wpm}
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(4, (s.wpm / maxWpm) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 130, damping: 22, delay: i * 0.035 }}
                    className={`w-full rounded-t-md ${
                      s.wpm === best
                        ? "bg-gradient-to-t from-matrix-dim to-matrix-bright shadow-glow-sm"
                        : "bg-gradient-to-t from-matrix/25 to-matrix/70"
                    }`}
                  />
                </div>
              ))}
            </div>
          </Panel>
        </motion.div>

        <motion.div variants={riseIn}>
          <Panel>
            <SectionHead title="Weakest keys (all time)" />
            {weakKeys.length === 0 ? (
              <p className="pt-3 text-sm text-matrix">Zero errors recorded. Suspiciously perfect.</p>
            ) : (
              <ul className="space-y-2.5 pt-4 text-sm">
                {weakKeys.map(({ key, errors }) => (
                  <li key={key} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/40 bg-red-950/40 font-mono font-black uppercase text-red-400">
                      {key === " " ? "␣" : key}
                    </span>
                    <div className="min-w-0 flex-1">
                      <GlowBar pct={(errors / maxWeak) * 100} tone="red" className="h-2" />
                    </div>
                    <span className="w-20 shrink-0 text-right tabular-nums text-ash">
                      {errors} errors
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </motion.div>
      </div>

      {/* History */}
      <motion.div variants={riseIn}>
        <Panel>
          <SectionHead
            title="Session history"
            right={<span className="text-xs text-ash">{sessions.length} saved on this device</span>}
          />
          <div className="overflow-x-auto pt-1">
            <table className="w-full min-w-[340px] text-sm">
              <thead>
                <tr className="border-b border-edge text-left">
                  <th className="label py-2.5 pr-3 font-semibold">Session</th>
                  <th className="label py-2.5 pr-3 font-semibold">Date</th>
                  <th className="label py-2.5 text-right font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {sessions.map((s, i) => (
                  <tr key={s.id ?? i}>
                    <td className="max-w-[220px] truncate py-2.5 pr-3 text-gray-200">{s.textId}</td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-xs text-ash">
                      {formatDate(s.completedAt)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-right font-mono font-bold tabular-nums text-matrix">
                      {s.wpm} WPM · {s.accuracy}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </motion.div>
    </motion.div>
  );
}
