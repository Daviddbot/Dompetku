"use client";

// Kerangka layout: sidebar di desktop; header ringkas + navigasi bawah
// (dengan tombol tambah di tengah) di HP. Menu tambahan HP ada di /lainnya.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/ui";
import { ThemeIconButton, ThemeSwitcher } from "@/components/ThemeToggle";

type IconProps = { className?: string };

const HomeIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M3.5 11.5 12 4l8.5 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.5 10v9.5h4.5v-5h4v5h4.5V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const GridIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

const ReportIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M6 3.5h8.5L19 8v12.5H6z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M9 12.5h7M9 16.5h7M9 8.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const TargetIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </svg>
);

const HandshakeIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M8 13.5 10.5 16a1.6 1.6 0 0 0 2.3 0l4.7-4.7M3 11l3-3 4 1 2-2h3l6 4-3 3M3 11l5 5M21 11l-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MoreIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <circle cx="5.5" cy="12" r="1.6" fill="currentColor" />
    <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    <circle cx="18.5" cy="12" r="1.6" fill="currentColor" />
  </svg>
);

export const LogoutIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M15 12H4m0 0 3.5-3.5M4 12l3.5 3.5M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

type NavItem = { href: string; label: string; short: string; Icon: (p: IconProps) => ReactNode };

const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", short: "Beranda", Icon: HomeIcon },
  { href: "/transaksi", label: "Tambah Transaksi", short: "Tambah", Icon: PlusIcon },
  { href: "/kategori", label: "Kategori", short: "Kategori", Icon: GridIcon },
  { href: "/rekap", label: "Rekap & Export", short: "Rekap", Icon: ReportIcon },
  { href: "/tabungan", label: "Target Tabungan", short: "Tabungan", Icon: TargetIcon },
  { href: "/utang", label: "Utang & Piutang", short: "Utang", Icon: HandshakeIcon },
];

// Halaman yang dibuka lewat tab "Lainnya" di HP.
const MORE_PATHS = ["/lainnya", "/tabungan", "/utang"];

// trailingSlash: true membuat path bisa berakhiran "/" (mis. "/rekap/").
function useActivePath(): string {
  const path = usePathname() ?? "/";
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span
        className={`grid h-9 w-9 place-items-center rounded-xl ${
          light ? "bg-white/15 text-white ring-1 ring-white/25" : "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
          <path d="M3 7h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M16 12h2M3 7l11-3 2 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={`block text-[15px] font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
          DompetKu
        </span>
        <span className={`block text-[11px] font-medium ${light ? "text-indigo-100" : "text-faint"}`}>
          Keuangan Pribadi
        </span>
      </span>
    </Link>
  );
}

function Sidebar() {
  const active = useActivePath();
  const { user, signOut } = useAuth();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line/80 bg-card px-4 py-6 lg:flex xl:w-72">
      <div className="px-2">
        <BrandMark />
      </div>

      <p className="mt-9 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Menu</p>
      <nav className="mt-2 flex flex-col gap-1" aria-label="Navigasi utama">
        {NAV.map(({ href, label, Icon }) => {
          const isActive = active === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300" : "text-ink-3 hover:bg-subtle hover:text-ink"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-faint group-hover:text-muted"}`}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3">
        <div className="px-1">
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">Tampilan</p>
          <ThemeSwitcher />
        </div>
        <div className="rounded-2xl border border-line/80 bg-subtle/60 p-3">
        <div className="flex items-center gap-3">
          <Avatar email={user?.email} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-faint">Masuk sebagai</p>
            <p className="truncate text-sm font-semibold text-ink-2">{user?.email ?? "-"}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            aria-label="Keluar"
            title="Keluar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <LogoutIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
        </div>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-card/85 backdrop-blur-md lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <BrandMark />
        <div className="flex items-center gap-3">
          <p className="text-xs font-medium text-faint" suppressHydrationWarning>
            {new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}
          </p>
          <ThemeIconButton />
        </div>
      </div>
    </header>
  );
}

function NavTab({ href, active }: { href: string; active: string }) {
  const item = NAV.find((n) => n.href === href);
  if (!item) return null;
  const { short, Icon } = item;
  const isActive = active === href;
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold transition ${
        isActive ? "text-indigo-600 dark:text-indigo-400" : "text-faint active:text-ink-3"
      }`}
    >
      <Icon className="h-[22px] w-[22px]" />
      {short}
    </Link>
  );
}

function BottomNav() {
  const active = useActivePath();
  const moreActive = MORE_PATHS.includes(active);

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line/80 bg-card/95 pb-safe backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-end px-2">
        <NavTab href="/" active={active} />
        <NavTab href="/kategori" active={active} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/transaksi"
            aria-label="Tambah transaksi"
            aria-current={active === "/transaksi" ? "page" : undefined}
            className="-mt-5 mb-1.5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-600/40 ring-4 ring-card transition active:scale-95"
          >
            <PlusIcon className="h-6 w-6" />
          </Link>
        </div>
        <NavTab href="/rekap" active={active} />
        <Link
          href="/lainnya"
          aria-current={active === "/lainnya" ? "page" : undefined}
          className={`flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold transition ${
            moreActive ? "text-indigo-600 dark:text-indigo-400" : "text-faint active:text-ink-3"
          }`}
        >
          <MoreIcon className="h-[22px] w-[22px]" />
          Lainnya
        </Link>
      </div>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen lg:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <MobileHeader />
        <main className="pb-nav px-4 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-9">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
