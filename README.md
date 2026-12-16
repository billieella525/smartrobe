# SmarTrobe: Lemari Pintar

Web app Next.js (App Router, TypeScript, Tailwind CSS v4), mobile-first. Tanpa perangkat keras: slot dan lampu LED hanya simulasi di layar.

Fitur: dashboard, katalog lemari dengan filter, tambah pakaian lewat unggah foto, rekomendasi outfit (Kampus, Casual, Formal), dan simulator LED 4x4. Data tersimpan di browser (localStorage).

## Jalankan di komputer

Butuh Node.js 18.18 atau lebih baru. Di PowerShell pakai `npm.cmd` jika `npm` diblokir.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # cek build produksi
```

## Deploy ke Vercel

Push ke GitHub, lalu di vercel.com pilih **Add New > Project**, pilih repo, dan **Deploy**. Setiap `git push` ke `main` men-deploy ulang otomatis.

## Struktur

- `app/lib/wardrobe.ts`: tipe, data contoh, resize foto, logika rekomendasi
- `app/components/`: layar aplikasi
- `app/globals.css`: tema warna Tailwind dan animasi LED
