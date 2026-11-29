// Tebak kategori dari teks bebas (nama toko di nota, atau kalimat yang
// diucapkan). Hanya saran — user tetap bisa mengganti sebelum menyimpan.
// Tanpa import alias agar bisa diuji langsung dengan Node.

type Rule = [RegExp, string];

const EXPENSE_RULES: Rule[] = [
  [/netflix|spotify|youtube premium|disney|vidio|langganan|subscription|icloud|google one|prime video|canva/i, "Langganan"],
  [/sekolah|kuliah|\bspp\b|\bukt\b|kursus|\bles\b|\bbuku\b|gramedia|pendidikan|seminar|alat tulis|\batk\b/i, "Pendidikan"],
  [/bensin|pertalite|pertamax|\bsolar\b|\bspbu\b|pertamina|\bshell\b|parkir|\btol\b|e-?toll|\bojek\b|\bojol\b|gojek|goride|\bgrab\b(?!food)|maxim|taksi|taxi|\bbus\b|kereta|\bkrl\b|\bmrt\b|\blrt\b|transjakarta|angkot|bengkel|servis motor|ganti oli/i, "Transportasi"],
  [/makan|minum|\bkopi\b|coffee|\bcafe\b|kafe|resto|restoran|rumah makan|\brm\b|warung|warteg|bakso|\bmie\b|mi ayam|\bnasi\b|ayam|\bsate\b|pizza|burger|\bkfc\b|\bmcd\b|mcdonald|starbucks|janji jiwa|kenangan|chatime|hokben|solaria|padang|jajan|snack|gofood|grabfood|shopeefood|martabak|seblak|boba|es teh|teh/i, "Makan"],
  [/listrik|\bpln\b|token|\bpdam\b|elpiji|\blpg\b|pulsa|kuota|paket data|internet|wifi|indihome|biznet|apotek|apotik|\bobat\b|kimia farma|k-?24|guardian|dokter|klinik|rumah sakit|kontrakan|\bkos\b|sewa|laundry|cukur|potong rambut/i, "Kebutuhan"],
  [/indomaret|alfamart|alfamidi|superindo|hypermart|transmart|lotte ?mart|carrefour|supermarket|minimarket|\bmart\b|belanja|sabun|sampo|shampo|\bberas\b|minyak goreng|telur|sayur|\btoko\b|shopee|tokopedia|lazada|baju|celana|sepatu/i, "Belanja"],
  [/transfer|kirim uang|\btf\b/i, "Transfer"],
];

const INCOME_RULES: Rule[] = [
  [/gaji|salary|\bupah\b|honor/i, "Gaji"],
  [/bonus|\bthr\b|hadiah|insentif|komisi/i, "Bonus"],
  [/dividen|saham|reksa ?dana|bunga|investasi|crypto|kripto|emas/i, "Investasi"],
  [/jual|dagang|usaha|omzet|penjualan|orderan|pesanan/i, "Usaha"],
];

export const INCOME_HINT =
  /\b(gaji|terima|diterima|dapat|dapet|masuk|pemasukan|bonus|thr|jual|menjual|terjual|dividen|untung|komisi|honor|upah|dibayar)\b/i;

export function guessCategory(
  text: string,
  type: "pemasukan" | "pengeluaran",
  customNames: string[] = [],
): string | undefined {
  const lower = text.toLowerCase();
  // Kategori buatan user didahulukan bila namanya disebut.
  const custom = customNames.find((n) => n && lower.includes(n.toLowerCase()));
  if (custom) return custom;
  const rules = type === "pemasukan" ? INCOME_RULES : EXPENSE_RULES;
  return rules.find(([re]) => re.test(text))?.[1];
}
