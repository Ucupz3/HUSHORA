import type { ActivityItem, Community, Conversation, Post, Reply, User } from './types'

export const currentUserId = 'u-me'

const originalUsers: User[] = [
  { id: 'u-me', name: 'Jihan Prameswari', username: 'jihanreads', avatar: '/media/avatars/47.jpg', bio: 'sedang belajar bilang apa yang sebenarnya dirasa.', interests: ['cerita', 'film', 'hidup pelan-pelan'], online: true },
  { id: 'u-1', name: 'Nadia Putri', username: 'nadiaa', avatar: '/media/avatars/32.jpg', bio: 'masih figuring things out.', interests: ['lifestyle', 'fotografi', 'karier'], verified: true },
  { id: 'u-2', name: 'Rian Mahendra', username: 'rian.dev', avatar: '/media/avatars/12.jpg', bio: 'software engineer. kopi dulu baru ngoding.', interests: ['teknologi', 'gaming', 'programming'], online: true },
  { id: 'u-3', name: 'Alya Safitri', username: 'alyarchive', avatar: '/media/avatars/44.jpg', bio: 'little things i want to remember.', interests: ['musik', 'fotografi', 'daily life'] },
  { id: 'u-4', name: 'Dimas Aditya', username: 'dimasjpg', avatar: '/media/avatars/53.jpg', bio: 'mostly here to read.', interests: ['fotografi', 'film', 'diskusi'] },
  { id: 'u-5', name: 'Keira Anindya', username: 'keirathoughts', avatar: '/media/avatars/25.jpg', bio: 'occasionally oversharing.', interests: ['relasi', 'musik', 'personal growth'] },
  { id: 'u-6', name: 'Farhan Akbar', username: 'farside', avatar: '/media/avatars/14.jpg', bio: 'nanya dulu, paham belakangan.', interests: ['karier', 'buku', 'komedi'] },
  { id: 'u-7', name: 'Salsa Nabila', username: 'salsanab', avatar: '/media/avatars/49.jpg', bio: 'mencatat hal-hal kecil sejak 2001.', interests: ['kuliner', 'perjalanan', 'journaling'] },
  { id: 'u-8', name: 'Bima Pratama', username: 'bimabercerita', avatar: '/media/avatars/11.jpg', bio: 'suka hujan, kurang suka macet.', interests: ['film', 'kota', 'musik'] },
  { id: 'u-9', name: 'Tasya Rahmi', username: 'tasyarahmi', avatar: '/media/avatars/5.jpg', bio: 'trying to be a person before a job title.', interests: ['karier', 'wellbeing', 'buku'] },
  { id: 'u-10', name: 'Adel Prames', username: 'adelpulang', avatar: '/media/avatars/45.jpg', bio: 'pulang selalu jadi rencana terbaik.', interests: ['keluarga', 'perjalanan', 'makanan'] },
  { id: 'u-11', name: 'Raka Wijaya', username: 'rakawrites', avatar: '/media/avatars/60.jpg', bio: 'nulis yang kepikiran sebelum hilang.', interests: ['menulis', 'buku', 'sejarah'] },
  { id: 'u-12', name: 'Citra Maharani', username: 'citradaily', avatar: '/media/avatars/20.jpg', bio: 'satu hari, satu foto, kadang lupa.', interests: ['fotografi', 'tanaman', 'kopi'] },
  { id: 'u-13', name: 'Gilang Fikri', username: 'gilanglagi', avatar: '/media/avatars/13.jpg', bio: 'playlist-ku lebih konsisten dari hidupku.', interests: ['musik', 'teknologi', 'film'] },
  { id: 'u-14', name: 'Mira Kusuma', username: 'mirak', avatar: '/media/avatars/48.jpg', bio: 'percaya obrolan baik bisa mengubah hari.', interests: ['relasi', 'kesehatan', 'komunitas'] },
  { id: 'u-15', name: 'Fajar Nugraha', username: 'fajarnotes', avatar: '/media/avatars/15.jpg', bio: 'kerja, kuliah, tidur kalau sempat.', interests: ['kuliah', 'karier', 'keuangan'] },
  { id: 'u-16', name: 'Laras Wulandari', username: 'laraslangit', avatar: '/media/avatars/41.jpg', bio: 'langit sore selalu punya cerita.', interests: ['perjalanan', 'alam', 'fotografi'] },
  { id: 'u-17', name: 'Iqbal Hadi', username: 'iqbalh', avatar: '/media/avatars/68.jpg', bio: 'belajar masak dari internet dan ibu.', interests: ['masak', 'keluarga', 'komedi'] },
  { id: 'u-18', name: 'Nina Aulia', username: 'ninaunfiltered', avatar: '/media/avatars/38.jpg', bio: 'nggak semua hal harus produktif.', interests: ['wellbeing', 'buku', 'hidup'] },
  { id: 'u-19', name: 'Dio Saputra', username: 'diojalan', avatar: '/media/avatars/70.jpg', bio: 'jalan kaki biar nggak mikir terus.', interests: ['kota', 'olahraga', 'kuliner'] },
  { id: 'u-20', name: 'Putri Amalia', username: 'putrisore', avatar: '/media/avatars/43.jpg', bio: 'sedikit cerita dari meja dekat jendela.', interests: ['menulis', 'kopi', 'film'] },
  { id: 'u-21', name: 'Arif Ramadhan', username: 'arifbuilds', avatar: '/media/avatars/57.jpg', bio: 'membangun sesuatu sambil belajar sabar.', interests: ['produk', 'startup', 'desain'] },
  { id: 'u-22', name: 'Sinta Dewi', username: 'sintade', avatar: '/media/avatars/21.jpg', bio: 'teman cerita, bukan ahli kehidupan.', interests: ['relasi', 'keluarga', 'musik'] },
  { id: 'u-23', name: 'Yoga Pradana', username: 'yogapulang', avatar: '/media/avatars/59.jpg', bio: 'hidup di antara dua kereta terakhir.', interests: ['kereta', 'kota', 'karier'] },
  { id: 'u-24', name: 'Vina Oktavia', username: 'vinapagi', avatar: '/media/avatars/36.jpg', bio: 'pagi-pagi bikin kopi, lalu lihat nanti.', interests: ['kopi', 'tanaman', 'daily life'] },
]

