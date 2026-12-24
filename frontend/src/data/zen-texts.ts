/**
 * Zen Mode texts: calm, interesting, original short passages.
 * No timer, no score — just pleasant typing.
 */
export interface ZenText {
  id: string;
  title: string;
  text: string;
}

export const ZEN_TEXTS: ZenText[] = [
  { id: "zen-river", title: "The River", text: "A river never hurries, yet it reaches the sea. It bends around stones, rests in quiet pools, and keeps moving through every season. Sit beside it long enough and your breathing slows to match its patience." },
  { id: "zen-tea", title: "Evening Tea", text: "The kettle sings softly, steam curls into the cool evening air, and the first sip of tea warms more than your hands. Some moments ask for nothing except that you notice them before they pass." },
  { id: "zen-stars", title: "Under the Stars", text: "Far from the city lights, the sky fills with more stars than anyone can count. Each one is a distant sun, and the light touching your eyes tonight began its journey long before you were born." },
  { id: "zen-garden", title: "The Quiet Garden", text: "In the early morning the garden belongs to the birds. Dew rests on every leaf, the soil smells of rain, and a single rose opens slowly, in no hurry at all to impress anyone." },
  { id: "zen-breeze", title: "A Soft Breeze", text: "The breeze moves through the wheat like a slow wave across a golden sea. It carries the smell of earth and distant rain, and for a moment every worry feels lighter than the air itself." },
  { id: "zen-book", title: "An Old Book", text: "An old book holds two stories: the one printed on its pages, and the one written by the hands that turned them. A folded corner, a faded note, a pressed leaf between chapters." },
  { id: "zen-morning", title: "First Light", text: "Before the streets wake, the sky turns the colour of apricots. Birds test their voices one by one, and the world feels newly made, as if yesterday's troubles were politely left behind." },
  { id: "zen-rain", title: "Gentle Rain", text: "Rain on a tin roof makes its own music, soft and steady. Inside, a cup of tea, a warm blanket, and nowhere you need to be. Some days are not for achieving. They are for resting." },
  { id: "zen-mountain", title: "The Mountain Path", text: "The path climbs slowly through pine trees, and each turn shows a wider view of the valley below. You do not need to reach the top today. The walking itself is the reward." },
  { id: "zen-kindness", title: "A Small Kindness", text: "Kindness rarely announces itself. It is a door held open, a seat offered, a message that says I was thinking of you. Small things, done quietly, change the temperature of a whole day." },
];

export function pickZenText(excludeId?: string, rng: () => number = Math.random): ZenText {
  const pool = excludeId && ZEN_TEXTS.length > 1 ? ZEN_TEXTS.filter((t) => t.id !== excludeId) : ZEN_TEXTS;
  const roll = Math.min(Math.max(rng(), 0), 0.999999999);
  return pool[Math.floor(roll * pool.length)];
}
