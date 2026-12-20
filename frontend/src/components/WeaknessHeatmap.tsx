import { KeyErrorRate } from "../engine/error-attributor";

interface Props {
    rates: Record<string, KeyErrorRate>;
}

const ROWS = [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
];

function colorFor(rate: number): string {
    if (rate === 0) return "bg-green-100 text-green-800";
    if (rate < 0.1) return "bg-yellow-100 text-yellow-800";
    if (rate < 0.25) return "bg-orange-200 text-orange-900";
    return "bg-red-300 text-red-900";
}

export function WeaknessHeatmap({ rates }: Props) {
    return (
        <div className="space-y-2">
            <h3 className="font-semibold text-sm text-gray-600">Error Heatmap</h3>
            {ROWS.map((row, ri) => (
                <div key={ri} className="flex gap-1 justify-center">
                    {row.map((k) => {
                        const r = rates[k];
                        const rate = r?.rate ?? 0;
                        return (
                            <div
                                key={k}
                                className={`w-9 h-9 rounded flex items-center justify-center text-sm font-mono font-bold ${colorFor(rate)}`}
                                title={`${k}: ${r?.errors ?? 0} errors / ${r?.total ?? 0} presses`}
                            >
                                {k}
                            </div>
                        );
                    })}
                </div>
            ))}
            <div className="flex gap-3 text-xs text-gray-500 justify-center">
                <span>🟩 0%</span>
                <span>🟨 &lt;10%</span>
                <span>🟧 &lt;25%</span>
                <span>🟥 ≥25%</span>
            </div>
        </div>
    );
}