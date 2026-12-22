/**
 * Module 5, criterion 6: free users are limited to 3 ghost battles per
 * week. Pure logic here (unit-tested); the count itself is stored in
 * IndexedDB by data/ghost-store.ts.
 */
export const FREE_BATTLE_LIMIT = 3;

/** Monday 00:00 local time of the week containing `date`, as a timestamp. */
export function weekStartOf(date: Date): number {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day; // back to Monday
  d.setDate(d.getDate() + diff);
  return d.getTime();
}

export function battlesRemaining(usedThisWeek: number): number {
  return Math.max(0, FREE_BATTLE_LIMIT - usedThisWeek);
}

export function canBattle(usedThisWeek: number): boolean {
  return battlesRemaining(usedThisWeek) > 0;
}
