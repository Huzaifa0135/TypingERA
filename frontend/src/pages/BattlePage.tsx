import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Panel, SectionHead } from "../components/ui/primitives";
import { ParticleBurst, riseIn, staggerParent } from "../components/ui/fx";
import { TypingArea, TypingProgress } from "../components/typing/TypingArea";
import { BattleProgress } from "../components/battle/BattleProgress";
import { BattleSideCards } from "../components/battle/BattleSideCards";
import {
  getGhosts,
  saveGhost,
  claimBattle,
  getBattlesRemaining,
  FREE_BATTLE_LIMIT,
  GhostReplay,
} from "../data/ghost-store";
import { loadElo, saveElo } from "../data/elo-store";
import { timelineOffsets, ghostProgressAt, synthesizeTimeline } from "../engine/ghost-replay";
import { computeSkillScore } from "../engine/skill-score";
import { saveSession } from "../data/progress-store";
import { updateElo, compositeScore, EloState } from "../engine/elo-calculator";
import { Challenge, buildChallengeUrl } from "../utils/challenge";
import { XP_AWARDS } from "../engine/gamification";
import { awardBonusXp, toast } from "../data/gamification-store";


interface Opponent {
  name: string;
  text: string;
  wpm: number;
  accuracy: number;
  elo: number;
  /** Recorded keystroke timeline offsets (ms) — playback follows these. */
  offsets: number[];
  isChallenge?: boolean;
}

let claimedChallengeKey: string | null = null;

interface Props {
  soundOn: boolean;
  challenge: Challenge | null;
  onSessionSaved: () => void;
}

/**
 * Battle workspace: race/ghost main card (2/3) + Elo card (1/3). No virtual keyboard.
 */
