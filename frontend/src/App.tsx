import { useEffect, useState } from "react";
import { TypingArea } from "./components/TypingArea";
import { ResultsPanel } from "./components/ResultsPanel";
import { WeaknessHeatmap } from "./components/WeaknessHeatmap";
import { BattlePage } from "./pages/BattlePage";
import { libraries, TextEntry } from "./data/curriculum";
import {
  saveSession,
  getRecentSessions,
  SessionRecord,
} from "./data/progress-store";
import { saveGhost } from "./data/ghost-store";
import {
  computeKeyErrorRates,
  computeBigramLatencies,
  getTopWeakKeys,
  KeyErrorRate,
  BigramLatency,
} from "./engine/error-attributor";
import { computeSkillScore } from "./engine/skill-score";
import { generateDrillText } from "./engine/drill-generator";

interface FullResult {
  wpm: number;
  accuracy: number;
  errorCountByKey: Record<string, number>;
  events: { key: string; timestamp: number; correct: boolean }[];
  keyRates: Record<string, KeyErrorRate>;
  bigrams: BigramLatency[];
  skillScore: number;
  drillText: string;
}

export default function App() {
  const [sessionResult, setSessionResult] = useState<FullResult | null>(null);
  const [history, setHistory] = useState<SessionRecord[]>([]);
  const [selectedLib, setSelectedLib] = useState<string>("workplace");
  const [selectedTextId, setSelectedTextId] = useState(libraries.workplace[0].id);
  const [tab, setTab] = useState<"practice" | "battle">("practice");

  const libTexts = libraries[selectedLib];
  const selectedText =
    libTexts.find((t) => t.id === selectedTextId) ?? libTexts[0];

  useEffect(() => {
    getRecentSessions(5).then(setHistory);
  }, [sessionResult]);

  const handleComplete = async (
    wpm: number,
    accuracy: number,
    errorCountByKey: Record<string, number>,
    events: { key: string; timestamp: number; correct: boolean }[]
  ) => {
    const keyRates = computeKeyErrorRates(events, selectedText.text);
    const bigrams = computeBigramLatencies(events, selectedText.text);
    const skillScore = computeSkillScore({ wpm, accuracy, events });
    const topWeak = getTopWeakKeys(keyRates, 3).map((w) => w.key);
    const drillText = generateDrillText(topWeak, 25);

    setSessionResult({
      wpm,
      accuracy,
      errorCountByKey,
      events,
      keyRates,
      bigrams,
      skillScore,
      drillText,
    });

    await saveSession({
      textId: selectedText.id,
      wpm,
      accuracy,
      errorCountByKey,
      completedAt: Date.now(),
    });

    await saveGhost({
      name: selectedText.title,
      textId: selectedText.id,
      targetText: selectedText.text,
      events,
      wpm,
      accuracy,
      elo: 1000,
      createdAt: Date.now(),
    });
  };

  const handleTryAgain = () => setSessionResult(null);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">TypeERA</h1>

        <div className="flex gap-2">
          <button
            onClick={() => setTab("practice")}
            className={`px-4 py-2 rounded ${
              tab === "practice" ? "bg-blue-600 text-white" : "bg-white border"
            }`}
          >
            Practice
          </button>
          <button
            onClick={() => setTab("battle")}
            className={`px-4 py-2 rounded ${
              tab === "battle" ? "bg-blue-600 text-white" : "bg-white border"
            }`}
          >
            Battles
          </button>
        </div>

        {tab === "battle" && <BattlePage />}

        {tab === "practice" && (
          <>
            <div className="flex gap-2 mb-2">
              {Object.keys(libraries).map((lib) => (
                <button
                  key={lib}
                  onClick={() => {
                    setSelectedLib(lib);
                    setSelectedTextId(libraries[lib][0].id);
                    setSessionResult(null);
                  }}
                  className={`px-3 py-1 text-sm rounded capitalize ${
                    lib === selectedLib
                      ? "bg-green-600 text-white"
                      : "bg-white border border-gray-300"
                  }`}
                >
                  {lib}
                </button>
              ))}
            </div>

            <div className="flex gap-2 flex-wrap">
              {libTexts.map((t: TextEntry) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTextId(t.id);
                    setSessionResult(null);
                  }}
                  className={`px-3 py-1 text-sm rounded ${
                    t.id === selectedTextId
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-gray-300"
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>

            {sessionResult ? (
              <div className="space-y-4">
                <ResultsPanel
                  wpm={sessionResult.wpm}
                  accuracy={sessionResult.accuracy}
                  errorCountByKey={sessionResult.errorCountByKey}
                  onTryAgain={handleTryAgain}
                />

                <div className="p-4 bg-white rounded shadow">
                  <div className="text-sm text-gray-500">Skill Score</div>
                  <div className="text-2xl font-bold">
                    {sessionResult.skillScore} / 100
                  </div>
                </div>

                <div className="p-4 bg-white rounded shadow">
                  <WeaknessHeatmap rates={sessionResult.keyRates} />
                </div>

                {sessionResult.bigrams.length > 0 && (
                  <div className="p-4 bg-white rounded shadow">
                    <h3 className="font-semibold text-sm text-gray-600 mb-2">
                      Slowest Bigram Transitions
                    </h3>
                    <ul className="text-sm space-y-1">
                      {sessionResult.bigrams.map((b) => (
                        <li key={b.bigram} className="flex justify-between">
                          <span className="font-mono">{b.bigram}</span>
                          <span>
                            {b.avgMs} ms ({b.count}x)
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="p-4 bg-white rounded shadow">
                  <h3 className="font-semibold text-sm text-gray-600 mb-2">
                    Weakness-Driven Drill
                  </h3>
                  <p className="font-mono text-sm">{sessionResult.drillText}</p>
                </div>
              </div>
            ) : (
              <TypingArea
                targetText={selectedText.text}
                onComplete={(wpm, accuracy, errorCountByKey, events) =>
                  handleComplete(wpm, accuracy, errorCountByKey, events)
                }
              />
            )}

            {history.length > 0 && (
              <div className="p-4 bg-white rounded shadow">
                <h3 className="font-semibold mb-2">Recent Sessions</h3>
                <ul className="text-sm space-y-1">
                  {history.map((s) => (
                    <li key={s.id} className="flex justify-between">
                      <span>{s.textId}</span>
                      <span>
                        {s.wpm} WPM · {s.accuracy}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}