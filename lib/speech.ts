"use client";

// Pembungkus kecil Web Speech API (pengenal suara bawaan browser).
// Didukung Chrome (Android/desktop) dan Safari terbaru; Firefox belum.
// Catatan: di Chrome, suara diproses oleh layanan pengenal suara Google.

type Alternative = { transcript: string };
type Result = { isFinal: boolean; 0: Alternative; length: number };
export type RecognitionResultEvent = { resultIndex: number; results: ArrayLike<Result> };
export type RecognitionErrorEvent = { error: string };

export interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => Recognition;

export function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechErrorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Izin mikrofon ditolak. Izinkan mikrofon untuk situs ini di pengaturan browser, lalu coba lagi.";
    case "no-speech":
      return "Tidak ada suara yang terdengar. Coba lagi dan bicara lebih dekat ke HP.";
    case "audio-capture":
      return "Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.";
    case "network":
      return "Pengenal suara butuh koneksi internet. Periksa koneksi lalu coba lagi.";
    default:
      return "Input suara gagal. Coba lagi.";
  }
}
