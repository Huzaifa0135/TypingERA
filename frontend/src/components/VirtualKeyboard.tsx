interface Props {
  nextKey: string | null;
}

const ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const FINGER_MAP: Record<string, string> = {
  q: "left pinky", w: "left ring", e: "left middle", r: "left index",
  t: "left index", y: "right index", u: "right index", i: "right middle",
  o: "right ring", p: "right pinky",
  a: "left pinky", s: "left ring", d: "left middle", f: "left index",
  g: "left index", h: "right index", j: "right index", k: "right middle",
  l: "right ring",
  z: "left pinky", x: "left ring", c: "left middle", v: "left index",
  b: "left index", n: "right index", m: "right index",
};

export function VirtualKeyboard({ nextKey }: Props) {
  const target = nextKey?.toLowerCase() ?? null;

  return (
    <div className="space-y-2">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-1 justify-center">
          {row.map((k) => {
            const isNext = k === target;
            return (
              <div
                key={k}
                className={`w-9 h-9 rounded flex items-center justify-center text-sm font-mono border ${
                  isNext
                    ? "bg-blue-500 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300"
                }`}
                title={FINGER_MAP[k]}
              >
                {k}
              </div>
            );
          })}
        </div>
      ))}
      {target && FINGER_MAP[target] && (
        <div className="text-center text-xs text-gray-500">
          Use your {FINGER_MAP[target]} finger
        </div>
      )}
    </div>
  );
}