export const users: User[] = [
  ...originalUsers,
  { id: 'u-platform', name: 'Bayu Satria', username: 'bayuturundisini', avatar: '/media/demo/avatar-bayu.webp', bio: 'kalau nggak ada di rumah, mungkin lagi transit.', interests: ['kereta', 'kota', 'fotografi'] },
  { id: 'u-books', name: 'Tari Anjani', username: 'taribacabuku', avatar: '/media/demo/avatar-tari.webp', bio: 'pinjam tiga buku, selesai satu. terus pinjam lagi.', interests: ['buku', 'perjalanan', 'film'] },
]

const postCopy: Array<[string, string]> = [
  ['Kadang pengen ke coffee shop sendirian, bukan buat kerja atau ngapa-ngapain. Cuma pengen duduk aja.', 'daily'],
  ['Udah hampir setahun kerja di tempat sekarang, tapi masih suka ngerasa nggak cukup kompeten. Padahal feedback dari atasan baik-baik aja. Ada yang pernah ngalamin juga?', 'karier'],
  ['Kerja sambil kuliah ternyata capeknya bukan pas ngerjain tugas, tapi pas sadar weekend juga udah nggak bisa dipakai buat istirahat.', 'kuliah'],
  ['Akhirnya berhasil setup home server sendiri. Awalnya cuma mau bikin cloud storage, sekarang malah pengen self-host semua aplikasi wkwk.', 'teknologi'],
  ['Menurut kalian komunikasi setiap hari itu wajib nggak sih kalau lagi punya hubungan? Atau lebih penting kualitas ngobrolnya?', 'relasi'],
  ['Aku belum pernah cerita ini ke siapa-siapa. Belakangan ngerasa hidupku jalan di tempat, sementara teman-teman kelihatannya udah punya tujuan masing-masing.', 'cerita'],
  ['Baru mulai nyatet pengeluaran bulan ini. Ternyata jajan kecil yang biasanya nggak dipikirin kalau ditotal lumayan banget.', 'keuangan'],
  ['Niatnya tidur cepet, malah scrolling sampai jam 2. Besok paginya tetap nyalahin alarm.', 'daily'],
  ['Lagu apa yang akhir-akhir ini kalian puter terus tapi belum bosen?', 'musik'],
  ['Kalau punya waktu libur 3 hari, lebih pilih staycation, pulang kampung, jalan-jalan, atau tidur di rumah?', 'pertanyaan'],
  ['Tadi ibu nitip beli sesuatu, aku lupa apa. Sekarang beliau bilang “ya udah nanti aja” tapi nada suaranya bilang sebaliknya.', 'keluarga'],
  ['Ada rasa lega aneh waktu akhirnya bilang “aku belum sanggup” tanpa bikin alasan panjang.', 'cerita'],
  ['Meeting yang mestinya 15 menit berubah jadi 1 jam. Semua orang setuju dipersingkat, lalu lanjut bahas hal lain.', 'karier'],
  ['Kalian punya film comfort yang ditonton ulang tiap lagi capek? Punya aku masih film yang sama dari SMA.', 'film'],
  ['Hari ini berhasil masak tanpa buka tutorial tiap 30 detik. Progress kecil tetap progress.', 'daily'],
  ['Pengen pindah kota, tapi membayangkan harus mulai dari nol lagi bikin takut. Ada yang pernah ambil keputusan itu?', 'perjalanan'],
  ['Aku suka banget ketika teman inget detail kecil yang pernah kita ceritain berbulan-bulan lalu.', 'relasi'],
  ['Tips biar fokus pas belajar: taruh HP di kamar lain. Masalahnya sekarang aku bolak-balik cek HP.', 'kuliah'],
  ['Baru sadar sudah lama nggak ngobrol tanpa sambil lihat layar. Yuk sesekali ketemu dan benar-benar hadir.', 'daily'],
  ['Kalau lagi overthinking, kalian lebih terbantu ngobrol sama orang atau nulis dulu sendirian?', 'pertanyaan'],
  ['Pohon depan kos akhirnya berbunga. Nggak tahu kenapa kabar kecil ini bikin hari terasa lumayan.', 'daily'],
  ['Klien bilang “sedikit revisi” lalu kirim dokumen 14 halaman. Aku senyum, laptopku tidak.', 'karier'],
  ['Ada yang pernah berhenti dari sesuatu yang dulu diperjuangkan banget? Lagi belajar menerima kalau berubah pikiran itu boleh.', 'cerita'],
  ['Ternyata jalan pulang yang lebih jauh malah lebih cepat karena menghindari titik macet itu.', 'kota'],
  ['Minta rekomendasi buku yang bahas keluarga tapi nggak terlalu berat, ya.', 'buku'],
  ['Kopi buatan sendiri memang nggak selalu seenak kafe, tapi ritual bikinnya bikin pagi lebih pelan.', 'kopi'],
  ['Teman lama mengirim foto kita waktu kuliah. Lucu ya, dulu khawatir soal hal yang sekarang sudah nggak penting.', 'kenangan'],
  ['Nabung itu rasanya lebih gampang kalau ada tujuan spesifik. Sekarang targetku tiket pulang dan kasur baru.', 'keuangan'],
  ['Di kantor ada yang selalu ingat ulang tahun semua orang. Semoga hidupnya penuh hal baik.', 'karier'],
  ['Satu hal yang aku pelajari tahun ini: minta bantuan sebelum semuanya terasa darurat.', 'cerita'],
  ['Playlist untuk perjalanan malam: lagu yang bikin seolah hidup punya ending credit.', 'musik'],
  ['Ada yang merasa Senin justru lebih ringan daripada Minggu malam? Minggu sore kadang kebanyakan pikiran.', 'daily'],
  ['Foto ini diambil pas pulang tanpa rencana. Kadang kota kelihatan lebih ramah kalau kita nggak buru-buru.', 'fotografi'],
  ['Aku beli tanaman karena katanya mudah dirawat. Sekarang dia tumbuh lebih baik dari semua rencanaku.', 'daily'],
  ['Makin dewasa makin paham kenapa orang tua suka nyimpen kantong plastik di dalam kantong plastik.', 'keluarga'],
  ['Baru selesai presentasi yang aku takutin seminggu. Ternyata bagian paling susah memang sebelum mulai.', 'kuliah'],
  ['Tempat makan kecil dekat stasiun itu underrated banget. Supnya pas buat hari hujan.', 'kuliner'],
  ['Punya banyak teman itu menyenangkan, punya satu teman yang bisa diajak diam juga berharga.', 'relasi'],
  ['Buka laptop untuk kerja, malah beresin folder screenshot tahun 2022. Setidaknya sekarang rapi.', 'teknologi'],
  ['Suka lihat orang cerita proses belajar, bukan cuma hasil akhirnya. Rasanya lebih mungkin untuk ikut mulai.', 'komunitas'],
  ['Sedang coba jalan kaki 20 menit setelah makan malam. Kepala terasa lebih tenang dari yang kukira.', 'wellbeing'],
  ['Pulang kampung selalu bikin jam tidur dan jam makan berantakan, tapi hati rasanya penuh lagi.', 'keluarga'],
  ['Kalimat “kamu nggak harus jawab sekarang” adalah salah satu bentuk perhatian terbaik.', 'relasi'],
  ['Bikin prototype kecil untuk ide yang sudah lama disimpan. Belum bagus, tapi akhirnya ada bentuknya.', 'produk'],
  ['Lagi belajar menikmati hari biasa. Nggak harus ada pencapaian besar supaya harinya tetap berarti.', 'cerita'],
  ['Kalau hujan turun pas perjalanan pulang, playlist yang sama tiba-tiba terasa lebih bagus.', 'musik'],
  ['Ada rekomendasi tempat duduk sendiri yang enak di sekitar kampus? Bukan buat galau, cuma mau baca.', 'kuliah'],
  ['Pengeluaran paling worth it bulan ini ternyata bukan barang, tapi perjalanan singkat bareng teman.', 'keuangan'],
  ['Boleh juga ya bertumbuh pelan-pelan, tanpa harus mengumumkan setiap langkah ke semua orang.', 'cerita'],
  ['Mau mulai lagi hobi menggambar yang lama ditinggal. Kertas pertama masih kosong, tapi setidaknya pensilnya sudah dipegang.', 'hobi'],
]

