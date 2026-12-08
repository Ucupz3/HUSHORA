# Unsaid — Gambaran Proyek dan Rancangan Teknis

> **Status dokumen:** gambaran kerja per 8 Desember 2026  
> **Repositori:** [XceedZ/unsaid-social](https://github.com/XceedZ/unsaid-social)  
> **Snapshot source yang ditinjau:** commit 1e4a348631b8fc28f4655dd5b116dd66ad660f87  
> **Pemilik produk:** LangitKode.id Studio

Dokumen ini menjelaskan tujuan Unsaid, kemampuan prototipe yang terlihat pada source, batasan saat ini, dan rancangan yang disarankan menuju produk production. Istilah **sudah ada** berarti implementasinya tampak pada snapshot tersebut. Istilah **rencana** adalah usulan ke depan, bukan klaim fitur yang sudah aktif.

---

## 1. Ringkasan

**Unsaid** adalah aplikasi sosial untuk berbagi cerita, pikiran, dan pengalaman sehari-hari dalam suasana yang hangat dan suportif. Gagasan utamanya adalah memberi ruang bagi hal-hal yang sulit diucapkan, lalu membantu orang menemukan percakapan dan komunitas yang memahami mereka.

Tagline: **“A place for the unspoken.”**

Repositori sekarang berisi prototipe web/PWA sisi klien dengan UI dan interaksi yang luas. Pengguna dapat mencoba feed, membuat cerita, membalas, mengikuti akun, menjelajahi komunitas, menggunakan pesan demo, mengubah profil, dan mengatur preferensi. Data contoh serta perubahan prototipe disimpan di browser. Snapshot yang ditinjau belum menunjukkan backend aplikasi, autentikasi nyata, atau integrasi PostgreSQL.

Fondasi antarmuka dan alur produk sudah terbentuk. Pekerjaan berikutnya adalah membuat layanan bersama yang aman, konsisten, dan dapat diakses dari beberapa perangkat.

---

## 2. Ide Produk

### Masalah yang ingin dijawab

Orang sering memiliki cerita atau pikiran yang ingin dibagikan, tetapi tidak selalu tahu kepada siapa mereka bisa bercerita. Media sosial umum dapat terasa ramai, performatif, atau berorientasi pada angka. Unsaid ingin membuat berbagi cerita dan menemukan teman bicara terasa lebih dekat dan mudah.

### Prinsip produk

1. **Cerita lebih penting daripada popularitas.** Feed dan interaksi membantu percakapan, bukan perlombaan angka.
2. **Ruang yang terasa aman.** Identitas, privasi, pelaporan, blokir, mute, dan moderasi merupakan bagian inti produk.
3. **Komunitas memberi konteks.** Minat, pengalaman, dan topik menjadi jalan masuk alami ke percakapan.
4. **Pengalaman tetap personal.** Pengguna dapat mengatur profil, bahasa, aksen warna, dan kenyamanan membaca.
5. **UI konsisten lintas perangkat.** Desktop dapat memakai beberapa kolom; ponsel mengutamakan navigasi dan panel yang nyaman disentuh.
6. **Nada manusiawi.** Cerita dan interaksi contoh harus terasa seperti percakapan sehari-hari.

### Kebutuhan utama pengguna

- Membaca cerita yang relevan dengan minatnya.
- Menulis pengalaman, menambahkan topik atau media, lalu menerima balasan.
- Menemukan orang melalui komunitas.
- Mengobrol satu lawan satu.
- Mengelola profil, draf, pengikut, privasi, dan preferensi tampilan.

---

## 3. Cakupan Produk

Area fitur yang telah tergambar di prototipe:

- **Beranda:** feed cerita dengan tab Untukmu, Mengikuti, dan Terbaru.
- **Tulis cerita:** komposer, topik, komunitas, media, polling, musik demo, mode anonim, dan draf.
- **Thread/cerita:** halaman cerita beserta balasan bertingkat.
- **Jelajahi:** pencarian orang, topik, cerita, dan konten.
- **Komunitas:** daftar dan detail ruang, pencarian, keanggotaan, motif cover, ikon, dan warna.
- **Profil:** ringkasan akun, minat, postingan, balasan, media, suka, dan edit profil.
- **Pesan:** daftar percakapan, permintaan, pesan demo, berbagi cerita, dan lampiran.
- **Aktivitas:** interaksi seperti suka, balasan, mengikuti, dan komunitas.
- **Tersimpan dan draf:** menyimpan cerita dan mengelompokkan konten.
- **Pengaturan:** tema, ukuran teks, aksen warna, bahasa, serta pengurangan gerak/transparansi.
- **PWA:** manifest, service worker, splash, dan aset aplikasi.

Kehadiran layar atau interaksi contoh tidak berarti layanan produksi, sinkronisasi, atau pengiriman antar pengguna sudah aktif.

---

## 4. Kondisi Source Saat Ini

### Stack yang teridentifikasi

| Bagian | Implementasi di repositori |
|---|---|
| UI | React 18, TypeScript, React DOM |
| Build dan dev server | Vite 5 |
| Routing | React Router DOM 6 |
| Animasi/interaksi | Motion 12 |
| Kontrol UI | Glisse 0.6 dan Radix UI Select |
| Ikon | Lucide React |
| Font | DM Sans Variable yang dibundel lokal |
| Styling | CSS aplikasi, stylesheet per area, dan Glisse |
| PWA | Manifest, service worker, aset aplikasi |
| Backend/database | Belum tampak pada snapshot source yang ditinjau |
| Pengujian otomatis | Package scripts memuat dev, build, dan preview; script test belum tampak |

### Bentuk aplikasi

- **src/main.tsx** menyiapkan font, stylesheet, deteksi platform, splash awal, mount React, dan registrasi service worker saat production.
- **src/App.tsx** mengatur router dan banyak state lintas halaman: feed, following, komunitas, percakapan, draf, aktivitas, koleksi tersimpan, dan profil lokal.
- **src/data.ts** menyediakan seed data pengguna, cerita, komunitas, percakapan, dan aktivitas.
- **src/types.ts** mendefinisikan tipe domain sisi klien seperti User, Post, Reply, Community, Conversation, dan ActivityItem.
- Beberapa halaman, termasuk Beranda dan Pesan, dimuat secara lazy. Loader dan skeleton juga digunakan untuk mensimulasikan pemuatan.
- Preferensi dan banyak perubahan prototipe dibaca serta ditulis melalui localStorage dengan prefix kunci “unsaid:”.
- Vite membagi dependensi React inti ke chunk tersendiri dan menghasilkan daftar aset build untuk kebutuhan offline.

### Fitur yang tampak di prototipe

**Sudah ada sebagai antarmuka dan/atau simulasi lokal:**

- Navigasi halaman client-side.
- Feed contoh, kartu cerita, balasan, reaksi, bookmark, repost, dan berbagi cerita.
- Komposer dengan polling, media, musik demo, topik, komunitas, dan draf.
- Profil contoh dan form edit profil.
- Daftar/detail komunitas, bergabung, serta alur pembuatan komunitas contoh.
- Pesan demo, membagikan cerita ke percakapan, dan lampiran lokal.
- Aktivitas, konten tersimpan, pencarian, dan pengaturan akun/pembaca.
- Bahasa Indonesia/English, aksen warna, tema, ukuran teks, dan kontrol kenyamanan visual.
- Splash, spinner, skeleton, animasi, layout desktop/mobile, dan PWA shell.

### Batasan penting

- **Data belum menjadi sumber bersama.** Perubahan tersimpan di browser dan origin yang sama. Browser atau perangkat lain tidak otomatis melihat perubahan tersebut.
- **Seed/demo bukan akun sungguhan.** Nama, avatar, percakapan, jumlah anggota, reaksi, status online, dan konten contoh bukan layanan real-time.
- **Autentikasi dan sesi nyata belum tampak.** Identitas demo tidak membuktikan siapa yang sedang mengakses akun.
- **Loader bukan bukti API aktif.** Skeleton dan spinner memberi pengalaman loading prototipe, tetapi belum berarti request server berjalan.
- **Pencarian belum terbukti lintas pengguna.** Hasil dari dataset lokal hanya mencakup data yang tersedia di aplikasi.
- **Lampiran belum memakai storage media produksi.** Penyimpanan browser prototipe bukan pengganti object storage skala besar.
- **Belum ada moderasi operasional.** Block/mute atau menu report di UI perlu didukung aturan server dan alur peninjauan.
- **Cache PWA bukan sinkronisasi offline.** Antrean perubahan offline dan penyelesaian konflik belum tampak sebagai fitur.

---

## 5. Arsitektur yang Disarankan

### Prinsip keputusan

Pertahankan React/TypeScript sebagai klien. Tambahkan backend Rust dan PostgreSQL sebagai sumber kebenaran. Mulai dengan **modular monolith**: satu layanan API dengan modul domain yang jelas. Ini lebih mudah dikembangkan dan dioperasikan daripada microservices sebelum kebutuhan dan trafik produk terbukti.

Alur utama:

1. React PWA mengirim HTTPS request berformat JSON.
2. Rust API memvalidasi input, identitas, dan izin akses.
3. SQLx menjalankan query atau transaksi ke PostgreSQL.
4. API mengembalikan DTO stabil ke frontend.
5. File gambar/dokumen masuk ke object storage; PostgreSQL menyimpan metadata dan hak aksesnya.
6. Worker/antrean dapat ditambahkan untuk email, notifikasi, dan pekerjaan yang tidak perlu menahan request pengguna.

### Frontend — React PWA

Frontend tetap menangani rendering, navigasi, input, aksesibilitas, dan state sementara. Pisahkan:

- **Server state:** feed, profil, thread, komunitas, pesan, dan notifikasi.
- **UI state:** tab, dialog, input yang belum disimpan, dan status animasi.
- **Preferensi perangkat:** bahasa, tema, ukuran teks, dan reduced motion dapat tetap lokal pada awalnya. Untuk sinkron lintas perangkat, simpan di profil server.
- Tambahkan lapisan API/repository bertipe agar komponen tidak memanggil fetch sendiri-sendiri.
- Gunakan pagination cursor untuk feed dan pesan.
- Optimistic UI hanya untuk interaksi yang mudah dipulihkan.
- Pertahankan mode demo agar pengembangan UI tidak bergantung pada backend production.

### Backend — Rust dan Axum

Usulan stack: Rust dengan Axum untuk HTTP API asynchronous, Tokio sebagai runtime, dan SQLx untuk query PostgreSQL serta migrasi. Satu service dapat dibagi menjadi modul berikut:

- **auth:** pendaftaran, login, logout, sesi, dan verifikasi.
- **users:** profil, minat, dan pengaturan privasi.
- **social_graph:** follow, mute, dan block.
- **stories:** postingan, thread, edit/hapus, polling, reaksi, dan bookmark.
- **communities:** ruang, anggota, peran, dan kebijakan posting.
- **messaging:** percakapan, partisipan, pesan, dan status baca.
- **notifications:** event dan notifikasi pengguna.
- **moderation:** laporan, tindakan moderator/admin, dan audit.
- **media:** otorisasi unggah dan metadata file.

Handler API memeriksa identitas dan izin, menjalankan aturan domain, lalu membaca/menulis database. Transaksi digunakan untuk aksi yang memperbarui beberapa record sekaligus. Respons API menjadi kontrak frontend; bentuk tabel database tidak diekspos langsung.

### Database — PostgreSQL

PostgreSQL menjadi sumber kebenaran untuk akun, relasi, cerita, komunitas, pesan, notifikasi, laporan, serta metadata media. Perubahan skema dilakukan melalui migration yang ditinjau dan diterapkan berurutan.

Kelompok tabel awal yang mungkin:

| Kelompok | Tabel rencana |
|---|---|
| Akun | users, profiles, user_preferences, sessions |
| Relasi | follows, blocks, mutes |
| Konten | posts, replies, post_media, polls, poll_options, poll_votes |
| Interaksi | reactions, bookmarks, reposts |
| Komunitas | communities, community_memberships |
| Pesan | conversations, conversation_members, messages, message_reads |
| Sistem | notifications, reports, moderation_actions, audit_events |

Ini rancangan awal, bukan schema yang sudah dibuat. Terapkan foreign key, validasi, batas panjang, unique constraint, dan indeks sesuai pola akses. Contoh: unik untuk pasangan follower/followed, unik untuk anggota/komunitas, serta indeks kronologis (created_at, id) untuk pagination. Gunakan soft delete hanya bila pemulihan atau moderasi membutuhkannya, dengan kebijakan retensi yang jelas.

### Media dan file

Simpan foto serta lampiran di object storage S3-compatible yang dipilih saat deployment, bukan sebagai blob besar di row cerita. Backend menerbitkan URL upload bertanda tangan dengan batas ukuran dan tipe file. Metadata file, pemilik, dan relasinya dengan cerita/pesan disimpan di PostgreSQL. File publik dapat disajikan melalui CDN; file privat harus melalui pemeriksaan akses.

### API dan komunikasi real-time

Mulai dengan REST/JSON berprefix /api/v1 dan dokumentasi OpenAPI. Contoh endpoint:

- POST /api/v1/auth/register, /auth/login, /auth/logout
- GET/PATCH /api/v1/me
- GET /api/v1/feed?cursor=...
- POST /api/v1/posts, GET /api/v1/posts/{id}, POST /api/v1/posts/{id}/replies
- PUT/DELETE /api/v1/users/{id}/follow
- PUT/DELETE /api/v1/posts/{id}/reaction
- GET /api/v1/communities, POST /api/v1/communities, PUT /api/v1/communities/{id}/membership
- GET/POST /api/v1/conversations/{id}/messages
- GET /api/v1/notifications?cursor=...
- POST /api/v1/reports

REST cukup untuk memulai. Setelah penyimpanan dan otorisasi pesan stabil, tambahkan WebSocket untuk chat real-time. SSE dapat dipakai untuk event satu arah seperti notifikasi. Redis atau message broker ditambahkan hanya bila ada kebutuhan jelas, misalnya presence lintas instance, antrean pekerjaan berat, atau skala delivery.

---

## 6. Keamanan, Privasi, dan Moderasi

Cerita pribadi dan percakapan membuat keamanan bagian inti desain.

- Gunakan HTTPS di semua lingkungan production.
- Jangan pernah menyimpan password dalam bentuk asli; gunakan password hashing modern yang dirancang untuk password, misalnya Argon2id.
- Tentukan strategi sesi. Cookie HttpOnly, Secure, dan SameSite mengurangi paparan token ke JavaScript; bila memakai cookie, rancang perlindungan CSRF.
- Otorisasi diperiksa di server pada setiap operasi: pemilik cerita, anggota percakapan, moderator komunitas, dan admin.
- Batasi ukuran serta tipe unggahan, dan periksa konten file.
- Sediakan report, mute, block, pengaturan siapa yang boleh mengirim pesan, dan alur moderator.
- Minimalkan data pada endpoint publik. Tentukan retensi pesan, lampiran, laporan, audit, dan data setelah penghapusan akun.
- Catat tindakan sensitif tanpa menyalin data privat yang tidak diperlukan.
- Terapkan rate limit pada login, pendaftaran, upload, pesan, dan aksi yang mudah disalahgunakan.
- Siapkan kebijakan privasi, retensi, dan penghapusan akun sebelum peluncuran publik.

---

## 7. Rencana Migrasi Bertahap

### Tahap 0 — Rapikan fondasi prototipe

- Pertahankan seed data dan mode demo.
- Pisahkan DTO API dari model tampilan bila backend dimulai.
- Tambahkan repository interface per domain agar data lokal dapat diganti API secara bertahap.
- Buat pengujian untuk aturan domain dan alur utama.
- Putuskan visibilitas cerita, anonim, privasi komunitas, dan retensi.

### Tahap 1 — Fondasi backend

- Buat service Rust/Axum dan pipeline build/deploy terpisah dari frontend.
- Siapkan PostgreSQL untuk development, staging, dan production.
- Tambahkan migrasi, health check, konfigurasi melalui environment, dan log terstruktur.
- Buat autentikasi, sesi, profil, validasi, dan otorisasi.
- Pertahankan mode demo untuk iterasi UI.

### Tahap 2 — Vertical slice cerita

Implementasikan satu alur lengkap: login → baca feed → tulis cerita → buka detail → balas → bereaksi → perubahan terlihat setelah login dari perangkat/session lain. Sertakan pagination, error state, retry aman, dan privasi.

### Tahap 3 — Relasi dan komunitas

Implementasikan follow, block, mute, bookmark, notifikasi, pembuatan komunitas, membership, moderator, dan aturan privasi. Mulai pencarian dengan solusi sederhana sebelum menambah layanan eksternal.

### Tahap 4 — Pesan dan media

Persistenkan percakapan/pesan dengan akses ketat, tambahkan upload bertanda tangan ke object storage, lalu real-time WebSocket/SSE setelah alur HTTP konsisten. Worker dapat menangani notifikasi dan pemrosesan media.

### Tahap 5 — Operasi production

Siapkan backup dan uji restore PostgreSQL, monitoring latency/error, log, alert, uji beban feed/pesan/pencarian, kebijakan moderasi, penanganan insiden, penghapusan data, dan rollout bertahap dengan migrasi kompatibel.

---

## 8. Keputusan Produk yang Masih Terbuka

Sebelum schema dan API dikunci, tim perlu menentukan:

1. Apakah cerita default-nya publik, hanya untuk pengikut, atau pengguna dapat memilih?
2. Bagaimana anonimitas bekerja, dan informasi apa yang tetap terlihat moderator?
3. Apakah komunitas bisa privat, memerlukan persetujuan, atau memiliki beberapa peran?
4. Apakah pesan hanya untuk mutual/followers atau dapat diatur per pengguna?
5. Apa retensi pesan, lampiran, laporan, dan data setelah akun dihapus?
6. Apakah feed awal kronologis, berdasarkan following, atau rekomendasi sederhana?
7. Di mana layanan di-host dan bagaimana backup, media, email verifikasi, serta monitoring dijalankan?
8. Kapan sinkronisasi lintas perangkat dan fitur real-time menjadi kebutuhan?

Keputusan ini memengaruhi schema, API, pengalaman pengguna, moderasi, dan biaya operasi.

---

## 9. Ringkasan Kesiapan

| Area | Kondisi |
|---|---|
| Identitas dan arah UI | Sudah terbentuk untuk prototipe |
| Alur UI utama | Banyak tersedia sebagai demo |
| Tipe data sisi klien | Fondasi sudah ada |
| Penyimpanan bersama lintas perangkat | Belum tampak |
| Backend/API aplikasi | Belum tampak di snapshot source |
| PostgreSQL dan migrasi | Belum tampak di snapshot source |
| Auth dan otorisasi server | Belum tampak di snapshot source |
| Moderasi operasional | Perlu dibangun |
| Pesan/presence real-time | Belum tampak sebagai layanan |
| Telemetri, backup, operasi production | Perlu disiapkan |

**Kesimpulan kerja:** Unsaid sudah memiliki prototipe frontend yang luas untuk memvalidasi pengalaman pengguna. Langkah production berikutnya adalah mengunci aturan privasi/moderasi, membuat fondasi Rust + PostgreSQL, lalu memindahkan fitur satu per satu melalui alur vertikal yang dapat diuji. Rancangan ini memberi jalur bertahap tanpa perlu membangun seluruh platform sekaligus.

---

## Referensi source yang ditinjau

- README.md — cara menjalankan, fitur prototipe, PWA.
- package.json — dependensi dan perintah proyek.
- src/main.tsx — inisialisasi React, splash, platform, service worker.
- src/App.tsx — routing dan state aplikasi.
- src/data.ts — seed data.
- src/types.ts — tipe domain.
- vite.config.ts — build dan pembagian chunk.
