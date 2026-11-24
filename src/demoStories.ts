import type { Post, Reply } from './types'

type DemoReply = [author: string, text: string, parent?: number]
type DemoStory = {
  slug: string
  author: string
  age: string
  topic: string
  community?: string
  text: string
  reactions: [likes: number, reposts: number]
  replies: DemoReply[]
  image?: [file: string, description: string]
  musicId?: string
}

const stories: DemoStory[] = [
  {
    slug: 'peron', author: 'u-platform', age: '3m', topic: 'jalan pulang', community: 'c-jalan',
    text: 'Turun di Bundaran HI buat beli payung. Pas keluar stasiun hujannya udah berhenti. Jadi sekarang gue punya tiga payung di kos dan nggak ada satu pun di tas.',
    image: ['/media/demo/mrt-bundaran-hi.webp', 'Peron MRT Bundaran HI dengan pintu pembatas dan papan arah'],
    reactions: [83, 6], replies: [
      ['u-23', 'Pola gue kebalik. Bawa payung terus, sekalinya ditinggal malah hujan dari kantor sampai rumah.'],
      ['u-platform', 'Besok gue taruh satu di laci kantor. Tolong ingetin kalau gue lupa lagi.', 0],
      ['u-12', 'Gue sudah sampai tahap beli jas hujan plastik di minimarket. Masih ada di laci, sudah dua bulan.'],
    ],
  },
  {
    slug: 'kerja-pertama', author: 'u-9', age: '4m', topic: 'kerja pertama', community: 'c-karier',
    text: 'Minggu pertama kerja aku nyatet semua istilah yang nggak paham di Notes. Hari Jumat baru sadar “Mbak PO” itu nama orang yang harus kuhubungi, bukan nama aplikasinya.',
    reactions: [47, 3], replies: [
      ['u-2', 'Di tempatku nama proyeknya nama buah. Minggu pertama gue kira mereka lagi pesen jus.'],
      ['u-9', 'Tolong jangan bilang ada proyek Durian, aku nggak kuat.', 0],
      ['u-21', 'Catetan begitu kepake banget buat orang yang masuk sesudah kamu. Aku dulu malah dikasih satu dokumen isi singkatan doang.'],
    ],
  },
  {
    slug: 'rak-jendela', author: 'u-books', age: '7m', topic: 'buku', community: 'c-cerita',
    text: 'Mampir ke perpus Cikini niatnya cari satu buku. Malah baca dua bab dari buku yang ketemu di rak sebelah. Ada yang punya rekomendasi bacaan tipis buat di kereta? Yang bisa selesai sebelum bolak-balik Bogor tiga kali.',
    image: ['/media/demo/perpustakaan-cikini.webp', 'Interior Perpustakaan Jakarta di Cikini dengan susunan rak buku bertingkat'],
    reactions: [35, 2], replies: [
      ['u-11', 'Coba kumpulan cerpen Robohnya Surau Kami. Enak dibaca satu cerita sekali jalan.'],
      ['u-books', 'Nah ini cocok, aku sering putus baca pas harus pindah kereta. Makasih!', 0],
      ['u-3', 'Kamu bakal hemat waktu kalau jangan lewat rak sebelah lagi 😭'],
    ],
  },
  {
    slug: 'kartu-parkir', author: 'u-6', age: '11m', topic: 'revisi kecil', community: 'c-karier',
    text: 'Di grup kantor ada yang nanya “kartu parkir dengan gantungan bebek punya siapa?” Tiga menit kemudian atasan gue reply “saya”. Senin depan gue berani bawa kotak makan Hello Kitty.',
    reactions: [126, 9], replies: [
      ['u-15', 'Bawa aja. Di kantor gue yang galak soal deadline justru punya mousepad bentuk roti.'],
      ['u-6', 'Kalau kotak makannya hilang gue tag beliau duluan.', 0],
    ],
  },
  {
    slug: 'bakso-hujan', author: 'u-17', age: '14m', topic: 'kuliner', community: 'c-kopi',
    text: 'Tim bakso pakai bihun, pakai mi kuning, atau langsung dua-duanya? Dari kecil gue pesen dua-duanya biar nggak perlu milih. Hari ini baru sadar ternyata bokap juga selalu pesen begitu.',
    image: ['/media/demo/bakso-bihun.webp', 'Semangkuk bakso dengan mi, tauge, dan daun bawang'],
    reactions: [58, 5], replies: [
      ['u-7', 'Bihun. Mi kuningnya aku tuker sama tahu punya adik. Kontrak ini sudah berjalan 17 tahun.'],
      ['u-17', 'Kalian udah lebih rapi daripada sistem langganan warung gue.', 0],
      ['u-19', 'Kalau warungnya punya bakso goreng, itu dulu yang kuhabisin sebelum kena kuah.'],
    ],
  },
  {
    slug: 'kursi-kosong', author: 'u-5', age: '18m', topic: 'teman dewasa', community: 'c-relasi',
    text: 'Temen SMA ngajak makan lewat chat: “Sabtu depan jam 12, di tempat biasa. Kalau bisa datang.” Nggak ada polling jam, nggak ada 38 chat “terserah”. Kami berempat akhirnya ketemu lagi setelah setahun.',
    reactions: [74, 8], replies: [
      ['u-14', 'Ini cara grup kami bisa jalan juga. Yang sempat datang dulu, yang nggak sempat ikut bulan depan.'],
      ['u-5', 'Dulu tiap ada yang nggak bisa kami batal semua. Ujungnya foto grup terakhir masih pakai seragam.', 0],
    ],
  },
  {
    slug: 'langit-pulang', author: 'u-me', age: '21m', topic: 'jalan pulang', community: 'c-jalan',
    text: 'Biasanya aku buru-buru nyebrang sebelum lampu merah. Sore ini sengaja nunggu sekali lagi buat lihat langit. Keretanya tetap kekejar kok.',
    image: ['/media/demo/langit-jakarta.webp', 'Langit Jakarta menjelang matahari terbenam'], musicId: 'lampu-kota',
    reactions: [91, 7], replies: [
      ['u-16', 'Aku suka warna biru yang masih nyisa di atas gedung. Ini warna yang nggak pernah berhasil kutangkap pakai kamera HP.'],
      ['u-me', 'Kalau awannya lagi bagus biasanya aku malah keburu buka kamera depan wkwk.', 0],
      ['u-23', 'Di jalur pulangku langitnya baru kelihatan setelah keluar terowongan. Selalu refleks lihat jam.'],
    ],
  },
  {
    slug: 'film-sabtu', author: 'u-3', age: '25m', topic: 'film comfort', community: 'c-film',
    text: 'Nonton ulang Cek Toko Sebelah sama ibu. Dulu aku fokus ke anaknya, sekarang kami malah debat soal siapa yang paling pantas pegang toko. Ibu bikin daftar pro-kontra di kertas belanja.',
    reactions: [37, 4], replies: [
      ['u-4', 'Dulu aku kira mau nonton komedi toko kelontong. Keluar bioskop malah langsung nelpon bapak.'],
      ['u-8', 'Aku perlu lihat daftar pro-kontranya. Ini lebih niat dari diskusi film di kampus.'],
      ['u-3', 'Nomor satu di daftar ibu: siapa yang datang pagi tanpa dibangunin.', 1],
    ],
  },
  {
    slug: 'manual-kopi', author: 'u-12', age: '29m', topic: 'kopi sore', community: 'c-kopi',
    text: 'Akhirnya ada timbangan kopi. Air kutakar, biji kutimbang, waktu kucatat. Kata bapak: “Lumayan, tapi kopi warung depan lebih manis.” Ya Pak, itu karena di sana dikasih gula.',
    image: ['/media/kopi-filter.jpg', 'Air panas dituangkan dari ketel ke penyaring kopi'],
    reactions: [54, 4], replies: [
      ['u-2', 'Bapak gue minta kopi susu, gue jelasin rasio, dia ambil susu kental manis sendiri. Selesai debat.'],
      ['u-12', 'Bapak-bapak sudah menemukan jalan paling singkat.', 0],
    ],
  },
  {
    slug: 'kos-dan-rumah', author: 'u-15', age: '34m', topic: 'kos pertama', community: 'c-kuliah',
    text: 'Hari pertama ngekos ibu kirim foto meteran listrik, foto tempat beli galon, sama foto kucing di rumah. Yang dua pertama aku simpan di Notes. Yang terakhir jadi wallpaper.',
    reactions: [63, 4], replies: [
      ['u-10', 'Aku tiap pulang ditanya kapan balik lagi, yang dimaksud ibu ternyata kapan kucingku kujemput.'],
      ['u-15', 'Kucingku sekarang tidur di bantal yang kutinggal. Kayaknya dia malah senang aku pindah.', 0],
    ],
  },
  {
    slug: 'anggaran-ojek', author: 'u-1', age: '38m', topic: 'gaji pertama', community: 'c-keuangan',
    text: 'Kategori “ojek karena kesiangan” bulan ini hampir nyusul belanja dapur. Akhirnya aku masukin alarm kedua sebagai strategi keuangan.',
    reactions: [35, 1], replies: [
      ['u-9', 'Kategoriku “ongkir karena lupa bawa makan”. Yang lucu, bekalnya tetap kutemukan utuh di kulkas pas pulang.'],
      ['u-1', 'Aku pernah bawa kotak bekalnya doang. Nasinya masih di rice cooker.', 0],
    ],
  },
  {
    slug: 'lagu-ujung', author: 'u-13', age: '43m', topic: 'lagu perjalanan', community: 'c-musik',
    text: 'Kalian juga suka muter satu lagu sepanjang perjalanan? Ada satu lagu yang kalau kudengar sekarang, langsung kebayang halte tempat dulu nunggu bus tiap pulang magang.',
    musicId: 'hujan-di-jendela', reactions: [29, 2], replies: [
      ['u-5', 'Ada. Intro lagunya belum sampai vokal, aku sudah ingat persis bau jas hujan di jok motor.'],
      ['u-13', 'Nah itu. Yang kuingat malah suara pedagang roti di seberang halte.', 0],
    ],
  },
  {
    slug: 'satu-colokan', author: 'u-2', age: '48m', topic: 'teknologi', community: 'c-teknologi',
    text: 'Beresin kabel meja sukses. Tinggal satu kabel kelihatan. Ternyata itu colokan monitor yang dari tadi kucari.',
    reactions: [18, 2], replies: [
      ['u-21', 'Gue pernah labelin semua kabel pakai selotip, habis itu semua labelnya kutulis “USB”.'],
      ['u-2', 'Langkah berikutnya: labelin selotipnya.', 0],
    ],
  },
  {
    slug: 'toko-dulu', author: 'u-10', age: '53m', topic: 'pulang kampung', community: 'c-cerita',
    text: 'Pulang minggu ini, baru tahu toko alat tulis langganan SD sekarang jadi laundry. Orangnya masih sama. Begitu aku masuk beli map, beliau bilang, “Kamu masih cari yang warna biru?”',
    reactions: [42, 3], replies: [
      ['u-22', 'Yang bikin kangen kadang justru orang yang ingat kebiasaan kecil kita begitu.'],
      ['u-10', 'Aku sempat bengong sampai ditawarin plastik laundry buat jagain mapnya.', 0],
    ],
  },
]