const replyCopy = [
  'Relate banget, apalagi kalau udah masuk Minggu sore.',
  'Aku juga pernah di fase itu. Pelan-pelan ya.',
  'Wkwk akhirnya ada yang ngomongin ini.',
  'Kayaknya tergantung orangnya juga deh.',
  'Ini persis yang lagi aku pikirin belakangan.',
  'Makasih udah cerita. Semoga harimu sedikit lebih ringan.',
  'Setuju, kadang yang dibutuhkan cuma didengerin dulu.',
  'Aku save dulu, pengen baca lagi nanti.',
  'Boleh spill tempatnya? Lagi butuh rekomendasi juga.',
  'Jangan lupa istirahat, ya. Nggak harus beres semua hari ini.',
]

const seededReplies = (postIndex: number): Reply[] => Array.from({ length: 2 + (postIndex % 3) }, (_, replyIndex) => ({
  id: 'r-' + postIndex + '-' + replyIndex,
  userId: originalUsers[(postIndex + replyIndex + 2) % originalUsers.length].id,
  content: replyCopy[(postIndex + replyIndex) % replyCopy.length],
  createdAt: (replyIndex + 2) + 'j',
  likes: (postIndex * 3 + replyIndex * 2) % 17,
}))

export function addDemoThread(posts: Post[]): Post[] {
  const examples: Reply[] = [
    { id: 'r-demo-coffee-1', parentId: 'r-0-0', userId: 'u-3', content: 'Iya, aku biasanya pilih meja dekat jendela. Bisa duduk lama sambil lihat jalan.', createdAt: 'baru saja', likes: 4 },
    { id: 'r-demo-coffee-2', parentId: 'r-demo-coffee-1', userId: 'u-4', content: 'Meja dekat jendela itu favoritku juga. Apalagi kalau hujan.', createdAt: 'baru saja', likes: 2 },
  ]
  return posts.map(post => {
    if (post.id !== 'p-1' || !post.replies.some(reply => reply.id === 'r-0-0')) return post
    const missing = examples.filter(example => !post.replies.some(reply => reply.id === example.id))
    if (!missing.length && post.musicId) return post
    return { ...post, musicId: post.musicId || 'lampu-kota', replies: [...post.replies, ...missing], replyCount: post.replyCount + missing.length }
  })
}

