import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell, PageHeader, Tab } from "./components/layout/AppShell";
import { PracticePage } from "./pages/PracticePage";
import { BattlePage } from "./pages/BattlePage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { Leaderboard } from "./components/battle/Leaderboard";
import { getAllSessions, SessionRecord } from "./data/progress-store";
import { getGhosts, GhostReplay } from "./data/ghost-store";
import { loadElo } from "./data/elo-store";
import { readChallengeFromUrl, Challenge } from "./utils/challenge";
import { levelFromXp, sessionXp } from "./utils/format";

function loadToggle(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : raw === "1";
  } catch {
    return fallback; // storage blocked (sandboxed frame / file://) — app still works
  }
}

function saveToggle(key: string, on: boolean): void {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {
    // storage unavailable — toggle simply won't persist
  }
}

const PAGE_META: Record<Tab, { title: string; description: string }> = {
  practice: {
    title: "Practice",
    description: "Improve your speed and accuracy",
  },
  battle: {
    title: "Ghost battles",
    description: "Race your past self and shared challenges. Free plan: 3 battles per week.",
  },
  analytics: {
    title: "Analytics",
    description: "Your speed, accuracy, weak keys and session history — stored on this device.",
  },
  leaderboard: {
    title: "Leaderboard",
    description: "Local rankings from this device only. No fake players — beat your own ghosts.",
  },
};

/**
 * Approved PNG design: 260px sidebar (desktop) / top bar + bottom tabs (mobile),
 * page header with Elo + Level cards, wide two-column workspaces.
 */
export default function App() {
  const [challenge] = useState<Challenge | null>(() => readChallengeFromUrl());
  const [tab, setTab] = useState<Tab>(challenge ? "battle" : "practice");
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [ghosts, setGhosts] = useState<GhostReplay[]>([]);
  const [eloRating, setEloRating] = useState(() => loadElo().rating);
  const [soundOn, setSoundOn] = useState(() => loadToggle("typingera-sound", true));
  const [showKeyboard, setShowKeyboard] = useState(() => loadToggle("typingera-keyboard", true));

  const refresh = useCallback(() => {
    getAllSessions().then(setSessions).catch(() => setSessions([]));
    getGhosts().then(setGhosts).catch(() => setGhosts([]));
    setEloRating(loadElo().rating);
  }, []);
  useEffect(refresh, [refresh, tab]);

  useEffect(() => saveToggle("typingera-sound", soundOn), [soundOn]);
  useEffect(() => saveToggle("typingera-keyboard", showKeyboard), [showKeyboard]);

  const levelInfo = useMemo(() => {
    const xp = sessions.reduce((a, s) => a + sessionXp(s.wpm, s.accuracy), 0);
    const info = levelFromXp(xp);
    return { level: info.level, pct: (info.intoLevel / info.nextLevelAt) * 100 };
  }, [sessions]);

  const meta = PAGE_META[tab];

  return (
    <AppShell
      tab={tab}
      onTabChange={setTab}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn((v) => !v)}
      showKeyboard={showKeyboard}
      onToggleKeyboard={() => setShowKeyboard((v) => !v)}
      challengeActive={Boolean(challenge)}
      level={levelInfo.level}
    >
      <PageHeader
        title={meta.title}
        description={meta.description}
        elo={eloRating}
        level={levelInfo.level}
        levelPct={levelInfo.pct}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
        >
          {tab === "practice" && (
            <PracticePage soundOn={soundOn} showKeyboard={showKeyboard} onSessionSaved={refresh} sessions={sessions} onNavigate={setTab} />
          )}
          {tab === "battle" && (
            <BattlePage
              soundOn={soundOn}
              showKeyboard={showKeyboard}
              challenge={challenge}
              onSessionSaved={refresh}
            />
          )}
          {tab === "analytics" && <AnalyticsPage sessions={sessions} />}
          {tab === "leaderboard" && <Leaderboard sessions={sessions} ghosts={ghosts} />}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
