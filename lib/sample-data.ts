// Data contoh saat pertama kali aplikasi dibuka (sebelum user input sendiri).

import type { Transaction } from "@/lib/types";

const isoDaysAgo = (n: number): string => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
};

type Seed = Omit<Transaction, "id" | "createdAt">;

const SEEDS: Seed[] = [
  { date: isoDaysAgo(24), type: "pemasukan", amount: 7500000, category: "Gaji", note: "Gaji bulanan" },
  { date: isoDaysAgo(22), type: "pengeluaran", amount: 850000, category: "Kebutuhan", note: "Bayar listrik & air" },
  { date: isoDaysAgo(20), type: "pengeluaran", amount: 320000, category: "Belanja", note: "Belanja bulanan" },
  { date: isoDaysAgo(18), type: "pengeluaran", amount: 45000, category: "Transportasi", note: "Isi bensin" },
  { date: isoDaysAgo(15), type: "pemasukan", amount: 1200000, category: "Usaha", note: "Penjualan online" },
  { date: isoDaysAgo(12), type: "pengeluaran", amount: 65000, category: "Makan", note: "Makan siang" },
  { date: isoDaysAgo(10), type: "pengeluaran", amount: 500000, category: "Pendidikan", note: "Kursus online" },
  { date: isoDaysAgo(8), type: "pengeluaran", amount: 180000, category: "Belanja", note: "Perlengkapan rumah" },
  { date: isoDaysAgo(6), type: "pengeluaran", amount: 35000, category: "Transportasi", note: "Ojek online" },
  { date: isoDaysAgo(4), type: "pengeluaran", amount: 90000, category: "Makan", note: "Makan keluarga" },
  { date: isoDaysAgo(2), type: "pemasukan", amount: 300000, category: "Bonus", note: "Bonus kecil" },
  { date: isoDaysAgo(1), type: "pengeluaran", amount: 120000, category: "Kebutuhan", note: "Pulsa & internet" },
];

export const sampleTransactions = (): Transaction[] => {
  const base = 1_700_000_000_000; // konstanta agar id stabil (tanpa Date.now di modul)
  return SEEDS.map((seed, i) => ({
    ...seed,
    id: `seed-${i}`,
    createdAt: base + i,
  }));
};
