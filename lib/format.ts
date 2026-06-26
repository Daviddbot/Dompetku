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

// Tanggal hari ini dalam format YYYY-MM-DD (lokal, bukan UTC).
export const todayISO = (): string => {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
};

// Input nominal: ambil hanya digit lalu beri pemisah ribuan ("1.500.000").
export const onlyDigits = (value: string): string => value.replace(/\D/g, "");

export const formatThousands = (value: string): string => {
  const digits = onlyDigits(value);
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};