export const seedPosts: Post[] = postCopy.map(([content, topic], index) => ({
  id: 'p-' + (index + 1),
  userId: [7, 24, 43].includes(index) ? currentUserId : originalUsers[(index * 7 + 1) % (originalUsers.length - 1) + 1].id,
  createdAt: index < 5 ? (index + 2) + 'm' : index < 17 ? (index - 3) + 'j' : (index - 12) + 'j',
  content,
  topic,
  communityId: index % 4 === 0 ? ['c-cerita', 'c-karier', 'c-kuliah', 'c-film'][Math.floor(index / 4) % 4] : undefined,
  likes: (index * 13 + 7) % 238,
  replyCount: 2 + (index % 9),
  reposts: (index * 5 + 2) % 42,
  liked: false,
  reposted: false,
  bookmarked: false,
  anonymous: index === 5 || index === 22,
  media: index === 0 ? '/media/kopi-filter.jpg' : index === 32 ? '/media/lanskap-pagi.jpg' : index === 36 ? '/media/lanskap-sore.jpg' : undefined,
  mediaAlt: index === 0 ? 'Barista menuang air dari ketel ke penyaring kopi' : 'Suasana sore yang tenang',
  poll: index === 9 ? { question: 'Kalau libur 3 hari, kamu pilih apa?', options: [{ id: 'o1', label: 'Staycation', votes: 34 }, { id: 'o2', label: 'Pulang kampung', votes: 28 }, { id: 'o3', label: 'Jalan-jalan', votes: 51 }, { id: 'o4', label: 'Tidur di rumah', votes: 67 }], closesAt: '1 hari lagi' } : undefined,
  replies: seededReplies(index),
}))

