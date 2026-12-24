import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TypingArea } from "../components/typing/TypingArea";
import { dailyParagraph, dateKey, streakFrom, levelInfo, BADGES, coachMessage, XP_AWARDS, type BadgeStats } from "../engine/gamification";
import { loadGamification, awardBonusXp, recordDaily, recordZen, toast, type GamificationState } from "../data/gamification-store";
import { saveSession } from "../data/progress-store";
import { pickZenText, type ZenText } from "../data/zen-texts";

interface Props {
  soundOn: boolean;
  totalXp: number;
  stats: BadgeStats;
  onSessionSaved: () => void;
}

function Flame({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2c1 3-1.5 4.5-2.6 6C8.2 9.6 7.5 11 7.5 12.5a4.5 4.5 0 0 0 9 0c0-1.2-.5-2.3-1.2-3.3-.3 1-.9 1.7-1.8 2.1.3-2.8-.2-6.3-1.5-9.3zM12 22a7 7 0 0 1-7-7c0-2.4 1.2-4.6 2.6-6.4C9.2 6.6 11 4.7 11.2 2c2.9 2.2 4.3 5.4 4.1 8.6.7-.6 1.2-1.4 1.5-2.4 1.9 1.7 3.2 4 3.2 6.8a7 7 0 0 1-8 7z" />
    </svg>
  );
}

