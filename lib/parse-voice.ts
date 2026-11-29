// Ubah kalimat yang diucapkan menjadi data transaksi.
// Contoh: "beli bensin tiga puluh ribu" -> pengeluaran Rp 30.000, "Beli bensin".
// Mendukung angka kata (dua ratus lima puluh ribu), angka digit dari mesin
// pengenal suara (30.000, 30 ribu, 1,5 juta, 20rb) dan sedikit bahasa gaul
// (ceban, goceng). Tanpa import alias agar bisa diuji langsung dengan Node.

import { INCOME_HINT, guessCategory } from "./category-guess.ts";

export type VoiceResult = {
  type: "pemasukan" | "pengeluaran";
  amount?: number;
  note: string;
  category?: string;
};

const UNITS: Record<string, number> = {
  nol: 0,
  satu: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
  sepuluh: 10,
  sebelas: 11,
  setengah: 0.5,
};

// Kata yang langsung bernilai tetap.
const DIRECT: Record<string, number> = {
  seratus: 100,
  seribu: 1_000,
  sejuta: 1_000_000,
  cepek: 100,
  gopek: 500,
  seceng: 1_000,
  goceng: 5_000,
  ceban: 10_000,
};

const MULTIPLIERS: Record<string, number> = {
  ribu: 1_000,
  rb: 1_000,
  k: 1_000,
  juta: 1_000_000,
  jt: 1_000_000,
  miliar: 1_000_000_000,
};

const FILLER = new Set(["rp", "rupiah", "sebesar", "seharga", "harga", "senilai", "total", "sejumlah"]);

function digitValue(token: string): number | null {
  if (/^\d{1,3}(\.\d{3})+$/.test(token)) return Number(token.replace(/\./g, "")); // 30.000
  if (/^\d{1,3}(,\d{3})+$/.test(token)) return Number(token.replace(/,/g, "")); // 30,000
  if (/^\d+([.,]\d+)?$/.test(token)) return Number(token.replace(",", ".")); // 30 / 1,5
  return null;
}

const isNumberToken = (t: string) =>
  digitValue(t) !== null ||
  t in UNITS ||
  t in DIRECT ||
  t in MULTIPLIERS ||
  t === "puluh" ||
  t === "belas" ||
  t === "ratus";

// Hitung nilai satu rangkaian token angka berurutan.
function evaluate(tokens: string[]): number {
  let total = 0;
  let small = 0; // nilai di bawah ribuan dalam grup saat ini
  let last = 0; // satuan terakhir yang belum dikalikan

  for (const t of tokens) {
    const d = digitValue(t);
    if (d !== null) {
      last = d;
    } else if (t in UNITS) {
      last = UNITS[t];
    } else if (t in DIRECT) {
      const v = DIRECT[t];
      if (v >= 1_000) total += v;
      else small += v;
    } else if (t === "puluh") {
      small += (last || 1) * 10;
      last = 0;
    } else if (t === "belas") {
      small += (last || 1) + 10;
      last = 0;
    } else if (t === "ratus") {
      small += (last || 1) * 100;
      last = 0;
    } else if (t in MULTIPLIERS) {
      total += (small + last || 1) * MULTIPLIERS[t];
      small = 0;
      last = 0;
    }
  }
  return Math.round(total + small + last);
}

export function parseVoice(transcript: string, customNames: string[] = []): VoiceResult {
  // "rp30.000" -> "rp 30.000", "20rb" -> "20 rb"
  const tokens = transcript
    .toLowerCase()
    .replace(/rp\.?\s*/g, "rp ")
    .replace(/(\d)\s*(rb|k|jt)\b/g, "$1 $2")
    .replace(/[^\p{L}\p{N}.,\s]/gu, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.,]+|[.,]+$/g, ""))
    .filter(Boolean);

  // Kumpulkan rangkaian token angka, pilih yang nilainya terbesar sebagai nominal.
  const runs: { start: number; end: number; value: number }[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (!isNumberToken(tokens[i]) || tokens[i] === "k") continue;
    let j = i;
    while (j + 1 < tokens.length && isNumberToken(tokens[j + 1])) j++;
    runs.push({ start: i, end: j, value: evaluate(tokens.slice(i, j + 1)) });
    i = j;
  }
  const best = runs.reduce<(typeof runs)[number] | undefined>(
    (acc, r) => (!acc || r.value > acc.value ? r : acc),
    undefined,
  );

  const noteTokens = tokens.filter(
    (t, idx) => !(best && idx >= best.start && idx <= best.end) && !FILLER.has(t),
  );
  const noteText = noteTokens.join(" ").trim();
  const note = noteText ? noteText[0].toUpperCase() + noteText.slice(1) : "";

  const type = INCOME_HINT.test(transcript) ? "pemasukan" : "pengeluaran";

  return {
    type,
    amount: best && best.value > 0 ? best.value : undefined,
    note,
    category: guessCategory(transcript, type, customNames),
  };
}
