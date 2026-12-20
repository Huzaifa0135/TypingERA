import { useEffect, useRef, useState } from "react";
import { LessonEngine } from "../engine/lesson-engine";
import { BattleProgress } from "../components/BattleProgress";
import {
  getGhosts,
  getBattlesThisWeek,
  incrementBattleCount,
  FREE_BATTLE_LIMIT,
  GhostReplay,
} from "../data/ghost-store";
import {
  updateElo,
  compositeScore,
  INITIAL_ELO,
  EloState,
} from "../engine/elo-calculator";

const ELO_KEY = "typeera-elo";

function loadElo(): EloState {
  const raw = localStorage.getItem(ELO_KEY);
  if (!raw) return { rating: INITIAL_ELO, matchesPlayed: 0 };
  return JSON.parse(raw);
}

function saveElo(state: EloState): void {
  localStorage.setItem(ELO_KEY, JSON.stringify(state));
}

export function BattlePage() {
  const [ghosts, setGhosts] = useState<GhostReplay[]>([]);
  const [activeGhost, setActiveGhost] = useState<GhostReplay | null>(null);
  const [elo, setElo] = useState<EloState>(loadElo());
  const [userWpm, setUserWpm] = useState(0);
  const [userAccuracy, setUserAccuracy] = useState(100);
  const [userProgress, setUserProgress] = useState(0);
  const [ghostProgress, setGhostProgress] = useState(0);
  const [battleResult, setBattleResult] = useState<string | null>(null);
  const [battlesThisWeek, setBattlesThisWeek] = useState(getBattlesThisWeek());
  const engineRef = useRef<LessonEngine | null>(null);
  const ghostTimerRef = useRef<number | null>(null);

  useEffect(() => {
    getGhosts().then(setGhosts);
  }, []);

  const startBattle = (ghost: GhostReplay) => {
    if (battlesThisWeek >= FREE_BATTLE_LIMIT) {
      setBattleResult("Weekly battle limit reached. Upgrade to Pro for unlimited battles.");
      return;
    }
    setActiveGhost(ghost);
    setBattleResult(null);
    setUserWpm(0);
    setUserAccuracy(100);
    setUserProgress(0);
    setGhostProgress(0);
    engineRef.current = new LessonEngine({ targetText: ghost.targetText });
    incrementBattleCount();
    setBattlesThisWeek(getBattlesThisWeek());

    const totalGhostMs = ghost.events.length > 0
      ? ghost.events[ghost.events.length - 1].timestamp - ghost.events[0].timestamp
      : 10000;
    const startTime = Date.now();
    if (ghostTimerRef.current) window.clearInterval(ghostTimerRef.current);
    ghostTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / Math.max(totalGhostMs, 1000));
      setGhostProgress(progress);
      if (progress >= 1 && ghostTimerRef.current) {
        window.clearInterval(ghostTimerRef.current);
      }
    }, 100);
  };

  useEffect(() => {
    if (!activeGhost) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return;
      e.preventDefault();
      const engine = engineRef.current;
      if (!engine) return;

      engine.handleKey(e.key);
      const s = engine.getStats();
      setUserWpm(s.wpm);
      setUserAccuracy(s.accuracy);
      setUserProgress(engine.getCurrentIndex() / activeGhost.targetText.length);

      if (engine.isComplete()) {
        if (ghostTimerRef.current) window.clearInterval(ghostTimerRef.current);
        const userScore = compositeScore(s.wpm, s.accuracy);
        const ghostScore = compositeScore(activeGhost.wpm, activeGhost.accuracy);
        const actual = userScore > ghostScore ? 1 : userScore === ghostScore ? 0.5 : 0;
        const newElo = updateElo(elo, activeGhost.elo, actual);
        setElo(newElo);
        saveElo(newElo);
        setBattleResult(
          actual === 1
            ? `You won! Elo: ${elo.rating} → ${newElo.rating}`
            : actual === 0.5
            ? `Draw! Elo: ${elo.rating} → ${newElo.rating}`
            : `You lost. Elo: ${elo.rating} → ${newElo.rating}`
        );
        setActiveGhost(null);
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      if (ghostTimerRef.current) window.clearInterval(ghostTimerRef.current);
    };
  }, [activeGhost, elo]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Async Battles</h2>
        <div className="text-sm text-gray-600">
          Elo: <strong>{elo.rating}</strong> · Battles this week: {battlesThisWeek}/{FREE_BATTLE_LIMIT}
        </div>
      </div>

      {battleResult && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded">
          {battleResult}
        </div>
      )}

      {activeGhost && (
        <div className="space-y-4">
          <BattleProgress
            ghostWpm={activeGhost.wpm}
            ghostAccuracy={activeGhost.accuracy}
            userWpm={userWpm}
            userAccuracy={userAccuracy}
            userProgress={userProgress}
            ghostProgress={ghostProgress}
          />
          <div className="font-mono text-lg p-4 bg-white rounded shadow">
            {activeGhost.targetText.split("").map((char, i) => (
              <span
                key={i}
                className={
                  i < (engineRef.current?.getCurrentIndex() ?? 0)
                    ? "text-green-600"
                    : i === (engineRef.current?.getCurrentIndex() ?? 0)
                    ? "bg-yellow-200"
                    : "text-gray-400"
                }
              >
                {char}
              </span>
            ))}
          </div>
        </div>
      )}

      {!activeGhost && (
        <div className="space-y-2">
          <h3 className="font-semibold">Available Ghosts</h3>
          {ghosts.length === 0 ? (
            <p className="text-sm text-gray-500">
              No ghosts yet. Complete a session to record one.
            </p>
          ) : (
            <ul className="space-y-2">
              {ghosts.map((g) => (
                <li key={g.id} className="flex justify-between items-center p-3 bg-white rounded shadow">
                  <div>
                    <div className="font-medium">{g.name}</div>
                    <div className="text-xs text-gray-500">
                      {g.wpm} WPM · {g.accuracy}% · Elo {g.elo}
                    </div>
                  </div>
                  <button
                    onClick={() => startBattle(g)}
                    disabled={battlesThisWeek >= FREE_BATTLE_LIMIT}
                    className="px-3 py-1 bg-purple-600 text-white rounded text-sm disabled:opacity-50"
                  >
                    Race
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}