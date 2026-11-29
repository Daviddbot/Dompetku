"use client";

// Bulan berjalan ("YYYY-MM") yang ikut berganti sendiri saat bulan baru tiba,
// termasuk bila aplikasi dibiarkan terbuka (dicek tiap menit & saat tab
// kembali aktif).

import { useSyncExternalStore } from "react";
import { monthKey, todayISO } from "@/lib/format";

function subscribe(callback: () => void) {
  const id = window.setInterval(callback, 60_000);
  document.addEventListener("visibilitychange", callback);
  window.addEventListener("focus", callback);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", callback);
    window.removeEventListener("focus", callback);
  };
}

const getSnapshot = () => monthKey(todayISO());

export function useCurrentMonth(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

// "2026-11" -> daftar n bulan terakhir berurutan dari yang terlama.
export function lastMonths(current: string, n: number): string[] {
  const [y, m] = current.split("-").map(Number);
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}
