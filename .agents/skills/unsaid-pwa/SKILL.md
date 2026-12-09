---
name: unsaid-pwa
description: "Pelihara instalasi PWA Unsaid di mobile dan desktop, termasuk manifest, ikon, startup splash, launch image iOS, dan pengalaman aplikasi dari Home Screen."
---

# Instalasi dan startup PWA

1. Baca `public/manifest.webmanifest`, `index.html`, `public/startup.css`, dan `src/main.tsx`. Cek nama produk, ikon standar/maskable, apple touch icon dan launch image iOS sesuai perubahan. Pastikan aset yang ditautkan benar-benar tersedia pada build.
2. Uji di origin HTTPS atau localhost dengan `npm run build` dan `npm run preview`. Untuk masalah install, cek apakah manifest termuat dan cek state registrasi service worker. Untuk precache dan update worker, ikuti [SOP cache](../unsaid-cache/SKILL.md).
3. Bedakan launch image milik sistem iOS dari splash HTML yang muncul sebelum React siap. Untuk perubahan startup, cek alur aplikasi dibuka biasa, dari ikon hasil install, dan melalui deep link jika relevan. Pastikan splash menghilang setelah aplikasi siap ditampilkan dan jalur reduced motion tetap bisa digunakan.
4. Cek pada platform yang dapat diakses. Untuk klaim sudah terinstal di iOS atau Android, gunakan pemasangan nyata pada platform tersebut. Jika pemeriksaan terbatas pada browser desktop atau emulasi, sebutkan batasnya.
