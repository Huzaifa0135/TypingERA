interface Props {
  ghostWpm: number;
  ghostAccuracy: number;
  userWpm: number;
  userAccuracy: number;
  userProgress: number; // 0–1
  ghostProgress: number; // 0–1
}

export function BattleProgress({
  ghostWpm,
  ghostAccuracy,
  userWpm,
  userAccuracy,
  userProgress,
  ghostProgress,
}: Props) {
  return (
    <div className="space-y-4 p-4 bg-white rounded shadow">
      <h3 className="font-semibold">Ghost Race</h3>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>You ({userWpm} WPM · {userAccuracy}%)</span>
          <span>{Math.round(userProgress * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded h-3">
          <div
            className="bg-blue-600 h-3 rounded transition-all"
            style={{ width: `${userProgress * 100}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Ghost ({ghostWpm} WPM · {ghostAccuracy}%)</span>
          <span>{Math.round(ghostProgress * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded h-3">
          <div
            className="bg-purple-500 h-3 rounded transition-all"
            style={{ width: `${ghostProgress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}