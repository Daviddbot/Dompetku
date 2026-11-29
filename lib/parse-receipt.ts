// Ambil total, tanggal, dan nama toko dari teks hasil OCR nota/struk.
// Teks OCR sering berantakan, jadi hasilnya hanya tebakan awal yang tetap
// diperiksa user di form. Tanpa import alias agar bisa diuji dengan Node.

export type ReceiptResult = {
  total?: number;
  /** Nominal lain yang terbaca (urut terbesar), untuk dipilih bila total salah. */
  candidates: number[];
  date?: string; // YYYY-MM-DD
  merchant?: string;
};

const AMOUNT_RE = /(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d{4,9}(?:[.,]\d{2})?)/g;

// Baris yang angkanya BUKAN total belanja.
const EXCLUDE =
  /tunai|cash|kembali|change|diskon|disc|hemat|potongan|ppn|pajak|\btax\b|service|poin|point|\bqty\b|npwp|telp|tlp|\bhp\b|no\.? ?(struk|nota|trx|ref)|kartu|card|member/i;

const KEYWORDS: { re: RegExp; score: number }[] = [
  { re: /grand\s*total|total\s*(bayar|belanja|pembayaran|tagihan|harga)|jumlah\s*(bayar|tagihan)|tagihan/i, score: 5 },
  { re: /\btotal\b|\bjumlah\b|\bnett?o?\b|amount\s*due|\bttl\b/i, score: 4 },
  { re: /sub\s*-?\s*total/i, score: 2 },
];

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7,
  agu: 8, ags: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12,
};

// OCR sering membaca 0 sebagai O di dalam angka: "125.0O0" -> "125.000".
function fixDigits(line: string): string {
  return line.replace(/[\dOo][\dOo.,]{3,}/g, (m) => (/\d.*\d/.test(m) ? m.replace(/[Oo]/g, "0") : m));
}

export function toAmount(raw: string): number {
  let t = raw.replace(/\s/g, "");
  // Buang 2 digit desimal di akhir ("125.000,00" / "12500,00").
  const dec = t.match(/[.,]\d{1,2}$/);
  if (dec && (/[.,]/.test(t.slice(0, -dec[0].length)) || t.length - dec[0].length >= 4)) {
    t = t.slice(0, -dec[0].length);
  }
  return Number(t.replace(/[.,]/g, ""));
}

function amountsIn(line: string): number[] {
  return [...line.matchAll(AMOUNT_RE)]
    .map((m) => toAmount(m[1]))
    .filter((n) => n >= 100 && n < 100_000_000);
}

const pad = (n: number) => String(n).padStart(2, "0");

function validDate(y: number, m: number, d: number, today: Date): string | undefined {
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31) return undefined;
  const date = new Date(y, m - 1, d);
  if (date.getMonth() !== m - 1) return undefined; // mis. 31 Februari
  const diffDays = (date.getTime() - today.getTime()) / 86_400_000;
  if (diffDays > 1 || diffDays < -730) return undefined; // tidak di masa depan / > 2 tahun lalu
  return `${y}-${pad(m)}-${pad(d)}`;
}

function findDate(text: string, today: Date): string | undefined {
  for (const m of text.matchAll(/(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})/g)) {
    const v = validDate(+m[1], +m[2], +m[3], today);
    if (v) return v;
  }
  for (const m of text.matchAll(/(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})/g)) {
    const v = validDate(+m[3], +m[2], +m[1], today); // format Indonesia: tgl/bln/thn
    if (v) return v;
  }
  for (const m of text.matchAll(/(\d{1,2})[\s\-.]*([a-z]{3})[a-z]*[\s\-.,]*(\d{2,4})/gi)) {
    const month = MONTHS[m[2].toLowerCase()];
    if (!month) continue;
    const v = validDate(+m[3], month, +m[1], today);
    if (v) return v;
  }
  return undefined;
}

function findMerchant(lines: string[]): string | undefined {
  const skip = /struk|receipt|kasir|cashier|tanggal|tgl|\bjl\b|jalan|telp|tlp|npwp|www|http|\.com|selamat|welcome|\d{4,}/i;
  for (const line of lines.slice(0, 5)) {
    const letters = (line.match(/\p{L}/gu) ?? []).length;
    if (letters < 3 || letters / line.length < 0.5 || skip.test(line)) continue;
    const clean = line.replace(/[^\p{L}\p{N}&'.\- ]/gu, "").replace(/\s+/g, " ").trim();
    if (clean.length < 3) continue;
    return clean
      .toLowerCase()
      .replace(/\b\p{L}/gu, (c) => c.toUpperCase())
      .slice(0, 40);
  }
  return undefined;
}

export function parseReceipt(text: string, today: Date = new Date()): ReceiptResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => fixDigits(l.trim()))
    .filter(Boolean);

  let best: { amount: number; score: number; index: number } | undefined;
  const all: number[] = [];

  lines.forEach((line, i) => {
    if (EXCLUDE.test(line) && !KEYWORDS[0].re.test(line)) return;
    const amounts = amountsIn(line);
    all.push(...amounts);

    const kw = KEYWORDS.find((k) => k.re.test(line));
    if (!kw) return;
    // Nominal kadang terbaca di baris berikutnya.
    const pool = amounts.length ? amounts : amountsIn(lines[i + 1] ?? "");
    const amount = pool[pool.length - 1];
    if (!amount) return;
    if (!best || kw.score > best.score || (kw.score === best.score && i > best.index)) {
      best = { amount, score: kw.score, index: i };
    }
  });

  const total = best?.amount ?? (all.length ? Math.max(...all) : undefined);
  const candidates = [...new Set(all)]
    .filter((n) => n !== total)
    .sort((a, b) => b - a)
    .slice(0, 5);

  return { total, candidates, date: findDate(text, today), merchant: findMerchant(lines) };
}
