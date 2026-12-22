/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Professional color model (see README "Color model").
        // Green is accent/active/primary only — never long body text.
        background: "#05080a",
        surface: "#0b1116",
        raised: "#11161c",
        line: "#1c262e",
        ink: {
          primary: "#f9fafb",
          secondary: "#d1d5db",
          muted: "#9ca3af",
        },
        accent: {
          DEFAULT: "#00ff41",
          bright: "#5cff8a",
          soft: "#7dffb0",
          dim: "#00cc33",
        },
        success: "#00ff41",
        warning: "#fbbf24",
        danger: "#f87171",
        matrix: {
          DEFAULT: "#00ff41",
          bright: "#5cff8a",
          soft: "#7dffb0",
          dim: "#00cc33",
          dark: "#003b00",
          faint: "#0a2e12",
        },
        panel: "#0b1116",
        panel2: "#11161c",
        edge: "#1c262e",
        ash: "#9ca3af",
      },
      fontFamily: {
        sans: [
          "Inter", "system-ui", "-apple-system", "'Segoe UI'", "Roboto",
          "'Helvetica Neue'", "Arial", "sans-serif",
        ],
        mono: [
          "'JetBrains Mono'", "'Fira Code'", "ui-monospace", "SFMono-Regular",
          "Menlo", "Consolas", "monospace",
        ],
      },
      boxShadow: {
        glow: "0 0 18px rgba(0,255,65,0.45), 0 0 4px rgba(0,255,65,0.8)",
        "glow-sm": "0 0 8px rgba(0,255,65,0.35)",
        "glow-lg": "0 0 42px rgba(0,255,65,0.35), 0 0 12px rgba(0,255,65,0.45)",
        "glow-red": "0 0 14px rgba(255,49,49,0.55)",
        panel:
          "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -18px rgba(0,0,0,0.85), 0 0 0 1px rgba(0,255,65,0.06)",
        lift: "inset 0 1px 0 rgba(255,255,255,0.07), 0 24px 48px -16px rgba(0,0,0,0.9), 0 0 32px -6px rgba(0,255,65,0.28)",
        key: "0 4px 0 #04140a, 0 7px 14px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -8px 14px rgba(0,255,65,0.10), 0 0 10px rgba(0,255,65,0.16)",
        "key-next":
          "0 4px 0 #052e12, 0 8px 18px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.35), 0 0 22px rgba(0,255,65,0.75), 0 0 6px rgba(0,255,65,0.95)",
        "key-down":
          "0 1px 0 #04140a, 0 2px 6px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1), 0 0 18px rgba(0,255,65,0.65)",
      },
      keyframes: {
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.2" } },
        ringpulse: {
          "0%": { boxShadow: "0 0 0 0 rgba(0,255,65,0.55), 0 0 22px rgba(0,255,65,0.7)" },
          "70%": { boxShadow: "0 0 0 7px rgba(0,255,65,0), 0 0 22px rgba(0,255,65,0.7)" },
          "100%": { boxShadow: "0 0 0 0 rgba(0,255,65,0), 0 0 22px rgba(0,255,65,0.7)" },
        },
        caretglow: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        blink: "blink 1s step-end infinite",
        ringpulse: "ringpulse 1.4s ease-out infinite",
        caretglow: "caretglow 1.1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