export function BattlePage({ soundOn, challenge, onSessionSaved }: Props) {
  const [ghosts, setGhosts] = useState<GhostReplay[]>([]);
  const [opponent, setOpponent] = useState<Opponent | null>(null);
  const [elo, setElo] = useState<EloState>(loadElo);
  const [user, setUser] = useState<TypingProgress>({ wpm: 0, accuracy: 100, errors: 0, index: 0, progress: 0, elapsedMs: 0, correctChars: 0, totalChars: 0, errorCountByKey: {} });
  const [ghostProgress, setGhostProgress] = useState(0);
  const [result, setResult] = useState<{ headline: string; detail: string; won: boolean; wpm: number; accuracy: number } | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [battlesLeft, setBattlesLeft] = useState<number | null>(null);
  const [limitHit, setLimitHit] = useState(false);
  const ghostTimerRef = useRef<number | null>(null);
  const ghostStartedRef = useRef(false);

  const refreshGhosts = useCallback(() => {
    getGhosts().then(setGhosts).catch(() => setGhosts([]));
    getBattlesRemaining().then(setBattlesLeft).catch(() => setBattlesLeft(FREE_BATTLE_LIMIT));
  }, []);
  useEffect(refreshGhosts, [refreshGhosts]);

  const stopGhostTimer = () => {
    if (ghostTimerRef.current) window.clearInterval(ghostTimerRef.current);
    ghostTimerRef.current = null;
  };
  useEffect(() => stopGhostTimer, []);

  const startRace = useCallback(async (opp: Opponent) => {
    const remaining = await claimBattle().catch(() => FREE_BATTLE_LIMIT);
    if (remaining < 0) {
      setBattlesLeft(0);
      setLimitHit(true);
      return;
    }
    setBattlesLeft(remaining);
    setLimitHit(false);
    stopGhostTimer();
    ghostStartedRef.current = false;
    setOpponent(opp);
    setResult(null);
    setCopied(false);
    setUser({ wpm: 0, accuracy: 100, errors: 0, index: 0, progress: 0, elapsedMs: 0, correctChars: 0, totalChars: 0, errorCountByKey: {} });
    setGhostProgress(0);
    setResetKey((k) => k + 1);
  }, []);

  // Opening a shared challenge link drops you straight into that race.
  // Module-level guard: switching tabs remounts this page and must not
  // claim another weekly battle slot for the same challenge link.
  useEffect(() => {
    if (!challenge) return;
    const claimKey = `${challenge.title}|${challenge.text.length}|${challenge.wpm}`;
    if (claimedChallengeKey === claimKey) return;
    claimedChallengeKey = claimKey;
    const durationMs = Math.max(5000, (challenge.text.length / 5 / challenge.wpm) * 60000);
    startRace({
      name: challenge.title,
      text: challenge.text,
      wpm: challenge.wpm,
      accuracy: challenge.accuracy,
      elo: Math.min(2400, 800 + challenge.wpm * 5),
      offsets: synthesizeTimeline(challenge.text, durationMs),
      isChallenge: true,
    });
  }, [challenge, startRace]);

  // Playback follows the recorded keystroke timeline (pauses included),
  // not linear interpolation — Module 5, criterion 3.
  const startGhostTimer = (opp: Opponent) => {
    if (ghostStartedRef.current) return;
    ghostStartedRef.current = true;
    const start = Date.now();
    ghostTimerRef.current = window.setInterval(() => {
      const p = ghostProgressAt(opp.offsets, Date.now() - start, opp.text.length);
      setGhostProgress(p);
      if (p >= 1) stopGhostTimer();
    }, 80);
  };

  const raceGhost = (g: GhostReplay) => {
    const offsets =
      g.events.length > 1
        ? timelineOffsets(g.events)
        : synthesizeTimeline(
            g.targetText,
            Math.max(3000, (g.targetText.length / 5 / Math.max(g.wpm, 1)) * 60000)
          );
    startRace({
      name: g.name,
      text: g.targetText,
      wpm: g.wpm,
      accuracy: g.accuracy,
      elo: g.elo,
      offsets,
    });
  };

  const handleComplete = async (
    wpm: number,
    accuracy: number,
    errorCountByKey: Record<string, number>,
    events: { key: string; timestamp: number; correct: boolean }[]
  ) => {
    if (!opponent) return;
    stopGhostTimer();
    const userScore = compositeScore(wpm, accuracy);
    const oppScore = compositeScore(opponent.wpm, opponent.accuracy);
    const actual = userScore > oppScore ? 1 : userScore === oppScore ? 0.5 : 0;
    const xpGain = XP_AWARDS.battleComplete + (actual === 1 ? XP_AWARDS.battleWinBonus : 0);
    awardBonusXp(xpGain);
    toast(actual === 1 ? `👻 Ghost defeated — +${xpGain} XP` : `Battle finished — +${xpGain} XP`);
    const newElo = updateElo(elo, opponent.elo, actual);
    setElo(newElo);
    saveElo(newElo);
    setResult({
      headline: actual === 1 ? "Victory — ghost defeated" : actual === 0.5 ? "Draw" : "Defeated — ghost wins",
      detail: `You ${wpm} WPM · ${accuracy}% vs ${opponent.name} ${opponent.wpm} WPM · ${opponent.accuracy}% — Elo ${elo.rating} to ${newElo.rating}`,
      won: actual === 1,
      wpm,
      accuracy,
    });

    try {
      await saveSession({
      textId: opponent.isChallenge ? "challenge" : `battle:${opponent.name}`,
      wpm,
      accuracy,
      errorCountByKey,
      skillScore: computeSkillScore({ wpm, accuracy, events }),
      completedAt: Date.now(),
    });
    await saveGhost({
      name: opponent.name,
      textId: "battle",
      targetText: opponent.text,
      events,
      wpm,
      accuracy,
      elo: newElo.rating,
      createdAt: Date.now(),
      });
    } catch {
      // IndexedDB unavailable: result/Elo still shown, session not persisted.
    }
    refreshGhosts();
    onSessionSaved();
  };

  const copyChallenge = async () => {
    if (!opponent || !result) return;
    const url = buildChallengeUrl({
      title: opponent.name,
      text: opponent.text,
      wpm: result.wpm,
      accuracy: result.accuracy,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const backToGhosts = () => {
    stopGhostTimer();
    setOpponent(null);
    setResult(null);
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(270px,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
    <Panel>
      <div className="space-y-6">
        {challenge && !result && (
          <p className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-sm">
            <span className="font-bold text-[#4338CA]">Challenge received:</span>{" "}
            <span className="font-medium text-[#0F1E3D]">{challenge.title}</span>
            <span className="text-ash">
              {" "}— beat {challenge.wpm} WPM at {challenge.accuracy}% accuracy. Start typing to
              launch the ghost.
            </span>
          </p>
        )}

        {(limitHit || (battlesLeft === 0 && !opponent)) && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#DC2626]">
            Weekly battle limit reached ({FREE_BATTLE_LIMIT} free battles). It resets on
            Monday — practice and weak-key drills stay unlimited.
          </p>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {result && opponent ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative space-y-4 py-4 text-center"
            >
              {result.won && <ParticleBurst />}
              <div
                className={`relative text-2xl font-black tracking-tight ${
                  result.won ? "text-[#0D9488]" : "text-[#0F1E3D]"
                }`}
              >
                {result.headline}
              </div>
              <p className="relative text-sm text-[#475569]">{result.detail}</p>
              <div className="relative flex flex-wrap justify-center gap-2.5">
                <button
                  className="btn disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={battlesLeft === 0}
                  onClick={() => startRace(opponent)}
                >
                  Rematch
                </button>
                <button className="btn-ghost" onClick={copyChallenge}>
                  {copied ? "Challenge link copied" : "Copy challenge link"}
                </button>
                <button className="btn-ghost" onClick={backToGhosts}>
                  Back to ghosts
                </button>
              </div>
            </motion.div>
          ) : opponent ? (
            <motion.div
              key="race"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="space-y-6"
            >
              <BattleProgress
                ghostName={opponent.name}
                ghostWpm={opponent.wpm}
                ghostAccuracy={opponent.accuracy}
                userWpm={user.wpm}
                userAccuracy={user.accuracy}
                userProgress={user.progress}
                ghostProgress={ghostProgress}
              />
              <TypingArea
                targetText={opponent.text}
                resetKey={resetKey}
                soundOn={soundOn}
                onProgress={(p) => {
                  setUser(p);
                  startGhostTimer(opponent);
                }}
                onComplete={handleComplete}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-edge pt-4 text-xs text-ash">
                <span className="min-w-0 truncate">
                  Racing: <span className="font-medium text-[#4F46E5]">{opponent.name}</span>
                </span>
                <button className="btn-ghost !min-h-[40px] shrink-0" onClick={backToGhosts}>
                  Forfeit race
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.section
              key="ghosts"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <SectionHead title="Available ghosts — pick your opponent" />
              {ghosts.length === 0 ? (
                <p className="pt-4 text-sm leading-relaxed text-ash">
                  No ghosts yet. Complete any practice session and your run is saved here as a
                  ghost you can race. Or open a challenge link from a friend.
                </p>
              ) : (
                <motion.ul
                  variants={staggerParent}
                  initial="hidden"
                  animate="show"
                  className="divide-y divide-slate-100 pt-1"
                >
                  {ghosts.map((g) => (
                    <motion.li
                      key={g.id}
                      variants={riseIn}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#0F1E3D]">{g.name}</div>
                        <div className="font-mono text-xs tabular-nums text-ash">
                          {g.wpm} WPM · {g.accuracy}% · Elo {g.elo}
                        </div>
                      </div>
                      <button
                        onClick={() => raceGhost(g)}
                        disabled={battlesLeft === 0}
                        className="btn shrink-0 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Race
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </Panel>

    <BattleSideCards elo={elo} battlesLeft={battlesLeft} />
    </div>
  );
}
