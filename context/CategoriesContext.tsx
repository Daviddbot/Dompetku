"use client";

// Daftar kategori = kategori bawaan + kategori buatan user (tabel categories).
// Juga menyediakan ikon & warna untuk nama kategori apa pun.

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type TransactionType,
} from "@/lib/types";
import { useUserTable, type BaseRow, type TableConfig } from "@/lib/useUserTable";

export type CustomCategory = {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
};

type CategoryRow = BaseRow & { name: string; type: TransactionType; icon: string; color: string };

const CONFIG: TableConfig<CategoryRow, CustomCategory> = {
  table: "categories",
  fromRow: (r) => ({ id: r.id, name: r.name, type: r.type, icon: r.icon, color: r.color }),
  order: { column: "created_at", ascending: true },
  demo: () => [
    {
      id: "demo-cat-1",
      user_id: "demo-user",
      created_at: "2026-01-01T00:00:00Z",
      name: "Kopi",
      type: "pengeluaran",
      icon: "☕",
      color: "#a16207",
    },
  ],
};

// Warna bergiliran untuk kategori baru.
const PALETTE = ["#0ea5e9", "#f43f5e", "#84cc16", "#d946ef", "#f59e0b", "#14b8a6", "#8b5cf6", "#ef4444", "#22c55e", "#a16207"];

export const CATEGORY_EMOJIS = [
  "☕", "🍔", "🛒", "⛽", "🚗", "🏥", "💊", "👕", "🎮", "🎬", "✈️", "🐱",
  "👶", "🎁", "💡", "📱", "💇", "🏋️", "📚", "🧾", "💰", "🏦", "🪙", "🙏",
];

type CategoriesValue = {
  custom: CustomCategory[];
  customNames: string[];
  categoriesFor: (type: TransactionType) => string[];
  allCategories: string[];
  meta: (name: string) => { icon: string; color: string };
  addCategory: (name: string, type: TransactionType, icon: string) => Promise<{ error?: string }>;
  removeCategory: (id: string) => Promise<{ error?: string }>;
  loaded: boolean;
  error: string;
  missingTable: boolean;
};

// Nilai cadangan bila dipakai di luar provider (mis. halaman login).
function defaultsFor(type: TransactionType): string[] {
  return [...(type === "pemasukan" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)];
}

const FALLBACK: CategoriesValue = {
  custom: [],
  customNames: [],
  categoriesFor: defaultsFor,
  allCategories: [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])],
  meta: (name) => ({ icon: CATEGORY_ICONS[name] ?? "📦", color: CATEGORY_COLORS[name] ?? "#94a3b8" }),
  addCategory: async () => ({ error: "Belum siap." }),
  removeCategory: async () => ({ error: "Belum siap." }),
  loaded: false,
  error: "",
  missingTable: false,
};

const CategoriesContext = createContext<CategoriesValue>(FALLBACK);

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const { items: custom, loaded, error, missingTable, insert, remove } = useUserTable(CONFIG);

  const categoriesFor = useCallback(
    (type: TransactionType) => {
      const base = defaultsFor(type).filter((c) => c !== "Lainnya");
      const mine = custom.filter((c) => c.type === type).map((c) => c.name);
      // "Lainnya" selalu paling akhir.
      return [...base, ...mine, "Lainnya"];
    },
    [custom],
  );

  const value = useMemo<CategoriesValue>(() => {
    const byName = new Map(custom.map((c) => [c.name, c]));
    return {
      custom,
      customNames: custom.map((c) => c.name),
      categoriesFor,
      allCategories: [...new Set([...categoriesFor("pengeluaran"), ...categoriesFor("pemasukan")])],
      meta: (name) => {
        const mine = byName.get(name);
        if (mine) return { icon: mine.icon, color: mine.color };
        return FALLBACK.meta(name);
      },
      addCategory: async (rawName, type, icon) => {
        const name = rawName.trim().replace(/\s+/g, " ");
        if (!name) return { error: "Nama kategori wajib diisi." };
        if (name.length > 30) return { error: "Nama kategori maksimal 30 karakter." };
        const exists = categoriesFor(type).some((c) => c.toLowerCase() === name.toLowerCase());
        if (exists) return { error: `Kategori "${name}" sudah ada.` };
        const color = PALETTE[custom.length % PALETTE.length];
        return insert({ name, type, icon, color });
      },
      removeCategory: remove,
      loaded,
      error,
      missingTable,
    };
  }, [custom, categoriesFor, insert, remove, loaded, error, missingTable]);

  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
}

export function useCategories(): CategoriesValue {
  return useContext(CategoriesContext);
}
