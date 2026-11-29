"use client";

// Tombol "Scan nota" & "Ucapkan": hasilnya menjadi draf yang mengisi form
// tambah transaksi, lalu user tinggal memeriksa & memilih kategori.

import { useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCategories } from "@/context/CategoriesContext";
import { setDraft } from "@/lib/draft";
import { guessCategory } from "@/lib/category-guess";
import { parseReceipt } from "@/lib/parse-receipt";
import { parseVoice } from "@/lib/parse-voice";
import { getRecognitionCtor, speechErrorMessage, type Recognition } from "@/lib/speech";

const CameraIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.3-2h6l1.3 2h1.2A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="12" cy="12.5" r="3.5" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

const MicIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

type ScanState = { stage: string; progress: number; preview: string; error?: string };
type VoiceState = { text: string; error?: string };

function Overlay({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-slate-900/50 backdrop-blur-[2px] sm:place-items-center" role="dialog" aria-modal="true" aria-label={label}>
      <div className="w-full rounded-t-3xl bg-card p-5 pb-safe shadow-2xl sm:max-w-md sm:rounded-3xl sm:pb-5">{children}</div>
    </div>
  );
}

export function QuickCapture({ variant = "full" }: { variant?: "full" | "compact" }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { customNames } = useCategories();
  const fileRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const scanRunRef = useRef(0); // untuk mengabaikan hasil scan yang dibatalkan
  const [scan, setScan] = useState<ScanState | null>(null);
  const [voice, setVoice] = useState<VoiceState | null>(null);

  const openForm = () => {
    if (!/^\/transaksi\/?$/.test(pathname)) router.push("/transaksi/");
  };

  // ---------- Scan nota ----------
  const closeScan = () => {
    scanRunRef.current++;
    setScan((s) => {
      if (s) URL.revokeObjectURL(s.preview);
      return null;
    });
  };

  const handleFile = async (file: File) => {
    const run = ++scanRunRef.current;
    const preview = URL.createObjectURL(file);
    setScan({ stage: "Menyiapkan foto…", progress: 0, preview });
    try {
      const { readReceiptText } = await import("@/lib/ocr");
      const text = await readReceiptText(file, (stage, progress) => {
        if (scanRunRef.current === run) setScan((s) => s && { ...s, stage, progress });
      });
      if (scanRunRef.current !== run) return; // dibatalkan

      const r = parseReceipt(text);
      if (!r.total && !r.merchant) throw new Error("tidak terbaca");
      const topLines = text.split(/\r?\n/).slice(0, 8).join("\n");
      setDraft({
        source: "scan",
        type: "pengeluaran",
        amount: r.total,
        date: r.date,
        note: r.merchant ?? "",
        category:
          guessCategory(r.merchant ?? "", "pengeluaran", customNames) ??
          guessCategory(topLines, "pengeluaran", customNames),
        candidates: r.candidates,
      });
      URL.revokeObjectURL(preview);
      setScan(null);
      openForm();
    } catch {
      if (scanRunRef.current !== run) return;
      setScan((s) =>
        s && {
          ...s,
          error: "Nota belum terbaca. Coba foto ulang: lebih dekat, lurus, terang, dan seluruh nota masuk bingkai.",
        },
      );
    }
  };

  // ---------- Input suara ----------
  const startVoice = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setVoice({
        text: "",
        error: "Browser ini belum mendukung input suara. Gunakan Google Chrome di Android atau Safari terbaru di iPhone.",
      });
      return;
    }
    const rec = new Ctor();
    rec.lang = "id-ID";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    let finalText = "";
    let failed = false;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      setVoice((v) => v && { ...v, text: `${finalText}${interim}` });
    };
    rec.onerror = (e) => {
      failed = true;
      if (e.error === "aborted") return;
      setVoice({ text: "", error: speechErrorMessage(e.error) });
    };
    rec.onend = () => {
      recognitionRef.current = null;
      const said = finalText.trim();
      if (!said) {
        if (!failed) setVoice((v) => v && { text: "", error: speechErrorMessage("no-speech") });
        return;
      }
      const r = parseVoice(said, customNames);
      setDraft({ source: "voice", transcript: said, type: r.type, amount: r.amount, note: r.note, category: r.category });
      setVoice(null);
      openForm();
    };

    recognitionRef.current = rec;
    setVoice({ text: "" });
    try {
      rec.start();
    } catch {
      setVoice({ text: "", error: speechErrorMessage("unknown") });
    }
  };

  const stopVoice = () => recognitionRef.current?.stop();
  const cancelVoice = () => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setVoice(null);
  };

  const pickPhoto = () => fileRef.current?.click();

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) handleFile(file);
        }}
      />

      {variant === "full" ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={pickPhoto}
            className="flex items-center gap-3 rounded-2xl border border-line/80 bg-card p-3.5 text-left transition hover:border-indigo-300 active:scale-[0.99] dark:hover:border-indigo-500/50"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <CameraIcon />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-ink">Scan nota</span>
              <span className="block truncate text-xs text-muted">Foto struk belanja</span>
            </span>
          </button>
          <button
            type="button"
            onClick={startVoice}
            className="flex items-center gap-3 rounded-2xl border border-line/80 bg-card p-3.5 text-left transition hover:border-indigo-300 active:scale-[0.99] dark:hover:border-indigo-500/50"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <MicIcon />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-ink">Ucapkan</span>
              <span className="block truncate text-xs text-muted">“bensin 30 ribu”</span>
            </span>
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={pickPhoto}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm font-semibold text-ink-2 transition hover:bg-subtle active:scale-[0.98] sm:flex-none"
          >
            <CameraIcon className="h-[18px] w-[18px] text-indigo-500" /> Scan nota
          </button>
          <button
            type="button"
            onClick={startVoice}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm font-semibold text-ink-2 transition hover:bg-subtle active:scale-[0.98] sm:flex-none"
          >
            <MicIcon className="h-[18px] w-[18px] text-violet-500" /> Ucapkan
          </button>
        </div>
      )}

      {scan && (
        <Overlay label="Scan nota">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau lokal (blob:) */}
            <img src={scan.preview} alt="Foto nota" className="h-28 w-20 shrink-0 rounded-xl object-cover ring-1 ring-line" />
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-ink">{scan.error ? "Gagal membaca nota" : "Membaca nota"}</p>
              {scan.error ? (
                <p className="mt-1 text-sm text-muted">{scan.error}</p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-muted">{scan.stage}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.round(scan.progress * 100)}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-faint">Diproses di HP ini — foto tidak diunggah. Scan pertama sedikit lebih lama.</p>
                </>
              )}
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            {scan.error ? (
              <>
                <button type="button" onClick={() => { closeScan(); pickPhoto(); }} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white">
                  Foto ulang
                </button>
                <button type="button" onClick={() => { closeScan(); openForm(); }} className="flex-1 rounded-xl bg-subtle-2 px-4 py-3 text-sm font-semibold text-ink-2">
                  Isi manual
                </button>
              </>
            ) : (
              <button type="button" onClick={closeScan} className="flex-1 rounded-xl bg-subtle-2 px-4 py-3 text-sm font-semibold text-ink-2">
                Batal
              </button>
            )}
          </div>
        </Overlay>
      )}

      {voice && (
        <Overlay label="Input suara">
          <div className="flex flex-col items-center text-center">
            <span
              className={`grid h-20 w-20 place-items-center rounded-full text-white ${
                voice.error ? "bg-slate-400 dark:bg-slate-600" : "animate-pulse bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-indigo-600/40"
              }`}
            >
              <MicIcon className="h-9 w-9" />
            </span>
            <p className="mt-4 text-base font-bold text-ink">{voice.error ? "Belum berhasil" : "Mendengarkan…"}</p>
            {voice.error ? (
              <p className="mt-1 text-sm text-muted">{voice.error}</p>
            ) : voice.text ? (
              <p className="mt-2 text-lg font-semibold text-ink-2">“{voice.text}”</p>
            ) : (
              <p className="mt-1 text-sm text-muted">
                Contoh: “beli bensin tiga puluh ribu”, “makan siang 25 ribu”, “terima gaji 5 juta”
              </p>
            )}
          </div>
          <div className="mt-6 flex gap-2">
            {voice.error ? (
              <>
                <button type="button" onClick={startVoice} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white">
                  Coba lagi
                </button>
                <button type="button" onClick={cancelVoice} className="flex-1 rounded-xl bg-subtle-2 px-4 py-3 text-sm font-semibold text-ink-2">
                  Tutup
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={stopVoice} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white">
                  Selesai
                </button>
                <button type="button" onClick={cancelVoice} className="flex-1 rounded-xl bg-subtle-2 px-4 py-3 text-sm font-semibold text-ink-2">
                  Batal
                </button>
              </>
            )}
          </div>
        </Overlay>
      )}
    </>
  );
}
