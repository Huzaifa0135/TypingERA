import Dexie, { Table } from "dexie";
import { KeystrokeEvent } from "../engine/types";
import { FREE_BATTLE_LIMIT, weekStartOf, battlesRemaining } from "../engine/battle-limit";

export { FREE_BATTLE_LIMIT };

export interface GhostReplay {
  id?: number;
  name: string;
  textId: string;
  targetText: string;
  events: KeystrokeEvent[];
  wpm: number;
  accuracy: number;
  elo: number;
  createdAt: number;
}

export interface BattleWeekRecord {
  weekStart: number; // Monday 00:00 timestamp — primary key
  count: number;
}

class GhostDB extends Dexie {
  ghosts!: Table<GhostReplay, number>;
  battleWeeks!: Table<BattleWeekRecord, number>;

  constructor() {
    super("typeera-ghost-db");
    this.version(1).stores({
      ghosts: "++id, textId, createdAt",
    });
    // v2 (Module 5): weekly battle-limit counter stored in IndexedDB.
    this.version(2).stores({
      ghosts: "++id, textId, createdAt",
      battleWeeks: "weekStart",
    });
  }
}

export const ghostDb = new GhostDB();

export async function saveGhost(ghost: Omit<GhostReplay, "id">): Promise<number> {
  return ghostDb.ghosts.add(ghost);
}

export async function getGhosts(textId?: string): Promise<GhostReplay[]> {
  if (textId) {
    return ghostDb.ghosts.where("textId").equals(textId).toArray();
  }
  return ghostDb.ghosts.orderBy("createdAt").reverse().toArray();
}

export async function deleteGhost(id: number): Promise<void> {
  await ghostDb.ghosts.delete(id);
}


// --- Module 5, criterion 6: 3 ghost battles/week for free users, counted
// in IndexedDB (one record per week, keyed by Monday 00:00). Challenge-link
// races count as battles too — same race, same limit.
export async function getBattlesUsedThisWeek(now = new Date()): Promise<number> {
  const record = await ghostDb.battleWeeks.get(weekStartOf(now));
  return record?.count ?? 0;
}

export async function getBattlesRemaining(now = new Date()): Promise<number> {
  return battlesRemaining(await getBattlesUsedThisWeek(now));
}

/**
 * Atomically claim one battle slot for this week.
 * Returns remaining battles after the claim, or -1 if the limit is reached.
 */
export async function claimBattle(now = new Date()): Promise<number> {
  const weekStart = weekStartOf(now);
  return ghostDb.transaction("rw", ghostDb.battleWeeks, async () => {
    const record = await ghostDb.battleWeeks.get(weekStart);
    const used = record?.count ?? 0;
    if (used >= FREE_BATTLE_LIMIT) return -1;
    await ghostDb.battleWeeks.put({ weekStart, count: used + 1 });
    return FREE_BATTLE_LIMIT - (used + 1);
  });
}
