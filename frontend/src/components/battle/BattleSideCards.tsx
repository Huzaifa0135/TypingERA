import { Panel } from "../ui/primitives";
import { FREE_BATTLE_LIMIT } from "../../data/ghost-store";
import { EloState } from "../../engine/elo-calculator";

interface Props {
  elo: EloState;
  battlesLeft: number | null;
}

/** Right column on Battle: Elo rating card + how battles work. */
export function BattleSideCards({ elo, battlesLeft }: Props) {
  return (
<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
  <Panel>
    <h2 className="card-title">Your rating</h2>
    <div className="mt-4 flex items-end gap-2">
      <span className="font-mono text-6xl font-black leading-none tabular-nums text-[#0F1E3D]">
        {elo.rating}
      </span>
      <span className="pb-1 text-sm font-semibold text-ash">Elo</span>
    </div>
    <p className="mt-3 text-sm text-ash">
      {elo.matchesPlayed} matches played · starts at 1000, K=40 for your first 30 matches,
      then K=20.
    </p>
    <div className="mt-5 border-t border-edge pt-4">
      <div className="flex items-center justify-between">
        <span className="label">Battles this week</span>
        <span className="font-mono text-sm font-bold tabular-nums text-[#0F1E3D]">
          {battlesLeft === null ? "—" : `${battlesLeft}/${FREE_BATTLE_LIMIT} left`}
        </span>
      </div>
      <div className="mt-3 flex gap-2" aria-hidden="true">
        {Array.from({ length: FREE_BATTLE_LIMIT }).map((_, i) => (
          <span
            key={i}
            className={`h-2.5 flex-1 rounded-full ${
              battlesLeft !== null && i < battlesLeft
                ? "bg-[#4F46E5] shadow-glow-sm"
                : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-ash">
        Free plan includes {FREE_BATTLE_LIMIT} ghost battles per week. The limit resets on
        Monday; practice stays unlimited.
      </p>
    </div>
  </Panel>

  <Panel>
    <h2 className="card-title">How battles work</h2>
    <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-ash">
      <li>
        <span className="font-mono font-bold text-[#4F46E5]">1.</span> Pick a ghost — every
        finished practice session saves one.
      </li>
      <li>
        <span className="font-mono font-bold text-[#4F46E5]">2.</span> Start typing and the ghost
        replays its real keystroke timeline.
      </li>
      <li>
        <span className="font-mono font-bold text-[#4F46E5]">3.</span> Winner is decided by speed
        and accuracy together; Elo updates after each race.
      </li>
    </ol>
  </Panel>
</div>
  );
}
