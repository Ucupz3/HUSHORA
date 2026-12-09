# AGENTS.md — Unsaid

Unsaid adalah PWA sosial dari LangitKode.id Studio untuk berbagi cerita dan berdiskusi di komunitas. Repo ini berisi frontend React, TypeScript, dan Vite. Mode demo memakai seed data dan penyimpanan browser. Lihat [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) untuk konteks produk dan cek source untuk status implementasi.

## Cara kerja

- Jalankan `npm ci` saat perlu memasang dependensi. Gunakan `npm run dev` untuk pengembangan, `npm run build` untuk kompilasi TypeScript dan bundel produksi, serta `npm run preview` untuk meninjau hasil build.
- Mulai dari layar atau rute yang terkait. Gunakan komponen dan token yang sudah ada, serta jaga perilaku perangkat lain saat perubahan hanya untuk satu breakpoint.
- Bahasa UI bawaan adalah Indonesia. Lewatkan label baru melalui `useT()` dan sediakan padanan di `src/english.ts`. Tampilkan cerita pengguna dalam bahasa aslinya.
- Untuk perubahan source atau build, jalankan `npm run build` dan periksa alur yang berubah. Untuk dokumentasi atau skill, cek isi, path, dan referensinya.
- Commit dan push perubahan yang selesai sesuai preferensi pemilik repo dan arahan terbaru pada tugas. Sertakan hanya pekerjaan terkait. Bedakan hasil build lokal, status push, dan status deployment jika Vercel terhubung.

## SOP proyek

Baca satu atau beberapa skill yang sesuai. Tautan di tabel juga dapat dibuka langsung ketika skill belum tersedia di daftar Codex.

| Pekerjaan | SOP |
|---|---|
| Layout desktop dan mobile, header, tab, dan sidebar | [unsaid-layout](.agents/skills/unsaid-layout/SKILL.md) |
| Bottom sheet, Glisse, avatar, tema, dan motion komponen | [unsaid-interactions](.agents/skills/unsaid-interactions/SKILL.md) |
| Scroll tersendat, spinner, dan frame drop Android/iOS | [unsaid-mobile-performance](.agents/skills/unsaid-mobile-performance/SKILL.md) |
| Instalasi PWA, ikon, manifest, dan splash | [unsaid-pwa](.agents/skills/unsaid-pwa/SKILL.md) |
| Service worker, cache, navigasi offline, dan pembaruan build | [unsaid-cache](.agents/skills/unsaid-cache/SKILL.md) |
| Feed dan data demo, cerita, komunitas, profil, dan pesan | [unsaid-social-flows](.agents/skills/unsaid-social-flows/SKILL.md) |
