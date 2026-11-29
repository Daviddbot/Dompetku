"use client";

// Baca teks dari foto nota langsung di HP/browser (tesseract.js, WebAssembly).
// Foto TIDAK diunggah ke mana pun; yang diunduh hanya mesin OCR & data
// bahasa Indonesia (±1,2 MB) dari CDN saat scan pertama, lalu disimpan cache.

export type OcrProgress = (stage: string, progress: number) => void;

// Perkecil foto, ubah ke abu-abu, dan tarik kontrasnya supaya teks struk
// thermal yang pucat lebih mudah dibaca.
async function preprocess(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const maxSide = 1800;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas tidak tersedia");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const image = ctx.getImageData(0, 0, w, h);
  const px = image.data;
  const gray = new Uint8ClampedArray(w * h);
  const hist = new Uint32Array(256);
  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    const g = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
    gray[p] = g;
    hist[g]++;
  }
  // Batas 2% tergelap & 2% terterang sebagai hitam/putih baru.
  const cut = gray.length * 0.02;
  let lo = 0;
  let acc = 0;
  while (lo < 255 && acc + hist[lo] < cut) acc += hist[lo++];
  let hi = 255;
  acc = 0;
  while (hi > 0 && acc + hist[hi] < cut) acc += hist[hi--];
  const range = Math.max(1, hi - lo);
  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    const v = ((gray[p] - lo) / range) * 255;
    px[i] = px[i + 1] = px[i + 2] = v;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export async function readReceiptText(file: File, onProgress: OcrProgress): Promise<string> {
  onProgress("Menyiapkan foto…", 0.02);
  const canvas = await preprocess(file);

  onProgress("Memuat pembaca teks…", 0.08);
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("ind", 1, {
    logger: (m) => {
      if (m.status === "recognizing text") onProgress("Membaca nota…", 0.35 + m.progress * 0.65);
      else if (/load|initializ/i.test(m.status)) onProgress("Memuat pembaca teks…", 0.08 + m.progress * 0.27);
    },
  });
  try {
    const { data } = await worker.recognize(canvas);
    return data.text;
  } finally {
    await worker.terminate();
  }
}
