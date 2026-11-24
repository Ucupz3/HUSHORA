import { useT } from '../language'
import { motion } from 'motion/react'
import { ArrowDownUp, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandMark, Wordmark } from './ui'

const ease = [0.22, 0.61, 0.36, 1] as const

export function WelcomePage({ calm }: { calm: boolean }) {
  const t = useT()
  const reveal = (delay: number, distance = 18) => ({
    initial: calm ? false as const : { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: calm ? 0 : .68, delay: calm ? 0 : delay, ease },
  })
  const loop = (duration: number, delay = 0) => ({
    duration: calm ? 0 : duration, delay: calm ? 0 : delay,
    repeat: calm ? 0 : Infinity, ease: 'easeInOut' as const,
  })

  return <>
    <section className="welcome-page" aria-labelledby="landing-title">
      <Link to="/" className="welcome-wordmark" aria-label="Unsaid"><Wordmark /></Link>
      <div className="welcome-copy">
        <motion.span className="welcome-kicker" {...reveal(.09)}>{t('Ruang untuk pikiranmu')}</motion.span>
        <h1 id="landing-title">
          <motion.span {...reveal(.16, 25)}>A place for</motion.span>
          <motion.em {...reveal(.26, 25)}>the unspoken.</motion.em>
        </h1>
        <motion.p {...reveal(.38)}>{t('Bagikan pikiran, ceritakan pengalaman, dan temukan orang-orang yang mengerti.')}</motion.p>
        <motion.div {...reveal(.49)}>
          <div className="welcome-actions">
            <Link className="button button-primary" to="/signup">{t('Buat akun')} <ChevronRight size={17} /></Link>
            <Link className="button button-outline" to="/signin">{t('Masuk')}</Link>
          </div>
          <Link className="demo-link" to="/home">{t('Jelajahi sebagai akun demo')} <ArrowDownUp size={14} /></Link>
        </motion.div>
      </div>
      <motion.div className="welcome-art" {...reveal(.19, 12)}>
        <motion.div className="art-note note-one" initial={calm ? false : { y: 0, rotate: -5 }}
          animate={{ y: calm ? 0 : [0, -11, 0], rotate: calm ? -5 : [-5, -8, -5] }} transition={loop(5.4)}>
          “{t('Ada yang pernah merasa begini juga?')}”
        </motion.div>
        <motion.div className="art-note note-two" initial={calm ? false : { y: 0, rotate: 5 }}
          animate={{ y: calm ? 0 : [0, 10, 0], rotate: calm ? 5 : [5, 8, 5] }} transition={loop(5.9, .35)}>
          {t('Kadang cukup didengar.')}
        </motion.div>
        <motion.div className="art-orbit" initial={calm ? false : { rotate: 28, scale: 1 }} aria-hidden="true"
          animate={{ rotate: calm ? 28 : [28, 48, 28, 10, 28], scale: calm ? 1 : [1, 1.055, 1] }}
          transition={loop(9)} />
        <motion.div className="art-mark" initial={calm ? false : { y: 0, rotate: -7 }}
          animate={{ y: calm ? 0 : [0, -7, 0, 4, 0], rotate: calm ? -7 : [-7, -3, -7, -10, -7] }}
          transition={loop(5.5)}>
          <BrandMark size={39} />
        </motion.div>
        <motion.div className="art-caption" {...reveal(.52, 10)}>
          {t('hal yang belum sempat diucapkan,')}<br />{t('boleh mulai ditulis di sini.')}
        </motion.div>
      </motion.div>
      <footer><span className="welcome-footer-tagline">{t('Cerita layak didengar.')}</span><span>© 2026 LangitKode.id Studio</span></footer>
    </section>

    {/* Bagian tambahan disimpan untuk versi landing page yang dapat digulir.
    <div className="landing">
    <section className="landing-section" id="cara-kerja" aria-labelledby="landing-features">
      <motion.div className="landing-section-heading" {...reveal()}>
        <span className="landing-kicker">{t('Cara kerja Unsaid')}</span>
        <h2 id="landing-features">{t('Mulai dari satu cerita.')}</h2>
        <p>{t('Pilih cara yang nyaman untuk berbagi dan simpan percakapan yang ingin kamu baca lagi.')}</p>
      </motion.div>
      <div className="landing-features">
        {[
          { Icon: EyeOff, title: t('Tulis dengan caramu'), text: t('Ceritakan pengalaman dengan nama akunmu atau pilih anonim saat menulis.') },
          { Icon: MessageCircle, title: t('Lanjutkan obrolan'), text: t('Balas sebuah komentar, ikuti percakapan bertingkat, atau kirim ceritanya lewat Pesan.') },
          { Icon: Bookmark, title: t('Simpan untuk nanti'), text: t('Susun cerita tersimpan dalam koleksi supaya mudah ditemukan lagi.') },
        ].map(({ Icon, title, text }, index) => <motion.article key={title} {...reveal(index * 0.08)}>
          <Icon size={24} strokeWidth={1.7} /><h3>{title}</h3><p>{text}</p>
        </motion.article>)}
      </div>
    </section>

    <section className="landing-section landing-rooms" aria-labelledby="landing-communities">
      <motion.div className="landing-section-heading" {...reveal()}>
        <span className="landing-kicker">{t('Komunitas')}</span>
        <h2 id="landing-communities">{t('Ada ruang untuk topikmu.')}</h2>
        <Link className="landing-text-link" to="/communities">{t('Jelajahi komunitas')} <ArrowRight size={16} /></Link>
      </motion.div>
      <div className="landing-room-list">
        {communities.slice(0, 3).map((room, index) => <motion.div key={room.id} {...reveal(index * 0.08)}>
          <Link to={'/communities/' + room.slug} className="landing-room">
            <span className={'landing-room-mark ' + room.cover} aria-hidden="true">{room.emoji}</span>
            <span><strong>{room.name}</strong><small>{room.description}</small></span>
            <UsersRound size={18} aria-hidden="true" />
          </Link>
        </motion.div>)}
      </div>
    </section>

    <motion.section className="landing-invitation" {...reveal()}>
      <div className="landing-invitation-mark"><Heart size={27} /></div>
      <div><h2>{t('Siap mampir?')}</h2><p>{t('Coba beranda demo untuk membaca, membalas, atau menulis cerita pertamamu.')}</p></div>
      <Link className="button button-primary" to="/home">{t('Buka beranda demo')} <ArrowRight size={18} /></Link>
    </motion.section>
    </div>
    */}
  </>
}