export const communities: Community[] = [
  { id: 'c-cerita', name: 'Ruang Cerita', slug: 'ruangcerita', description: 'Cerita kecil, pikiran yang lama disimpan, dan hal-hal yang terasa lebih ringan setelah dibagikan.', members: 12840, postsToday: 82, topic: 'cerita', icon: 'message', color: 'coral', cover: 'motif-orbit' },
  { id: 'c-karier', name: 'Kerja & Arah', slug: 'kerjadanarah', description: 'Ngobrol soal kerja, ragu, pindah jalur, dan mencari cara hidup yang tetap terasa milik sendiri.', members: 9460, postsToday: 46, topic: 'karier', icon: 'briefcase', color: 'blue', cover: 'motif-lines' },
  { id: 'c-kuliah', name: 'Kehidupan Kampus', slug: 'kampus', description: 'Tempat singgah untuk cerita kuliah, tugas, organisasi, dan hidup di sela-sela semuanya.', members: 21300, postsToday: 103, topic: 'kuliah', icon: 'graduation', color: 'green', cover: 'motif-grid' },
  { id: 'c-film', name: 'Setelah Film', slug: 'setelahfilm', description: 'Film, serial, ending yang bikin diam lama, dan rekomendasi yang kepikiran terus.', members: 6870, postsToday: 28, topic: 'film', icon: 'clapperboard', color: 'purple', cover: 'motif-frame' },
  { id: 'c-relasi', name: 'Tentang Kita', slug: 'tentangkita', description: 'Pertemanan, keluarga, hubungan, dan cara kita mencoba saling memahami.', members: 16200, postsToday: 67, topic: 'relasi', icon: 'heart', color: 'rose', cover: 'motif-orbit' },
  { id: 'c-kopi', name: 'Meja Dekat Jendela', slug: 'mejajendela', description: 'Kopi, tempat kecil yang nyaman, dan obrolan yang tidak perlu cepat selesai.', members: 5320, postsToday: 31, topic: 'kopi', icon: 'coffee', color: 'coffee', cover: 'motif-sun' },
  { id: 'c-teknologi', name: 'Teknologi Sehari-hari', slug: 'teksehari', description: 'Bahas teknologi dengan bahasa yang manusiawi, dari gadget sampai proyek iseng.', members: 11800, postsToday: 53, topic: 'teknologi', icon: 'cpu', color: 'slate', cover: 'motif-grid' },
  { id: 'c-keuangan', name: 'Uang Tanpa Malu', slug: 'uangtanpamalu', description: 'Belajar mengatur uang tanpa menghakimi perjalanan orang lain.', members: 7820, postsToday: 35, topic: 'keuangan', icon: 'wallet', color: 'sand', cover: 'motif-lines' },
  { id: 'c-musik', name: 'Putar Lagi', slug: 'putarlagi', description: 'Lagu yang menemani, gigs kecil, album baru, dan playlist untuk berbagai suasana.', members: 10450, postsToday: 48, topic: 'musik', icon: 'music', color: 'lilac', cover: 'motif-waves' },
  { id: 'c-jalan', name: 'Jalan Pulang', slug: 'jalanpulang', description: 'Sudut kota, perjalanan singkat, jalan kaki, dan tempat yang layak dikunjungi lagi.', members: 5980, postsToday: 26, topic: 'perjalanan', icon: 'map', color: 'sky', cover: 'motif-waves' },
]

