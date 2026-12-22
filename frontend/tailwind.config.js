/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Light balanced theme. Legacy aliases (matrix/accent/ash/edge/
        // panel/raised/ink) keep working, mapped onto the light palette:
        // indigo primary, navy text, slate secondary, white cards.
        background: "#F6F8FC",
        surface: "#FFFFFF",
        raised: "#EEF2FF",
        line: "#E2E8F0",
        ink: {
          primary: "#0F1E3D",
          secondary: "#475569",
          muted: "#64748B",
        },
        accent: {
          DEFAULT: "#4F46E5",
          bright: "#6366F1",
          soft: "#A5B4FC",
          dim: "#4338CA",
        },
        success: "#0D9488",
        warning: "#D97706",
        danger: "#DC2626",
        matrix: {
          DEFAULT: "#4F46E5",
          bright: "#6366F1",
          soft: "#A5B4FC",
          dim: "#4338CA",
          dark: "#312E81",
          faint: "#EEF2FF",
        },
        panel: "#FFFFFF",
        panel2: "#F1F5F9",
        edge: "#E2E8F0",
        ash: "#64748B",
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
        glow: "0 10px 24px -10px rgba(79,70,229,0.45)",
        "glow-sm": "0 4px 12px -4px rgba(79,70,229,0.40)",
        "glow-lg": "0 18px 36px -14px rgba(79,70,229,0.45)",
        "glow-red": "0 8px 20px -8px rgba(220,38,38,0.40)",
        panel:
          "0 1px 2px rgba(15,30,61,0.04), 0 12px 32px -16px rgba(15,30,61,0.14)",
        lift: "0 2px 4px rgba(15,30,61,0.05), 0 20px 40px -18px rgba(15,30,61,0.20)",
        key: "0 1px 2px rgba(15,30,61,0.08)",
        "key-next": "0 0 0 2px rgba(79,70,229,0.35), 0 6px 16px -6px rgba(79,70,229,0.45)",
        "key-down": "0 1px 2px rgba(15,30,61,0.12)",
      },
      keyframes: {
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.2" } },
        ringpulse: {
          "0%": { boxShadow: "0 0 0 0 rgba(79,70,229,0.35)" },
          "70%": { boxShadow: "0 0 0 7px rgba(79,70,229,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(79,70,229,0)" },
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
