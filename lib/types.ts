// Tipe data & konstanta kategori untuk aplikasi keuangan pribadi.

export type TransactionType = "pemasukan" | "pengeluaran";

export type Transaction = {
  id: string;
  date: string; // format "YYYY-MM-DD"
  type: TransactionType;
  amount: number; // selalu disimpan sebagai angka positif
  category: string;
  note: string;
  createdAt: number; // epoch ms, untuk urutan input
};

// Kategori pengeluaran sesuai kebutuhan + "Lainnya" sebagai cadangan.
export const EXPENSE_CATEGORIES = [
  "Belanja",
  "Makan",
  "Kebutuhan",
  "Transportasi",
  "Transfer",
  "Pendidikan",
  "Langganan",
  "Lainnya",
] as const;

// Kategori pemasukan agar form terasa lengkap.
export const INCOME_CATEGORIES = [
  "Gaji",
  "Usaha",
  "Bonus",
  "Investasi",
  "Lainnya",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  // pengeluaran
  Belanja: "#6366f1",
  Makan: "#f97316",
  Kebutuhan: "#14b8a6",
  Transportasi: "#3b82f6",
  Transfer: "#ec4899",
  Pendidikan: "#a855f7",
  Langganan: "#06b6d4",
  Lainnya: "#94a3b8",
  // pemasukan
  Gaji: "#10b981",
  Usaha: "#0ea5e9",
  Bonus: "#f59e0b",
  Investasi: "#22c55e",
};

export const categoryColor = (name: string): string =>
  CATEGORY_COLORS[name] ?? "#94a3b8";

// Ikon (emoji) per kategori agar daftar transaksi mudah dikenali sekilas.
export const CATEGORY_ICONS: Record<string, string> = {
  // pengeluaran
  Belanja: "🛍️",
  Makan: "🍜",
  Kebutuhan: "🏠",
  Transportasi: "🛵",
  Transfer: "💸",
  Pendidikan: "🎓",
  Langganan: "📺",
  Lainnya: "📦",
  // pemasukan
  Gaji: "💼",
  Usaha: "🏪",
  Bonus: "🎁",
  Investasi: "📈",
};

export const categoryIcon = (name: string): string => CATEGORY_ICONS[name] ?? "📦";

export const categoriesFor = (type: TransactionType): readonly string[] =>
  type === "pemasukan" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
