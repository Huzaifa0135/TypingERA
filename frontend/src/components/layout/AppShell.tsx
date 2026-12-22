import { motion } from "framer-motion";
import type { ReactNode } from "react";

export type Tab = "practice" | "battle" | "analytics" | "leaderboard";

const NAV: Array<{ id: Tab; label: string; icon: ReactNode }> = [
  {
    id: "practice",
    label: "Practice",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
      </svg>
    ),
  },
  {
    id: "battle",
    label: "Battle",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4l11 11M20 4L9 15" />
        <path d="M14.5 14.5 20 20M9.5 14.5 4 20" />
        <path d="M17 3l4 4M7 3 3 7" />
      </svg>
    ),
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M5 20v-6M11 20V6M17 20v-9M3 20h19" />
      </svg>
    ),
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
        <path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1" />
      </svg>
    ),
  },
];

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      ) : (
        <>
          <line x1="16" y1="9" x2="22" y2="15" />
          <line x1="22" y1="9" x2="16" y2="15" />
        </>
      )}
    </svg>
  );
}

function KeyboardIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
    </svg>
  );
}

interface ShellProps {
  tab: Tab;
  onTabChange: (tab: Tab) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  showKeyboard: boolean;
  onToggleKeyboard: () => void;
  challengeActive: boolean;
  level: number;
  children: ReactNode;
}

function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-matrix/60 bg-matrix/[0.08] font-mono text-base font-black text-matrix shadow-glow-sm"
    >
      &gt;_
    </span>
  );
}

