# Unsaid

Prototipe aplikasi sosial untuk berbagi cerita, mengikuti orang, dan berinteraksi di komunitas. Dikembangkan oleh LangitKode.id Studio dengan React, TypeScript, dan Vite.

## Jalankan di komputer

Pasang Node.js 20 atau 22 beserta npm. Buka terminal di folder yang berisi `package.json`, lalu jalankan perintah berikut.

```sh
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Untuk mencoba di HP yang terhubung ke Wi-Fi yang sama, buka alamat **Network** dari terminal.

Vite mengizinkan host `yolonda-electrotypic-rebeca.ngrok-free.dev`. Arahkan tunnel ngrok ke port yang sedang dipakai Vite, biasanya `5173` untuk dev atau `4173` untuk preview.

## Tampilan dan interaksi

- Rute `/` membuka landing page. Pilih **Jelajahi sebagai akun demo** untuk beralih ke beranda demo di `/home`.
- Di **Pengaturan → Tampilan → Ukuran teks cerita**, pilih Standar (17 px), Besar (19 px), atau Ekstra (21 px) pada pengaturan font browser bawaan. Pratinjau berubah seketika dan pilihan tersimpan di perangkat.
- **Pengaturan → Tampilan → Warna utama** menyediakan enam palet. Dropdown Glisse di **Pengaturan → Bahasa antarmuka** menawarkan Bahasa Indonesia dan English. Bahasa Indonesia adalah pilihan awal, dan konten pengguna ditampilkan dalam bahasa aslinya.
- Komponen `AppTabs` dipakai di Beranda, Profil, Komunitas, Aktivitas, dan Tersimpan. Tab **Inbox** dan **Request** di Pesan memakai Glisse. Gunakan **Pesan baru** untuk memilih penerima atau **+** di kolom chat untuk menambahkan foto, PDF, atau TXT hingga 5 MB. Lampiran tersimpan di browser yang sama.
- Di HP, navigasi bawah memuat Beranda, Pesan, tombol +, Aktivitas, dan Profil. Gunakan ikon cari di header untuk membuka Jelajahi. Di Beranda, gulir turun untuk menampilkan tombol + mengambang, lalu gulir naik untuk mengembalikan navigasi. Di halaman lain, navigasi bawah selalu terlihat.
- Glisse menangani menu opsi postingan, permukaan kaca navigasi, tombol + di dock dan tombol mengambang, serta kontrol tampilan. Dropdown komunitas memakai Radix Select.
- Pilih ikon musik saat menulis cerita untuk mencari, memutar preview, dan menambahkan salah satu dari tiga instrumental demo. Pembaca dapat menekan tombol putar di kartu cerita.
- Pilih ikon pesawat di postingan untuk mengirim cerita ke teman dalam akun demo atau menyalin tautan. Kartu yang dikirim bisa dibuka kembali dari Pesan.
- Contoh balasan bertingkat tersedia di cerita kopi (`/post/p-1`). Pilih **Balas** pada komentar untuk menjawab komentar tersebut.
- Di Pengaturan, pilih tema terang, gelap, atau sistem. Efek gerak dan transparansi bisa dikurangi.
- Font DM Sans, avatar contoh, dan foto contoh dibundel bersama aplikasi.

## Fitur prototipe

Tulis cerita, beri topik, tambahkan gambar atau polling, simpan draf, balas cerita, atau ikuti komunitas. Gunakan pencarian untuk menemukan topik dan orang. Profil, pesan, notifikasi, dan aktivitas menggunakan data contoh. Perubahan, termasuk draf dan cerita, tersimpan di browser perangkat yang digunakan. Autentikasi dan moderasi masih berupa simulasi lokal.

## Versi produksi

Arsip menyertakan hasil build di `dist/`. Untuk melihatnya sesudah memasang dependensi, jalankan `npm run preview`. Untuk membangun ulang setelah mengubah sumber, jalankan `npm run build`.

Saat menerbitkan `dist/` ke hosting statis, atur rute aplikasi seperti `/settings` agar mengarah ke `index.html`. Gunakan HTTPS agar service worker dapat aktif.

## Deploy frontend dan backend

Project ini menyiapkan Vercel Services untuk frontend Vite dan backend Rust/Axum dalam satu deployment. **Vercel Services masih Beta.** Backend berjalan sebagai container dari `backend/Dockerfile`, sedangkan rute `/api/*` diteruskan ke backend. Deploy Git melalui Vercel setelah menambahkan variabel berikut pada service backend di pengaturan project:

- `DATABASE_URL`: connection string Supabase Postgres. Gunakan Supavisor session pooler.
- `SUPABASE_URL`: URL project Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: simpan hanya di environment service backend.
- `SUPABASE_STORAGE_BUCKET`: nama bucket, default `unsaid-media`.
- `UPLOAD_SECRET`: secret acak minimal 32 karakter.
- `COOKIE_SECURE=true` untuk production.
- `CORS_ORIGIN`: origin frontend yang diizinkan.

Migrasi SQL membuat bucket Storage privat `unsaid-media` dengan batas 4 MiB dan tipe gambar yang didukung API. Backend memakai service role untuk mengunggah dan membaca gambar; file tidak disimpan pada disk container. Migrasi SQL di `backend/migrations` dijalankan saat backend mulai.

Frontend saat ini tetap prototipe demo: autentikasi di layar dan sebagian besar data aplikasi belum dialihkan dari seed data/localStorage ke API. Deploy backend dan koneksi Supabase tidak dengan sendirinya mengaktifkan sinkronisasi seluruh fitur UI.

Untuk pengembangan lokal, salin `backend/.env.example` ke `backend/.env`, isi kredensial lokal, lalu jalankan backend dari folder `backend`.