export const trendingTopics = [
  { tag: 'kerja pertama', posts: '2,4 rb', note: 'Banyak yang sedang cerita soal awal karier' },
  { tag: 'Minggu malam', posts: '1,8 rb', note: 'Obrolan yang selalu kembali tiap pekan' },
  { tag: 'film comfort', posts: '986', note: 'Rekomendasi tontonan untuk hari panjang' },
  { tag: 'hidup pelan-pelan', posts: '742', note: 'Tidak semua hal harus dikejar sekaligus' },
  { tag: 'pulang kampung', posts: '621', note: 'Cerita perjalanan dan rumah' },
  { tag: 'teman dewasa', posts: '588', note: 'Cara menjaga pertemanan setelah sibuk' },
  { tag: 'kopi sore', posts: '516', note: 'Tempat baru dan ritual kecil' },
  { tag: 'gaji pertama', posts: '463', note: 'Banyak cerita jujur dari teman-teman' },
  { tag: 'belajar bilang tidak', posts: '407', note: 'Batasan yang sedang dipelajari bersama' },
  { tag: 'lagu perjalanan', posts: '355', note: 'Playlist untuk perjalanan pulang' },
  { tag: 'kos pertama', posts: '327', note: 'Cerita dari hidup mandiri' },
  { tag: 'revisi kecil', posts: '290', note: 'Bahasa kantor yang punya arti lain' },
  { tag: 'buku yang tinggal', posts: '246', note: 'Kalimat yang masih diingat' },
  { tag: 'weekend sederhana', posts: '208', note: 'Rencana tanpa banyak agenda' },
  { tag: 'hal kecil hari ini', posts: '174', note: 'Satu kabar baik dari keseharian' },
]

export const seedActivity: ActivityItem[] = [
  { id: 'a-1', type: 'like', actorId: 'u-1', postId: 'p-1', createdAt: '2m', read: false },
  { id: 'a-2', type: 'reply', actorId: 'u-5', postId: 'p-2', text: 'Aku pernah ngerasa begitu juga. Semoga kamu bisa lebih percaya sama hasil kerjamu.', createdAt: '18m', read: false },
  { id: 'a-3', type: 'follow', actorId: 'u-8', createdAt: '1j', read: false },
  { id: 'a-4', type: 'repost', actorId: 'u-3', postId: 'p-7', createdAt: '2j', read: true },
  { id: 'a-5', type: 'mention', actorId: 'u-10', postId: 'p-9', text: 'kamu wajib coba playlist ini deh', createdAt: '3j', read: true },
  { id: 'a-6', type: 'community', actorId: 'u-14', text: 'mengundangmu ke Tentang Kita', createdAt: '5j', read: true },
  { id: 'a-7', type: 'like', actorId: 'u-2', postId: 'p-12', createdAt: '6j', read: true },
  { id: 'a-8', type: 'reply', actorId: 'u-7', postId: 'p-15', text: 'ritual kecil kayak gini yang bikin hari enak.', createdAt: '8j', read: true },
  { id: 'a-9', type: 'like', actorId: 'u-12', postId: 'p-18', createdAt: '10j', read: true },
  { id: 'a-10', type: 'follow', actorId: 'u-20', createdAt: '1h', read: true },
  { id: 'a-11', type: 'repost', actorId: 'u-6', postId: 'p-21', createdAt: '1h', read: true },
  { id: 'a-12', type: 'like', actorId: 'u-16', postId: 'p-23', createdAt: '1h', read: true },
  { id: 'a-13', type: 'reply', actorId: 'u-17', postId: 'p-26', text: 'nah ini resepnya gampang kok, nanti aku kirim.', createdAt: '1h', read: true },
  { id: 'a-14', type: 'like', actorId: 'u-22', postId: 'p-30', createdAt: '2h', read: true },
  { id: 'a-15', type: 'community', actorId: 'u-11', text: 'membagikan cerita baru di Ruang Cerita', createdAt: '2h', read: true },
  { id: 'a-16', type: 'follow', actorId: 'u-24', createdAt: '3h', read: true },
  { id: 'a-17', type: 'mention', actorId: 'u-9', postId: 'p-34', text: 'makasih sudah mulai obrolannya!', createdAt: '4h', read: true },
  { id: 'a-18', type: 'like', actorId: 'u-19', postId: 'p-39', createdAt: '6h', read: true },
  { id: 'a-19', type: 'reply', actorId: 'u-4', postId: 'p-41', text: 'setuju, jalur pulang kadang memang punya ceritanya sendiri.', createdAt: '1h', read: true },
  { id: 'a-20', type: 'like', actorId: 'u-13', postId: 'p-47', createdAt: '1h', read: true },
]