export function PlayPage({ soundOn, totalXp, stats, onSessionSaved }: Props) {
  const [game, setGame] = useState<GamificationState>(() => loadGamification());
  const [mode, setMode] = useState<"home" | "daily" | "zen">("home");
  const [resetKey, setResetKey] = useState(0);
  const [dailyResult, setDailyResult] = useState<{ wpm: number; accuracy: number; firstToday: boolean } | null>(null);
  const [zenText, setZenText] = useState<ZenText>(() => pickZenText());
  const [zenDone, setZenDone] = useState(false);

  const today = dateKey(new Date());
  const paragraph = useMemo(() => dailyParagraph(), []);
  const doneToday = Boolean(game.daily[today]);
  const streak = streakFrom(Object.keys(game.daily));
  const info = levelInfo(totalXp);
  const earnedCount = BADGES.filter((b) => game.badges[b.id]).length;

  const startDaily = () => { setMode("daily"); setDailyResult(null); setResetKey((k) => k + 1); window.scrollTo({ top: 0 }); };
  const startZen = (next?: ZenText) => {
    if (next) setZenText(next);
    setMode("zen"); setZenDone(false); setResetKey((k) => k + 1); window.scrollTo({ top: 0 });
  };

  const handleDailyComplete = async (wpm: number, accuracy: number, errorCountByKey: Record<string, number>) => {
    const firstToday = recordDaily(wpm, accuracy);
    if (firstToday) {
      awardBonusXp(XP_AWARDS.dailyChallenge);
      toast(`☀️ Daily Challenge complete — +${XP_AWARDS.dailyChallenge} XP`);
    }
    setDailyResult({ wpm, accuracy, firstToday });
    setGame(loadGamification());
    try {
      await saveSession({ textId: `daily-${today}`, wpm, accuracy, errorCountByKey, completedAt: Date.now() });
    } catch { /* storage unavailable */ }
    onSessionSaved();
  };

  const handleZenComplete = () => {
    recordZen();
    awardBonusXp(XP_AWARDS.zenText);
    setZenDone(true);
    setGame(loadGamification());
    onSessionSaved();
  };

  if (mode === "daily") {
    return (
      <div className="mx-auto max-w-4xl">
        <button className="btn-ghost mb-4" onClick={() => setMode("home")}>← Back to Play</button>
        <div className="panel p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <p className="label">Daily Challenge · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-600">
              <Flame className="h-4 w-4" /> {streak} day{streak === 1 ? "" : "s"}
            </span>
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0F1E3D]">{paragraph.title}</h2>
          <p className="mt-1 text-sm text-slate-500">One paragraph, same for everyone today. Finish it to keep your streak — speed is a bonus, showing up is the win.</p>
          <div className="mt-5">
            <TypingArea targetText={paragraph.text} resetKey={resetKey} soundOn={soundOn}
              enabled={!dailyResult} autoFocus onComplete={handleDailyComplete} />
          </div>
          {dailyResult && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5">
              <h3 className="text-lg font-extrabold text-[#0F1E3D]">
                {dailyResult.firstToday ? "☀️ Challenge complete — streak saved!" : "Done again — today's streak was already saved"}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Speed <b>{dailyResult.wpm} WPM</b> · Accuracy <b>{dailyResult.accuracy}%</b>
                {dailyResult.firstToday && <> · <b className="text-teal-700">+{XP_AWARDS.dailyChallenge} XP</b></>}
                {" "}· Streak <b>{streak} day{streak === 1 ? "" : "s"}</b>
              </p>
              <p className="mt-2 text-sm text-slate-500">Come back tomorrow for a new paragraph.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="btn px-6" onClick={() => startZen(pickZenText(zenText.id))}>Relax in Zen Mode 🍃</button>
                <button className="btn-ghost" onClick={() => setMode("home")}>Back to Play</button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  if (mode === "zen") {
    return (
      <div className="mx-auto max-w-4xl">
        <button className="btn-ghost mb-4" onClick={() => setMode("home")}>← Back to Play</button>
        <div className="panel bg-gradient-to-b from-teal-50/70 to-white p-5 sm:p-7">
          <p className="label">Zen Mode 🍃</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0F1E3D]">{zenText.title}</h2>
          <p className="mt-1 text-sm text-slate-500">No timer. No WPM. No mistakes counted. Just type and enjoy the words.</p>
          <div className="mt-5">
            <TypingArea targetText={zenText.text} resetKey={resetKey} soundOn={soundOn}
              enabled={!zenDone} autoFocus zen compact={false} onComplete={handleZenComplete} />
          </div>
          {zenDone ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-center">
              <p className="text-lg font-extrabold text-[#0F1E3D]">🍃 Nicely done. Breathe.</p>
              <p className="mt-1 text-sm text-slate-500">+{XP_AWARDS.zenText} XP · {game.zenCompleted} Zen text{game.zenCompleted === 1 ? "" : "s"} finished</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button className="btn px-6" onClick={() => startZen(pickZenText(zenText.id))}>Next text →</button>
                <button className="btn-ghost" onClick={() => setMode("home")}>Back to Play</button>
              </div>
            </motion.div>
          ) : (
            <div className="mt-5">
              <button className="btn-ghost" onClick={() => startZen(pickZenText(zenText.id))}>↻ Another text</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="panel overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-700 to-blue-600 p-5 text-white sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-100">Daily Challenge</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold text-amber-200">
                <Flame className="h-4 w-4" /> {streak} day{streak === 1 ? "" : "s"}
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold">{paragraph.title}</h2>
            <p className="mt-1 text-sm text-indigo-100">
              {doneToday
                ? `Done today — ${game.daily[today].wpm} WPM at ${game.daily[today].accuracy}% accuracy. New paragraph tomorrow.`
                : "One short paragraph a day keeps the streak alive. +60 XP."}
            </p>
          </div>
          <div className="p-5">
            <button className="btn w-full" onClick={startDaily}>
              {doneToday ? "✓ Done today — play it again" : "▶ Start today's challenge"}
            </button>
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="bg-gradient-to-r from-teal-600 to-emerald-500 p-5 text-white sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-50">Zen Mode 🍃</p>
            <h2 className="mt-2 text-2xl font-extrabold">Type to relax</h2>
            <p className="mt-1 text-sm text-teal-50">Calm stories and quotes. No timer, no WPM, no mistakes — typing for the pleasure of it.</p>
          </div>
          <div className="p-5">
            <button className="btn w-full !bg-teal-600 hover:!bg-teal-700" onClick={() => startZen()}>
              🍃 Start Zen typing
            </button>
          </div>
        </section>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,1fr)_minmax(0,2fr)]">
        <section className="panel p-5">
          <h2 className="card-title">Your level</h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-2xl font-black text-white shadow-md shadow-indigo-200">
              {info.level}
            </span>
            <div>
              <p className="text-xl font-extrabold text-[#0F1E3D]">{info.title}</p>
              <p className="text-sm text-slate-500">{info.xp.toLocaleString()} XP total</p>
            </div>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all" style={{ width: `${info.pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {info.intoLevel} / {info.levelSpan} XP to Level {info.level + 1}
            {info.nextTitle ? ` · next title: ${info.nextTitle}` : ""}
          </p>
          <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="text-sm font-bold text-indigo-900">Your coach</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{coachMessage({ ...stats, xp: totalXp })}</p>
          </div>
        </section>

        <section className="panel p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="card-title">Badges</h2>
            <p className="text-sm font-bold text-slate-500">{earnedCount} of {BADGES.length} earned</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {BADGES.map((badge) => {
              const earned = Boolean(game.badges[badge.id]);
              return (
                <div key={badge.id}
                  className={`rounded-2xl border p-3.5 text-center transition-colors ${earned ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-slate-50 opacity-60"}`}>
                  <p className={`text-3xl ${earned ? "" : "grayscale"}`}>{badge.icon}</p>
                  <p className="mt-1.5 text-sm font-extrabold text-[#0F1E3D]">{badge.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{badge.description}</p>
                  <p className={`mt-1.5 text-[11px] font-bold ${earned ? "text-teal-600" : "text-slate-400"}`}>
                    {earned ? "✓ Earned" : "Locked"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
