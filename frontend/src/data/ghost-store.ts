import Dexie, { Table } from "dexie";
import { KeystrokeEvent } from "../engine/types";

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

class GhostDB extends Dexie {
  ghosts!: Table<GhostReplay, number>;

  constructor() {
    super("typeera-ghost-db");
    this.version(1).stores({
      ghosts: "++id, textId, createdAt",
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

// Battle limit tracking (3 per week for free users)
const BATTLE_LIMIT_KEY = "typeera-battle-limit";

interface BattleLimit {
  weekStart: number;
  count: number;
}

function getWeekStart(): number {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(now.setDate(diff)).setHours(0, 0, 0, 0);
}

export function getBattlesThisWeek(): number {
  const raw = localStorage.getItem(BATTLE_LIMIT_KEY);
  if (!raw) return 0;
  const data: BattleLimit = JSON.parse(raw);
  if (data.weekStart !== getWeekStart()) return 0;
  return data.count;
}

export function incrementBattleCount(): void {
  const current = getBattlesThisWeek();
  const data: BattleLimit = { weekStart: getWeekStart(), count: current + 1 };
  localStorage.setItem(BATTLE_LIMIT_KEY, JSON.stringify(data));
}

export const FREE_BATTLE_LIMIT = 3;