// Export transaksi ke CSV yang rapi & kompatibel dengan Excel / Google Sheets.

import type { Transaction } from "@/lib/types";
import { formatDate } from "@/lib/format";

const HEADERS = ["Tanggal", "Jenis", "Kategori", "Nominal", "Keterangan"];

// Bungkus dengan tanda kutip bila mengandung koma/kutip/baris baru.
const escapeCell = (value: string | number): string => {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

export const transactionsToCsv = (rows: Transaction[]): string => {
  const lines = [HEADERS.join(",")];

  for (const t of rows) {
    const jenis = t.type === "pemasukan" ? "Pemasukan" : "Pengeluaran";
    // Nominal ditulis sebagai angka mentah agar bisa dijumlah di spreadsheet.
    const cells = [
      formatDate(t.date),
      jenis,
      t.category,
      t.amount,
      t.note || "-",
    ];
    lines.push(cells.map(escapeCell).join(","));
  }

  return lines.join("\r\n");
};

export const downloadCsv = (filename: string, rows: Transaction[]): void => {
  const csv = transactionsToCsv(rows);
  // BOM "﻿" agar karakter & rupiah terbaca benar di Excel.
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
