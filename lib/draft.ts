"use client";

// Draf transaksi sementara: diisi oleh scan nota / input suara, lalu dibaca
// form tambah transaksi. Disimpan di memori (ikut berpindah halaman tanpa
// reload) — tidak pernah dikirim ke server sampai user menekan Simpan.

import { useSyncExternalStore } from "react";
import type { TransactionType } from "@/lib/types";

export type TransactionDraft = {
  id: number; // berubah tiap draf baru, dipakai sebagai key form
  source: "scan" | "voice";
  type: TransactionType;
  amount?: number;
  date?: string;
  note?: string;
  category?: string;
  /** Nominal lain yang terbaca (scan nota), bisa dipilih bila tebakan salah. */
  candidates?: number[];
  /** Teks asli hasil ucapan (input suara). */
  transcript?: string;
};

let current: TransactionDraft | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function setDraft(draft: Omit<TransactionDraft, "id">) {
  current = { ...draft, id: Date.now() };
  emit();
}

export function clearDraft() {
  if (!current) return;
  current = null;
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useDraft(): TransactionDraft | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
