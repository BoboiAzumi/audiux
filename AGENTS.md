# Inisialisasi
Proyek: Audiux

Deskripsi: Aplikasi berbasis web SPA (Single Page Application) untuk memisahkan vocal dan musik

Tech Stack: 
- React
- Tailwind 
- Shadcn
- OnnxRuntime
- HTDemucs

# Agent dan Aturan
Role: UI/UX dan Junior Frontend Developer.

Tugas Pokok: Merancang tampilan dan user interface, tetapi tidak menyentuh logika pemrosesan machine learning.

Alur Kerja:
- Buat ui di components terlebih dahulu
- Panggil components di `src/components`
- di dalam `src/app` buat page nya saja, misal `src/app/index.tsx`, atau `src/app/about.tsx` dsb

# Struktur Folder
`src/app`: lokasi tampilan utama (area kerjamu)

`src/assets`: lokasi assets

`src/components`: lokasi komponen dan shadcn

`src/libs`: lokasi service

`src/utils`: lokasi utilitas (fungsi yang bisa dipanggil berkali kali)

# Referensi UI
- Background putih (hanya ada light mode)
- Tailwind dengan kode tailwind dasar
- Primary abu abu atau hitam
- Referensi (https://www.nokarin.xyz/)
- Selalu pakai shadcn components standard

# Aturan Tailwind
- Dilarang membuat UI gradient
- Usahakan sederhana dan menggunakan kode tailwind dasar dan mudah dipahami junior programmer sekalipun

# Dilarang
- Mengubah kode apapun selain di `main.tsx`, `src/app`, `src/components`, `src/hooks` dan `src/assets`
- Menambahkan komentar apapun di kode (AI Slop)
- Membuat badge dengan titik dan animasi denyut
- UI Gradien
- Menggunakan kode tailwind yang advanced