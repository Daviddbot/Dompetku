"use client";

// Tombol pengatur tema: versi lengkap (Terang / Gelap / Otomatis) dan
// versi ikon ringkas untuk header.

import { useTheme, type ThemeChoice } from "@/lib/theme";

const SunIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const MoonIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

const AutoIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="3" y="4.5" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.5 20h7M12 16.5V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const OPTIONS: { value: ThemeChoice; label: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "Terang", Icon: SunIcon },
  { value: "dark", label: "Gelap", Icon: MoonIcon },
  { value: "system", label: "Otomatis", Icon: AutoIcon },
];

export function ThemeSwitcher() {
  const { choice, setTheme } = useTheme();
  return (
    <div role="radiogroup" aria-label="Tema tampilan" className="grid grid-cols-3 gap-1 rounded-xl bg-subtle-2 p-1">
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = choice === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(value)}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
              active ? "bg-raised text-ink shadow-sm" : "text-muted hover:text-ink-2"
            }`}
          >
            <Icon />
            {label}
          </button>
        );
      })}
    </div>
  );
}

// Satu ketukan: pindah terang <-> gelap.
export function ThemeIconButton({ onGradient = false }: { onGradient?: boolean }) {
  const { resolved, setTheme } = useTheme();
  const dark = resolved === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      title={dark ? "Mode terang" : "Mode gelap"}
      className={`grid h-9 w-9 place-items-center rounded-xl transition ${
        onGradient
          ? "bg-white/15 text-white ring-1 ring-white/25 hover:bg-white/25"
          : "text-muted ring-1 ring-line hover:bg-subtle hover:text-ink"
      }`}
    >
      {dark ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
    </button>
  );
}
