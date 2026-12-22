interface Props {
  nextKey: string | null;
  lastPressed?: { key: string; correct: boolean; nonce: number } | null;
}

interface KeyDef {
  /** Character this key produces (base, unshifted). */
  key: string;
  label: string;
  sub?: string;
  /** Flex width relative to a normal key. */
  w?: number;
  align?: "left" | "center";
}

const ROWS: KeyDef[][] = [
  [
    { key: "`", label: "~", sub: "`" },
    { key: "1", label: "!", sub: "1" },
    { key: "2", label: "@", sub: "2" },
    { key: "3", label: "#", sub: "3" },
    { key: "4", label: "$", sub: "4" },
    { key: "5", label: "%", sub: "5" },
    { key: "6", label: "^", sub: "6" },
    { key: "7", label: "&", sub: "7" },
    { key: "8", label: "*", sub: "8" },
    { key: "9", label: "(", sub: "9" },
    { key: "0", label: ")", sub: "0" },
    { key: "-", label: "_", sub: "-" },
    { key: "=", label: "+", sub: "=" },
    { key: "Backspace", label: "← Backspace", w: 2, align: "left" },
  ],
  [
    { key: "Tab", label: "Tab ⇥", w: 1.5, align: "left" },
    ...["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"].map((k) => ({
      key: k,
      label: k.toUpperCase(),
    })),
    { key: "[", label: "{", sub: "[" },
    { key: "]", label: "}", sub: "]" },
    { key: "\\", label: "|", sub: "\\", w: 1.5 },
  ],
  [
    { key: "CapsLock", label: "Caps Lock", w: 1.75, align: "left" },
    ...["a", "s", "d", "f", "g", "h", "j", "k", "l"].map((k) => ({
      key: k,
      label: k.toUpperCase(),
    })),
    { key: ";", label: ":", sub: ";" },
    { key: "'", label: '"', sub: "'" },
    { key: "Enter", label: "↵ Enter", w: 2.25 },
  ],
  [
    { key: "Shift", label: "⇧ Shift", w: 2.25, align: "left" },
    ...["z", "x", "c", "v", "b", "n", "m"].map((k) => ({
      key: k,
      label: k.toUpperCase(),
    })),
    { key: ",", label: "<", sub: "," },
    { key: ".", label: ">", sub: "." },
    { key: "/", label: "?", sub: "/" },
    { key: "Shift", label: "⇧ Shift", w: 2.75 },
  ],
  [
    { key: "Control", label: "", w: 1.25 },
    { key: "Meta", label: "", w: 1.25 },
    { key: "Alt", label: "", w: 1.25 },
    { key: " ", label: "", w: 6.25 },
    { key: "Alt", label: "", w: 1.25 },
    { key: "Meta", label: "", w: 1.25 },
    { key: "Control", label: "", w: 1.25 },
    { key: "Control", label: "", w: 1.25 },
  ],
];

const SHIFT_MAP: Record<string, string> = {
  "~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6",
  "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[",
  "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/",
};

const FINGER_MAP: Record<string, string> = {
  "`": "left pinky", "1": "left pinky", "2": "left ring", "3": "left middle",
  "4": "left index", "5": "left index", "6": "right index", "7": "right index",
  "8": "right middle", "9": "right ring", "0": "right pinky", "-": "right pinky",
  "=": "right pinky",
  q: "left pinky", w: "left ring", e: "left middle", r: "left index",
  t: "left index", y: "right index", u: "right index", i: "right middle",
  o: "right ring", p: "right pinky", "[": "right pinky", "]": "right pinky",
  "\\": "right pinky",
  a: "left pinky", s: "left ring", d: "left middle", f: "left index",
  g: "left index", h: "right index", j: "right index", k: "right middle",
  l: "right ring", ";": "right pinky", "'": "right pinky",
  z: "left pinky", x: "left ring", c: "left middle", v: "left index",
  b: "left index", n: "right index", m: "right index", ",": "right middle",
  ".": "right ring", "/": "right pinky", " ": "thumb",
};

function baseKey(char: string | null): { key: string | null; shift: boolean } {
  if (!char) return { key: null, shift: false };
  if (SHIFT_MAP[char]) return { key: SHIFT_MAP[char], shift: true };
  if (/[A-Z]/.test(char)) return { key: char.toLowerCase(), shift: true };
  return { key: char, shift: false };
}

/**
 * Realistic green backlit keyboard from the approved PNG: full rows with
 * Tab/Caps/Shift/Enter/Backspace, 3D keycaps, green bloom underneath,
 * next key solid bright green, pressed key depresses and flashes.
 * Keys flex-shrink so the board fits a 320px phone.
 */
export function VirtualKeyboard({ nextKey, lastPressed }: Props) {
  const { key: target, shift } = baseKey(nextKey);
  const pressed = baseKey(lastPressed?.key ?? null).key;

  const keyClass = (k: string) => {
    if (k === pressed && lastPressed)
      return lastPressed.correct ? "keycap keycap-down" : "keycap keycap-wrong";
    if (k === target) return "keycap keycap-next animate-ringpulse";
    if (k === "Shift" && shift) return "keycap keycap-next";
    return "keycap";
  };

  return (
    <div className="relative select-none px-1 pt-1 sm:px-6" aria-hidden="true">
      {/* green backlight bloom under the board, as in the PNG */}
      <div className="pointer-events-none absolute -bottom-8 left-1/2 h-24 w-[82%] -translate-x-1/2 rounded-full bg-matrix/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-8 bottom-0 h-10 rounded-full bg-matrix/10 blur-2xl" />

      <div className="relative rounded-2xl border border-white/[0.06] bg-[#0a0f13] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_18px_36px_-18px_rgba(0,0,0,0.9)] sm:p-2.5">
        <div className="space-y-[3px] sm:space-y-1.5">
          {ROWS.map((row, ri) => (
            <div key={ri} className="flex gap-[3px] sm:gap-1.5">
              {row.map((def, ki) => (
                <div
                  key={`${def.key}-${ki}`}
                  title={FINGER_MAP[def.key]}
                  style={{ flex: `${def.w ?? 1} 1 0%` }}
                  className={`flex h-8 min-w-0 flex-col items-center justify-center overflow-hidden rounded-[5px] font-mono font-semibold leading-none min-[400px]:h-9 sm:h-12 sm:rounded-lg ${
                    def.align === "left" ? "items-start pl-1.5 sm:pl-2.5" : ""
                  } ${keyClass(def.key)}`}
                >
                  {def.sub ? (
                    <>
                      <span className="text-[7px] opacity-80 min-[400px]:text-[8px] sm:text-[10px]">
                        {def.label}
                      </span>
                      <span className="mt-0.5 text-[8px] min-[400px]:text-[9px] sm:text-xs">
                        {def.sub}
                      </span>
                    </>
                  ) : (
                    <span
                      className={
                        def.label.length > 2
                          ? "whitespace-nowrap text-[6px] min-[400px]:text-[7px] sm:text-[11px]"
                          : "text-[9px] min-[400px]:text-[10px] sm:text-sm"
                      }
                    >
                      {def.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <p className="relative pt-3 text-center text-xs text-ash">
        {target ? (
          <>
            Next key{" "}
            <span className="font-mono font-black text-matrix">
              {shift ? `SHIFT + ${nextKey}` : nextKey === " " ? "SPACE" : nextKey?.toUpperCase()}
            </span>
            {FINGER_MAP[target] && <> · {FINGER_MAP[target]} finger</>}
          </>
        ) : (
          "Backlit keyboard ready"
        )}
      </p>
    </div>
  );
}