function Switch({
  on,
  onClick,
  label,
  icon,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  icon: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={label}
      className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-1 text-sm font-medium text-gray-300 transition-colors hover:text-white"
    >
      <span className="text-ash">{icon}</span>
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`relative ml-auto inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 ${
          on ? "bg-gradient-to-b from-[#2ee66b] to-[#12b84a] shadow-glow-sm" : "bg-gray-700/80"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          className={`h-5 w-5 rounded-full bg-white shadow ${on ? "ml-[22px]" : "ml-0.5"}`}
        />
      </span>
    </button>
  );
}

function IconToggle({
  on,
  onClick,
  label,
  children,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-150 ${
        on
          ? "border-matrix/50 bg-matrix/10 text-matrix"
          : "border-edge bg-white/[0.02] text-ash hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Approved PNG design shell: ~260px left sidebar on desktop (logo,
 * nav, LIBRARY, user card, toggles), top bar + bottom tab bar on mobile.
 */
export function AppShell({
  tab,
  onTabChange,
  soundOn,
  onToggleSound,
  showKeyboard,
  onToggleKeyboard,
  challengeActive,
  level,
  children,
}: ShellProps) {
  const library: Array<{ label: string; target: Tab; icon: ReactNode }> = [
    {
      label: "Achievements",
      target: "analytics",
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="9" r="6" />
          <path d="M8.5 14 7 22l5-3 5 3-1.5-8" />
        </svg>
      ),
    },
    {
      label: "Learn",
      target: "practice",
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z" />
          <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
        </svg>
      ),
    },
  ];

  return (
    <div className="app-bg relative min-h-screen font-sans text-gray-200">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[220px] flex-col border-r border-[#1c262e] bg-[#05080a]/95 px-3 py-6 backdrop-blur-md md:flex lg:w-[260px] lg:px-4">
        <div className="flex items-center gap-3 px-1">
          <LogoMark />
          <div className="min-w-0">
            <div className="truncate text-[21px] font-extrabold leading-none tracking-tight text-white">
              Typing <span className="text-matrix">ERA</span>
            </div>
            <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-ash">
              Type faster.
            </div>
          </div>
        </div>

        <nav aria-label="Main" className="mt-9 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-[48px] items-center gap-3.5 rounded-xl px-4 text-[15px] font-medium transition-colors duration-150 ${
                  active ? "text-white" : "text-gray-400 hover:bg-white/[0.03] hover:text-white"
                }`}
              >
                {active && (
                  <>
                    <motion.span
                      layoutId="sidebar-active"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl border border-matrix/25 bg-gradient-to-r from-matrix/[0.16] to-matrix/[0.05]"
                    />
                    <span className="absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-full bg-matrix shadow-glow-sm" />
                  </>
                )}
                <span className={`relative ${active ? "text-matrix" : ""}`}>{item.icon}</span>
                <span className="relative">{item.label}</span>
                {(active || (item.id === "battle" && challengeActive)) && (
                  <span className="relative ml-auto h-2 w-2 rounded-full bg-matrix shadow-glow-sm" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-9 px-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
          Library
        </div>
        <div className="mt-2 flex flex-col gap-1">
          {library.map((item) => (
            <button
              key={item.label}
              onClick={() => onTabChange(item.target)}
              title={`${item.label} — opens ${item.target}`}
              className="flex min-h-[44px] items-center gap-3.5 rounded-xl px-4 text-[15px] font-medium text-gray-400 transition-colors hover:bg-white/[0.03] hover:text-white"
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-auto">
          <div className="flex items-center gap-3 rounded-2xl border border-[#1c262e] bg-[#0b1116] p-3.5">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-matrix/70 bg-matrix/[0.08] font-mono text-sm font-black text-matrix"
            >
              &gt;_
            </span>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold text-white">Huzaifa</div>
              <div className="text-xs text-ash">Level {level}</div>
            </div>
            <span aria-hidden="true" className="ml-auto tracking-widest text-gray-500">
              ···
            </span>
          </div>

          <div className="mt-3 px-1">
            <Switch on={soundOn} onClick={onToggleSound} label="Sound" icon={<SoundIcon on={soundOn} />} />
            <Switch on={showKeyboard} onClick={onToggleKeyboard} label="Keyboard" icon={<KeyboardIcon />} />
          </div>

          <div className="mt-3 flex items-center justify-between px-1 text-xs text-gray-600">
            <span>v0.1.0</span>
            <span className="font-mono text-matrix/50">&gt;_</span>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-40 border-b border-[#1c262e] bg-[#05080a]/95 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <LogoMark />
          <div className="min-w-0">
            <div className="truncate text-lg font-extrabold leading-tight tracking-tight text-white">
              Typing <span className="text-matrix">ERA</span>
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-ash">
              Type faster.
            </div>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <IconToggle on={soundOn} onClick={onToggleSound} label={soundOn ? "Sound on" : "Sound off"}>
              <SoundIcon on={soundOn} />
            </IconToggle>
            <IconToggle
              on={showKeyboard}
              onClick={onToggleKeyboard}
              label={showKeyboard ? "Keyboard shown" : "Keyboard hidden"}
            >
              <KeyboardIcon />
            </IconToggle>
          </div>
        </div>
      </header>

      <div className="relative md:pl-[220px] lg:pl-[260px]">
        <main className="mx-auto w-full max-w-[1600px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 md:pb-10 lg:px-8">
          {children}
          <footer className="pt-6 text-center text-xs text-ash md:text-left">
            <span className="font-mono text-matrix/70">&gt;_</span> TypingERA — progress stored on
            this device. Challenge links work anywhere, no account needed.
          </footer>
        </main>
      </div>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1c262e] bg-[#05080a]/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-4">
          {NAV.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-semibold transition-colors duration-150 min-[400px]:text-[11px] ${
                  active ? "text-matrix" : "text-ash"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-active"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-x-3 bottom-1.5 top-1.5 rounded-xl border border-matrix/40 bg-matrix/[0.12]"
                  />
                )}
                <span className="relative">
                  {item.icon}
                  {item.id === "battle" && challengeActive && (
                    <span className="absolute -right-2 -top-0.5 h-1.5 w-1.5 rounded-full bg-matrix shadow-glow-sm" />
                  )}
                </span>
                <span className="relative max-w-full truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function levelName(level: number): string {
  if (level >= 12) return "Advanced";
  if (level >= 8) return "Expert";
  if (level >= 5) return "Skilled";
  if (level >= 3) return "Improving";
  return "Beginner";
}

/**
 * Page header from the approved PNG: big title + subtitle with green
 * dot on the left; Elo card + Level card on the right.
 */
export function PageHeader({
  title,
  description,
  elo,
  level,
  levelPct,
}: {
  title: string;
  description: string;
  elo: number;
  level: number;
  levelPct: number;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-white sm:text-[34px]">
          {title}
        </h1>
        <p className="mt-1 flex items-center gap-2 text-[15px] text-ash">
          {description}
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-matrix shadow-glow-sm" />
        </p>
      </div>

      <div className="flex shrink-0 items-stretch overflow-hidden rounded-2xl border border-[#1c262e] bg-[#0b1116]">
        <div className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2ee66b" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2l7 10-7 10L5 12z" />
            <path d="M12 7l3.5 5L12 17 8.5 12z" fill="rgba(46,230,107,0.25)" />
          </svg>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ash">Elo</div>
            <div className="font-mono text-[22px] font-black leading-none tabular-nums text-white">
              {elo.toLocaleString()}
            </div>
          </div>
        </div>
        <div className="w-px bg-[#1c262e]" aria-hidden="true" />
        <div className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center font-mono text-sm font-black text-matrix"
            style={{
              clipPath: "polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
              background: "rgba(46,230,107,0.14)",
            }}
          >
            {level}
          </span>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ash">Level</div>
            <div className="text-[15px] font-semibold leading-tight text-white">{levelName(level)}</div>
            <div className="mt-1 h-1 w-16 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#12b84a] to-[#2ee66b] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, levelPct))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
