// Helper format angka & tanggal dengan lokal Indonesia.

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const formatRupiah = (value: number): string =>
  rupiahFormatter.format(value);

export const formatDate = (iso: string): string => {
  // Tambah jam agar tidak bergeser akibat timezone.
  const date = new Date(`${iso}T00:00:00`);
  return dateFormatter.format(date);
};

// "2026-06" -> "Juni 2026"
export const formatMonthLabel = (ym: string): string => {
  const [year, month] = ym.split("-");
  const idx = Number(month) - 1;
  return `${MONTHS_ID[idx] ?? month} ${year}`;
};

// "2026-06-25" -> "2026-06"
export const monthKey = (iso: string): string => iso.slice(0, 7);

// Date -> "YYYY-MM-DD" menurut jam lokal (bukan UTC).
const toLocalISO = (d: Date): string => {
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
};

// Tanggal hari ini dalam format YYYY-MM-DD (lokal, bukan UTC).
export const todayISO = (): string => toLocalISO(new Date());

const dayFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// Judul grup tanggal di daftar transaksi: "Hari ini", "Kemarin", atau
// "Senin, 24 November 2026".
export const formatDayLabel = (iso: string): string => {
  const today = new Date(`${todayISO()}T00:00:00`);
  if (iso === toLocalISO(today)) return "Hari ini";
  today.setDate(today.getDate() - 1);
  if (iso === toLocalISO(today)) return "Kemarin";
  return dayFormatter.format(new Date(`${iso}T00:00:00`));
};

const compactFormatter = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// Versi ringkas untuk ruang sempit: 7500000 -> "Rp 7,5 jt".
export const formatRupiahCompact = (value: number): string =>
  `${value < 0 ? "−" : ""}Rp ${compactFormatter.format(Math.abs(value))}`;

// Input nominal: ambil hanya digit lalu beri pemisah ribuan ("1.500.000").
export const onlyDigits = (value: string): string => value.replace(/\D/g, "");

export const formatThousands = (value: string): string => {
  const digits = onlyDigits(value);
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};
