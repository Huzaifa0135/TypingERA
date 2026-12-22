import { motion } from "framer-motion";
import { Panel, SectionHead } from "../components/ui/primitives";
import { CountUp, GlowBar, riseIn, staggerParent } from "../components/ui/fx";
import { SessionRecord, getTopWeakKeys } from "../data/progress-store";
import { formatDate, levelFromXp, sessionXp } from "../utils/format";
import { loadElo } from "../data/elo-store";

export interface TestResultRow {
  id?: string | number;
  accountName: string;
  durationMinutes: number;
  wpm: number;
  accuracy: number;
  mistakes: number;
  passed: boolean;
  completedAt: number | string;
}

interface Props {
  sessions: SessionRecord[];
  testResults?: TestResultRow[];
  courseProgressPct?: number;
  lessonsDone?: number;
  lessonsTotal?: number;
}

function formatTestDate(completedAt: number | string): string {
  const ts = typeof completedAt === "number" ? completedAt : Date.parse(completedAt);
  return Number.isNaN(ts) ? String(completedAt) : formatDate(ts);
}

/** Course progress summary — only rendered when the caller supplies data. */
function CourseProgress({
  courseProgressPct,
  lessonsDone,
  lessonsTotal,
}: Pick<Props, "courseProgressPct" | "lessonsDone" | "lessonsTotal">) {
  const hasLessons = lessonsDone !== undefined && lessonsTotal !== undefined && lessonsTotal > 0;
  const pct = Math.max(
    0,
    Math.min(
      100,
      courseProgressPct ?? (hasLessons ? (lessonsDone! / lessonsTotal!) * 100 : 0)
    )
  );
  return (
    <motion.div variants={riseIn}>
      <Panel>
        <SectionHead
          title="Course progress"
          right={
            <span className="font-mono text-sm font-bold tabular-nums text-[#4F46E5]">
              {Math.round(pct)}%
            </span>
          }
        />
        <div className="pt-4">
          <GlowBar pct={pct} className="h-2.5" />
          <p className="mt-2.5 text-sm text-ash">
            {hasLessons
              ? `${lessonsDone} of ${lessonsTotal} lessons completed${
                  lessonsDone! >= lessonsTotal! ? " — course complete." : "."
                }`
              : "Lesson counts are not available yet."}
          </p>
        </div>
      </Panel>
    </motion.div>
  );
}

/** Typing test history — honest empty state when provided but empty. */
function TestHistory({ testResults }: { testResults: TestResultRow[] }) {
  const rows = [...testResults].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  return (
    <motion.div variants={riseIn}>
      <Panel>
        <SectionHead
          title="Typing test history"
          right={
            <span className="text-xs text-ash">
              {rows.length === 0
                ? "No tests yet"
                : `${rows.filter((r) => r.passed).length} passed · ${rows.length} taken`}
            </span>
          }
        />
        {rows.length === 0 ? (
          <p className="pt-3 text-sm leading-relaxed text-ash">
            No typing tests taken yet. Finish a timed test and your result — pass or fail —
            will be recorded here.
          </p>
        ) : (
          <div className="overflow-x-auto pt-1">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-edge text-left">
                  <th className="label py-2.5 pr-3 font-semibold">Account</th>
                  <th className="label py-2.5 pr-3 font-semibold">Duration</th>
                  <th className="label py-2.5 pr-3 text-right font-semibold">WPM</th>
                  <th className="label py-2.5 pr-3 text-right font-semibold">Accuracy</th>
                  <th className="label py-2.5 pr-3 text-right font-semibold">Mistakes</th>
                  <th className="label py-2.5 pr-3 font-semibold">Result</th>
                  <th className="label py-2.5 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr key={r.id ?? i}>
                    <td className="max-w-[180px] truncate py-2.5 pr-3 font-medium text-[#0F1E3D]">
                      {r.accountName}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 tabular-nums text-[#475569]">
                      {r.durationMinutes} min
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right font-mono font-bold tabular-nums text-[#0F1E3D]">
                      {r.wpm}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-[#475569]">
                      {r.accuracy}%
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-[#475569]">
                      {r.mistakes}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${
                          r.passed
                            ? "bg-teal-50 text-[#0D9488]"
                            : "bg-red-50 text-[#DC2626]"
                        }`}
                      >
                        {r.passed ? "PASSED" : "FAILED"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-xs text-ash">
                      {formatTestDate(r.completedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </motion.div>
  );
}

/** Analytics: summary cards, course/test sections, chart + weak keys, history. */
export function AnalyticsPage({
  sessions,
  testResults,
  courseProgressPct,
  lessonsDone,
  lessonsTotal,
}: Props) {
  const hasCourse =
    courseProgressPct !== undefined || lessonsDone !== undefined || lessonsTotal !== undefined;
  const extraSections = (
    <>
      {hasCourse && (
        <CourseProgress
          courseProgressPct={courseProgressPct}
          lessonsDone={lessonsDone}
          lessonsTotal={lessonsTotal}
        />
      )}
      {testResults !== undefined && <TestHistory testResults={testResults} />}
    </>
  );

  if (sessions.length === 0) {
    return (
      <motion.div variants={staggerParent} initial="hidden" animate="show" className="space-y-5">
        {extraSections}
        <motion.div variants={riseIn}>
          <Panel>
            <div className="space-y-2 py-6 text-center">
              <p className="text-sm text-ash">
                No practice data yet — complete a practice session and your stats will appear
                here.
              </p>
              <p className="pt-2 font-mono text-sm font-semibold text-[#4F46E5]">
                Elo {loadElo().rating} · Skill score —
              </p>
            </div>
          </Panel>
        </motion.div>
      </motion.div>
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
              <div className="mt-2 font-mono text-4xl font-black tabular-nums text-[#0F1E3D]">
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

      {extraSections}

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
                  <span className="font-mono text-[10px] font-bold tabular-nums text-[#4F46E5]">
                    {s.wpm}
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(4, (s.wpm / maxWpm) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 130, damping: 22, delay: i * 0.035 }}
                    className={`w-full rounded-t-md ${
                      s.wpm === best
                        ? "bg-gradient-to-t from-matrix-dim to-matrix-bright shadow-glow-sm"
                        : "bg-gradient-to-t from-matrix/25 to-matrix/60"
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
              <p className="pt-3 text-sm font-medium text-[#0D9488]">
                Zero errors recorded. Suspiciously perfect.
              </p>
            ) : (
              <ul className="space-y-2.5 pt-4 text-sm">
                {weakKeys.map(({ key, errors }) => (
                  <li key={key} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 font-mono font-black uppercase text-[#DC2626]">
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
              <tbody className="divide-y divide-slate-100">
                {sessions.map((s, i) => (
                  <tr key={s.id ?? i}>
                    <td className="max-w-[220px] truncate py-2.5 pr-3 text-[#475569]">{s.textId}</td>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-xs text-ash">
                      {formatDate(s.completedAt)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 text-right font-mono font-bold tabular-nums text-[#4F46E5]">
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
