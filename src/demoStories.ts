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
    text: 'tadi turun di bundaran hi niatnya beli payung karena dari kantor ujan deres. pas keluar stasiun malah udah reda 😭 payung di kos ada 3, giliran dibutuhin ga ada yg kebawa',
    image: ['/media/demo/mrt-bundaran-hi.webp', 'Peron MRT Bundaran HI dengan pintu pembatas dan papan arah'],
    reactions: [83, 6], replies: [
      ['u-23', 'wkwk aku punya payung lipat yg selalu ada di tas. begitu hujan malah rusak pas dibuka.'],
      ['u-platform', 'ini alasan gue suka nunda beli payung baru, padahal tiap minggu ngomel soal ujan 😭', 0],
      ['u-12', 'beli jas hujan sekali terus lupa naruh dimana, relate banget'],
    ],
  },
  {
    slug: 'kerja-pertama', author: 'u-9', age: '4m', topic: 'kerja pertama', community: 'c-karier',
    text: 'minggu pertama kerja banyak bgt istilah yg aku ga ngerti tapi pura2 ngerti dulu 😭 kemarin baru tau PO itu orang, kirain nama sistemnya',
    reactions: [47, 3], replies: [
      ['u-2', 'hari pertama aku disuruh cek staging. aku malah nanya staging yg mana 😭'],
      ['u-9', 'wkwk gapapa kan baru masuk, sekarang udah agak paham lah ya', 0],
      ['u-21', 'aku udah 2 tahun kerja masih suka nanya kepanjangannya apa. mending nanya daripada salah nangkep'],
    ],
  },
  {
    slug: 'rak-jendela', author: 'u-books', age: '7m', topic: 'buku', community: 'c-cerita',
    text: 'ada rekomendasi buku yg enak dibaca di kereta ga? yg ga terlalu tebel yaa, aku baca 10 menit terus ketiduran biasanya 🥲',
    image: ['/media/demo/perpustakaan-cikini.webp', 'Interior Perpustakaan Jakarta di Cikini dengan susunan rak buku bertingkat'],
    reactions: [35, 2], replies: [
      ['u-11', 'aku suka filosofi teras, babnya pendek2 jadi gampang lanjut lagi kalau keburu turun'],
      ['u-books', 'noted yaa, makasih! semoga kali ini bukunya ga cuma jadi penghuni tas wkwk', 0],
      ['u-3', 'bawa buku tipis aja tetap yg bikin ngantuk itu goyangan keretanya 😭'],
    ],
  },
  {
    slug: 'kartu-parkir', author: 'u-6', age: '11m', topic: 'revisi kecil', community: 'c-karier',
    text: 'atasan di kantor ternyata pake gantungan kunci bebek yg bunyi kwek kwek 😭 dari kemarin kukira punya anaknya, ternyata punya beliau sendiri. jadi pengen bawa bekal pake kotak hello kitty',
    reactions: [126, 9], replies: [
      ['u-15', 'bawa ajaa, di kantor lama aku ada bapak2 pake tumbler gambar cinnamoroll wkwk'],
      ['u-6', 'fix senin kita adu lucu bekal 😭', 0],
    ],
  },
  {
    slug: 'bakso-hujan', author: 'u-17', age: '14m', topic: 'kuliner', community: 'c-kopi',
    text: 'bakso enaknya pake bihun apa mie kuning? aku dari kecil selalu pesen dua2nya, kata ibu kebanyakan maunya 😭 tapi kalo pilih salah satu tuh rasanya ada yg kurang',
    image: ['/media/demo/bakso-bihun.webp', 'Semangkuk bakso dengan mi, tauge, dan daun bawang'],
    reactions: [58, 5], replies: [
      ['u-7', 'mie kuning dong, bihun bikin aku laper lagi sejam kemudian wkwk'],
      ['u-17', 'tim dua2nya dari duluu, akhirnya ada yg ngerti 😭', 0],
      ['u-19', 'kalo ada bakso goreng tambah itu juga ya kak'],
    ],
  },
  {
    slug: 'kursi-kosong', author: 'u-5', age: '18m', topic: 'teman dewasa', community: 'c-relasi',
    text: 'akhirnya ketemu temen sma lagi setelah lama banget ga kumpul. awalnya cuma janjian berempat, tau2 hampir semua dateng 🥹 ngobrol dari jam 12 tau2 udah sore aja',
    reactions: [74, 8], replies: [
      ['u-14', 'seneng banget bacanya, aku kangen temen sma tapi bingung mulai ngajak ngobrol lagi dari mana'],
      ['u-5', 'chat ajaa, kemarin aku juga gitu. agak awkward bentar terus abis itu rame sendiri wkwk', 0],
    ],
  },
  {
    slug: 'langit-pulang', author: 'u-me', age: '21m', topic: 'jalan pulang', community: 'c-jalan',
    text: 'sengaja nunggu lampu merah 1x lagi tadi buat foto langitnya. agak malu sih berdiri sendiri sambil motret tapi bagus bgt warnanya sore ini 🥹',
    image: ['/media/demo/langit-jakarta.webp', 'Langit Jakarta menjelang matahari terbenam'], musicId: 'lampu-kota',
    reactions: [91, 7], replies: [
      ['u-16', 'iyaa di foto emang suka beda ya, aslinya jauh lebih cakep'],
      ['u-me', 'bener, kameraku malah bikin langitnya pucet 😭', 0],
      ['u-23', 'aku juga suka cari langit pas pulang. lumayan bikin lupa macet bentar'],
    ],
  },
  {
    slug: 'film-sabtu', author: 'u-3', age: '25m', topic: 'film comfort', community: 'c-film',
    text: 'nonton cek toko sebelah sama ibu tadi. udah berkali2 nonton tp ibu tetep nangis di bagian yg sama, terus abis itu bilang "udah ah jangan pilih film sedih lagi" 😭',
    reactions: [37, 4], replies: [
      ['u-4', 'filmnya emang bikin keinget orang rumah ya 🥲'],
      ['u-8', 'aku nonton sendirian di kos malah ikutan nangis wkwk'],
      ['u-3', 'ibuku tiap nonton film yg sama juga bilang "ini terakhir ya" terus minggu depan diputer lagi 😭', 1],
    ],
  },
  {
    slug: 'manual-kopi', author: 'u-12', age: '29m', topic: 'kopi sore', community: 'c-kopi',
    text: 'beli alat kopi manual biar bisa bikin sendiri di rumah. udah ngikutin resep, nimbang kopi, timer segala macem. bapak nyobain terus bilang "kopi depan lebih enak" ya pak itu pake gula aren 😭',
    image: ['/media/kopi-filter.jpg', 'Air panas dituangkan dari ketel ke penyaring kopi'],
    reactions: [54, 4], replies: [
      ['u-2', 'wkwk bapak2 emang ga peduli teknik yg penting rasanya cocok'],
      ['u-12', 'besok kubikinin pake gula aja deh biar ga dibandingin terus 😭', 0],
    ],
  },
  {
    slug: 'kos-dan-rumah', author: 'u-15', age: '34m', topic: 'kos pertama', community: 'c-kuliah',
    text: 'baru ngekos 2 minggu, tiap malem ibu selalu kirim foto kucing di rumah. katanya kucingnya nyariin aku, padahal kayaknya ibu yg kangen duluan 😭',
    reactions: [63, 4], replies: [
      ['u-10', 'wkwk ibuku juga gitu, tiap video call yg ditanyain kucingnya dulu baru aku'],
      ['u-15', 'kangen rumah tuh ternyata kangen kucing juga yaa', 0],
    ],
  },
  {
    slug: 'anggaran-ojek', author: 'u-1', age: '38m', topic: 'gaji pertama', community: 'c-keuangan',
    text: 'baru cek pengeluaran bulan ini... ternyata paling banyak kepake buat ojol gara2 bangun kesiangan 😭 mulai besok alarmnya aku taro jauh dari kasur',
    reactions: [35, 1], replies: [
      ['u-9', 'pernah bawa bekal tapi pas makan siang baru sadar nasinya ketinggalan di rumah 😭'],
      ['u-1', 'plis ini aku minggu lalu wkwk akhirnya beli nasi lagi', 0],
    ],
  },
  {
    slug: 'lagu-ujung', author: 'u-13', age: '43m', topic: 'lagu perjalanan', community: 'c-musik',
    text: 'ada lagu yg tiap denger langsung inget halte bus deket tempat magang dulu. padahal udah lama bgt ga lewat sana, tapi masih inget nunggu sendirian sambil kehujanan wkwk',
    musicId: 'hujan-di-jendela', reactions: [29, 2], replies: [
      ['u-5', 'iyaa kadang lagu tuh nyimpen suasana sama tempatnya juga ya'],
      ['u-13', 'bener bgt, begitu intro mulai langsung kebayang lagi suasananya', 0],
    ],
  },
  {
    slug: 'satu-colokan', author: 'u-2', age: '48m', topic: 'teknologi', community: 'c-teknologi',
    text: 'ngerapiin kabel meja malah bikin monitor mati, ternyata kabel yg kucari dari tadi aku masukin ke kotak kabel 😭 cape sendiri',
    reactions: [18, 2], replies: [
      ['u-21', 'aku juga pernah cabut kabel satu2 biar tau punya apa. pas selesai lupa cara masangnya lagi'],
      ['u-2', 'wkwk harusnya difoto dulu ya sebelum dibongkar', 0],
    ],
  },
  {
    slug: 'toko-dulu', author: 'u-10', age: '53m', topic: 'pulang kampung', community: 'c-cerita',
    text: 'pulang kampung tadi mampir ke toko alat tulis yg dulu sering aku datengin. sekarang udah jadi laundry tapi ibu yg punya masih inget aku dulu suka beli map biru 🥲',
    reactions: [42, 3], replies: [
      ['u-22', 'duh yg gini bikin hati anget banget ya 🥹'],
      ['u-10', 'iya kaget masih diinget padahal terakhir kesana kayaknya pas sma', 0],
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

export function addFeaturedDemoPosts(posts: Post[], seedPosts: Post[], currentUserId: string): Post[] {
  const canonicalPosts = [...featuredDemoPosts, ...seedPosts]
  const canonicalIds = new Set(canonicalPosts.map(post => post.id))
  const savedById = new Map(posts.map(post => [post.id, post]))
  const stableStories = canonicalPosts.map(post => {
    const saved = savedById.get(post.id)
    if (!saved) return post
    return {
      ...post,
      liked: saved.liked,
      bookmarked: saved.bookmarked,
      reposted: saved.reposted,
      likes: saved.likes,
      reposts: saved.reposts,
      replies: saved.replies,
      replyCount: saved.replyCount,
    }
  })
  const localStories = posts.filter(post => !canonicalIds.has(post.id) && post.userId === currentUserId)
  return [...stableStories, ...localStories]
}
