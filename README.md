# Audiux

Aplikasi web SPA (Single Page Application) untuk memisahkan trek vokal dan musik dari file audio secara langsung di browser menggunakan HTDemucs dan ONNX Runtime Web tanpa mengirim file ke server.

## Fitur

- **Unggah & Pratinjau Audio**: Mendukung *drag-and-drop* atau pilih file (`MP3`, `WAV`, `FLAC`, `OGG`, `M4A`) lengkap dengan pemutar *waveform*.
- **Proses di Browser**: Seluruh dekode sinyal (Web Audio API), STFT/iSTFT (`fft.js`), dan inferensi HTDemucs berjalan di sisi klien.
- **Preload Model Otomatis**: Model ONNX dimuat saat halaman pertama kali dibuka melalui Web Worker (`proxy = true`) agar UI tetap responsif.
- **Pemutar Hasil Sinkron**: Setelah pemisahan selesai, tampil dua trek (Vokal dan Musik) dengan *checkbox* untuk memutar keduanya bersamaan atau salah satu secara sinkron.
- **Unduh WAV per Trek**: Tombol Unduh di sebelah kanan setiap *waveform* untuk menyimpan hasil sebagai `<nama-file>-vocals.wav` dan `<nama-file>-music.wav`.
- **Upload Kembali**: Kembali dengan cepat ke tampilan unggah audio untuk memproses file lain.

## Tech Stack

- React 19 & TypeScript
- Vite 8
- Tailwind CSS 4
- ONNX Runtime Web (`onnxruntime-web`)
- `fft.js`
- Model HTDemucs (`htdemucs.onnx`)

## Struktur Folder

```text
public/
  favicon.svg
  icons.svg
  models/
    htdemucs.onnx
src/
  app/
    index.tsx
  components/
    atoms/        # Elemen UI tunggal (play-button, download-button, waveform-canvas)
    molecules/    # Gabungan atom (banner, dropzone, progress, player, stem item)
    organism/     # Bagian fitur utuh (upload card, result card, workspace)
    templates/    # Kerangka tata letak halaman (main-layout)
    ui/           # Komponen dasar Shadcn (button, card, checkbox, progress)
  hooks/          # Custom hooks (preload model, upload, separator, waveform, player)
  libs/           # Inisialisasi sesi ONNX Runtime
  utils/          # Pemrosesan audio, DSP (STFT/iSTFT), dan fungsi separate
  main.tsx
```

## Cara Menjalankan

### 1. Install dependensi

```bash
npm install
```

### 2. Siapkan model ONNX

Letakkan file model HTDemucs di:

```text
public/models/htdemucs.onnx
```

Jika menggunakan model *core* HTDemucs 2-input (`mix` + `mag`, tanpa STFT/iSTFT internal) yang sesuai dengan pipeline `src/utils/dsp.ts`, Anda dapat mengunduhnya dari Hugging Face:

```powershell
New-Item -ItemType Directory -Force -Path public\models
curl.exe -L "https://huggingface.co/sathvik77/htdemucs-core-onnx/resolve/main/htdemucs_core.onnx" -o "public\models\htdemucs.onnx"
```

Pastikan konstanta `MODEL_URL` di `src/utils/constants.ts` mengarah ke `"/models/htdemucs.onnx"` dan `FB` sesuai dimensi frekuensi model (`NFFT / 2` untuk `2048`).

### 3. Jalankan server pengembangan

```bash
npm run dev
```

## Perintah Tersedia

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npm run build` | Memeriksa TypeScript (`tsc -b`) dan membuat bundle produksi |
| `npm run lint` | Menjalankan ESLint pada proyek |
| `npm run preview` | Pratinjau hasil build produksi secara lokal |

## Catatan

- `vite.config.ts` sudah menyertakan header `Cross-Origin-Opener-Policy: same-origin` dan `Cross-Origin-Embedder-Policy: require-corp` agar *multi-threading* WebAssembly (`SharedArrayBuffer`) dapat berjalan.
- Saat deployment ke server produksi, pastikan kedua header tersebut juga aktif jika ingin menggunakan *multi-threading* WASM.
