---
name: unsaid-cache
description: "Ubah atau diagnosis cache Unsaid, service worker, offline-assets.json, navigasi offline, aset Vite, pembaruan versi, dan cache data API atau data sensitif."
---

# Cache dan offline Unsaid

1. Baca `public/sw.js`, `vite.config.ts`, dan registrasi di `src/main.tsx`. Catat strategi versi yang sedang aktif. Vite membuat `offline-assets.json` saat build, dan registrasi worker berjalan pada build produksi.
2. Untuk perubahan precache, cocokkan setiap entri shell dan daftar aset hasil build terhadap output `dist/`. URL yang gagal dapat membatalkan instalasi. Ikuti versi cache dan pembersihan cache shell lama saat isi atau strategi cache perlu berubah.
3. Pisahkan navigasi dari request aset. Cek fallback rute SPA di `vercel.json`, navigasi offline, dan respons untuk aset yang hilang. Jaga agar request chunk tidak mendapatkan HTML fallback. Jika frontend mulai memakai API, batasi aturan cache menurut rute dan jenis data. Jaga respons sesi, pesan, dan data pribadi di luar cache shell.
4. Uji dengan build produksi dalam profil pengujian. Buka online dan tunggu worker mengendalikan halaman, lalu coba reload offline dan buka rute yang didukung. Untuk pembaruan, jalankan build lama lalu build baru, termasuk kondisi tab lama masih terbuka. Cek online kembali dan lihat console/network untuk kegagalan chunk atau worker.
5. Laporkan apa yang bertahan offline, misalnya shell, aset, atau data demo lokal. Bedakan dari cache navigasi selama sesi dan antrean sinkronisasi pengguna; cek masing-masing hanya jika alurnya termasuk ruang lingkup pekerjaan.