export const seedConversations: Conversation[] = users.slice(1, 9).map((user, index) => ({
  id: 'dm-' + user.id,
  participantId: user.id,
  unread: index === 0 || index === 4 ? 1 : 0,
  messages: [
    ...(index === 2 ? [{ id: 'm-' + index + '-0', senderId: currentUserId, text: 'Wah boleh, aku simpan dulu tempatnya ya.', createdAt: '1j', read: true }] : []),
    { id: 'm-' + index + '-1', senderId: user.id, text: ['Eh makasih sudah share ceritanya kemarin. Kepikiran sampai sekarang.', 'Kamu jadi nonton film yang aku rekomendasiin?', 'Ada tempat kopi baru dekat stasiun, kayaknya kamu bakal suka.', 'Semoga presentasinya lancar ya hari ini!', 'Playlist-nya sudah aku kirim. Coba lagu nomor 4.', 'Kapan-kapan kita jalan sore yuk.', 'Boleh tanya soal setup servernya?', 'Aku baru nemu buku yang kemarin kamu cari.'][index], createdAt: (index + 3) + 'm', read: index > 0 },
  ],
}))

const conversationHistory: Record<string, [incoming: string, outgoing: string]> = {
  'dm-u-1': ['Aku baru lihat cerita langit sore kamu. Kamu pulang naik MRT lagi nggak minggu ini?', 'Iya, biasanya turun di Bundaran HI dulu. Kalau pas jam pulang kantor aku tunggu kereta berikutnya.'],
  'dm-u-2': ['Kalau Sabtu hujan, coba nonton Cek Toko Sebelah. Aku baru nonton lagi bareng kakakku.', 'Kemarin baru masukin ke watchlist. Ada tontonan pendek juga nggak buat di kereta?'],
  'dm-u-3': ['Cikini hari Sabtu? Aku mau balikin buku, habis itu mampir ngopi.', 'Wah boleh, aku simpan dulu tempatnya ya.'],
  'dm-u-4': ['Besok kamu presentasi jam berapa?', 'Jam sembilan. Aku cuma butuh tips biar nggak ngomong ke layar doang.'],
  'dm-u-5': ['Kamu jadi mau playlist buat perjalanan pulang?', 'Mau. Yang enak didenger sambil duduk dekat jendela, kalau bisa.'],
}

export function addDemoConversationHistory(conversations: Conversation[]): Conversation[] {
  return conversations.map(conversation => {
    const history = conversationHistory[conversation.id]
    const firstId = conversation.id + '-demo-history-1'
    if (!history || !conversation.messages.some(message => /^m-\d+-1$/.test(message.id)) ||
      conversation.messages.some(message => message.id === firstId)) return conversation

    const previousMessages = [
      { id: firstId, senderId: conversation.participantId, text: history[0], createdAt: '3j', read: true },
      { id: conversation.id + '-demo-history-2', senderId: currentUserId, text: history[1], createdAt: '2j', read: true },
    ]
    // The original coffee conversation already has this outgoing message.
    if (conversation.id === 'dm-u-3' && conversation.messages.some(message => message.id === 'm-2-0')) {
      previousMessages.pop()
    }
    return { ...conversation, messages: [...previousMessages, ...conversation.messages] }
  })
}

export const suggestedUserIds = ['u-books', 'u-platform', 'u-3', 'u-9', 'u-14', 'u-17', 'u-21']

export const communityPostCount = (posts: Post[], communityId: string) => posts.filter((post) => post.communityId === communityId).length
