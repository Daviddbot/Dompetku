"use client";

// Menu "Lainnya" (dibuka dari navigasi bawah di HP): fitur tambahan,
// pengaturan tampilan, dan akun.

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { LogoutIcon } from "@/components/AppShell";
import { ThemeSwitcher } from "@/components/ThemeToggle";
import { Avatar, Card, PageHeader } from "@/components/ui";

const LINKS = [
  { href: "/tabungan", icon: "🎯", title: "Target Tabungan", desc: "Kumpulkan dana untuk tujuanmu" },
  { href: "/utang", icon: "🤝", title: "Utang & Piutang", desc: "Catat pinjam-meminjam & tandai lunas" },
  { href: "/kategori#kelola", icon: "🏷️", title: "Kelola Kategori", desc: "Tambah kategori buatan sendiri" },
  { href: "/rekap", icon: "📊", title: "Rekap & Export", desc: "Saring & ekspor ke Excel / Sheets" },
];

export default function LainnyaPage() {
  const { user, signOut } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Menu" title="Lainnya" />

      <ul className="divide-y divide-line-soft overflow-hidden rounded-2xl border border-line/80 bg-card">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex items-center gap-3 p-4 transition hover:bg-subtle active:bg-subtle">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-subtle-2 text-xl" aria-hidden>
                {l.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{l.title}</span>
                <span className="block truncate text-xs text-muted">{l.desc}</span>
              </span>
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-faint" aria-hidden>
                <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>

      <Card title="Tampilan" subtitle="Pilih mode terang, gelap, atau ikut pengaturan HP.">
        <ThemeSwitcher />
      </Card>

      <Card title="Akun">
        <div className="flex items-center gap-3">
          <Avatar email={user?.email} size="lg" />
          <div className="min-w-0">
            <p className="text-xs text-faint">Masuk sebagai</p>
            <p className="truncate font-semibold text-ink">{user?.email ?? "-"}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => signOut()}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-600 transition active:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:active:bg-rose-500/25"
        >
          <LogoutIcon className="h-[18px] w-[18px]" />
          Keluar
        </button>
      </Card>
    </div>
  );
}
