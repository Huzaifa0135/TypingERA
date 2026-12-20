import { getTopWeakKeys } from "../data/progress-store";

interface Props {
  wpm: number;
  accuracy: number;
  errorCountByKey: Record<string, number>;
  onTryAgain: () => void;
}

export function ResultsPanel({ wpm, accuracy, errorCountByKey, onTryAgain }: Props) {
  const weakKeys = getTopWeakKeys(errorCountByKey, 3);

  return (
    <div className="p-6 bg-white rounded-lg shadow space-y-4">
      <h2 className="text-2xl font-bold">Session Complete</h2>

      <div className="flex gap-8">
        <div>
          <div className="text-sm text-gray-500">WPM</div>
          <div className="text-3xl font-bold">{wpm}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">Accuracy</div>
          <div className="text-3xl font-bold">{accuracy}%</div>
        </div>
      </div>

      <div>
        <div className="text-sm text-gray-500 mb-2">Top 3 Weak Keys</div>
        {weakKeys.length === 0 ? (
          <p className="text-green-600">No errors — excellent!</p>
        ) : (
          <div className="flex gap-3">
            {weakKeys.map(({ key, errors }) => (
              <div
                key={key}
                className="px-4 py-2 bg-red-50 border border-red-200 rounded text-center"
              >
                <div className="text-xl font-mono font-bold">{key}</div>
                <div className="text-xs text-red-600">{errors} errors</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={onTryAgain}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Try Again
      </button>
    </div>
  );
}