export const featuredDemoPosts: Post[] = stories.map(story => {
  const id = 'p-demo-' + story.slug
  const replies: Reply[] = story.replies.map(([userId, content, parent], index) => ({
    id: id + '-r' + index,
    parentId: parent === undefined ? undefined : id + '-r' + parent,
    userId,
    content,
    createdAt: index < 2 ? (2 - index) + 'm' : 'baru saja',
    likes: index === 0 ? 5 : index === 1 ? 2 : 0,
  }))
  return {
    id, userId: story.author, createdAt: story.age, topic: story.topic, communityId: story.community,
    content: story.text, likes: story.reactions[0], reposts: story.reactions[1], replyCount: replies.length,
    liked: false, bookmarked: false, reposted: false, replies,
    media: story.image?.[0], mediaAlt: story.image?.[1], musicId: story.musicId,
  }
})

export function addFeaturedDemoPosts(posts: Post[]): Post[] {
  const savedIds = new Set(posts.map(post => post.id))
  const additions = featuredDemoPosts.filter(post => !savedIds.has(post.id))
  const firstSeed = posts.findIndex(post => /^p-\d+$/.test(post.id))
  const insertAt = firstSeed === -1 ? posts.length : firstSeed
  return [...posts.slice(0, insertAt), ...additions, ...posts.slice(insertAt)]
}
