"use client";

// Kerangka layout: sidebar di desktop; header ringkas + navigasi bawah
// (dengan tombol tambah di tengah) + lembar akun di HP.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/ui";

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

const UserIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <circle cx="12" cy="8.5" r="4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M4.5 20c1.4-3.5 4.2-5.2 7.5-5.2s6.1 1.7 7.5 5.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const LogoutIcon = ({ className = "h-5 w-5" }: IconProps) => (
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
];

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
        <span className={`block text-[15px] font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
          DompetKu
        </span>
        <span className={`block text-[11px] font-medium ${light ? "text-indigo-100" : "text-slate-400"}`}>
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
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white px-4 py-6 lg:flex xl:w-72">
      <div className="px-2">
        <BrandMark />
      </div>

      <p className="mt-9 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu</p>
      <nav className="mt-2 flex flex-col gap-1" aria-label="Navigasi utama">
        {NAV.map(({ href, label, Icon }) => {
          const isActive = active === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-500"}`}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3">
        <div className="flex items-center gap-3">
          <Avatar email={user?.email} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-slate-400">Masuk sebagai</p>
            <p className="truncate text-sm font-semibold text-slate-700">{user?.email ?? "-"}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            aria-label="Keluar"
            title="Keluar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogoutIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-md lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <BrandMark />
        <p className="text-xs font-medium text-slate-400" suppressHydrationWarning>
          {new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}
        </p>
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
        isActive ? "text-indigo-600" : "text-slate-400 active:text-slate-600"
      }`}
    >
      <Icon className="h-[22px] w-[22px]" />
      {short}
    </Link>
  );
}

function BottomNav({ onAccount }: { onAccount: () => void }) {
  const active = useActivePath();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 pb-safe backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-end px-2">
        <NavTab href="/" active={active} />
        <NavTab href="/kategori" active={active} />
        <div className="flex flex-1 justify-center">
          <Link
            href="/transaksi"
            aria-label="Tambah transaksi"
            aria-current={active === "/transaksi" ? "page" : undefined}
            className="-mt-5 mb-1.5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-600/40 ring-4 ring-white transition active:scale-95"
          >
            <PlusIcon className="h-6 w-6" />
          </Link>
        </div>
        <NavTab href="/rekap" active={active} />
        <button
          type="button"
          onClick={onAccount}
          className="flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold text-slate-400 transition active:text-slate-600"
        >
          <UserIcon className="h-[22px] w-[22px]" />
          Akun
        </button>
      </div>
    </nav>
  );
}

function AccountSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Akun">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white pb-safe shadow-2xl">
        <div className="px-5 pb-5 pt-3">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200" />
          <div className="mt-5 flex items-center gap-3">
            <Avatar email={user?.email} size="lg" />
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Masuk sebagai</p>
              <p className="truncate font-semibold text-slate-800">{user?.email ?? "-"}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              signOut();
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-600 transition active:bg-rose-100"
          >
            <LogoutIcon className="h-[18px] w-[18px]" />
            Keluar
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 active:bg-slate-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const closeAccount = useCallback(() => setAccountOpen(false), []);

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <MobileHeader />
        <main className="pb-nav px-4 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-9">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
      <BottomNav onAccount={() => setAccountOpen(true)} />
      <AccountSheet open={accountOpen} onClose={closeAccount} />
    </div>
  );
}
