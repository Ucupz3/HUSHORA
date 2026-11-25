import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronRight, Coffee, MapPin, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { communities } from '../data'
import { useT } from '../language'
import { ClosingFlow, HeroOrbit, RoomIllustration, StoryIllustration } from './LandingIllustrations'
import { BrandMark, Wordmark } from './ui'

const ease = [0.22, 0.61, 0.36, 1] as const
const rooms = [
  { room: communities.find(room => room.id === 'c-cerita')!, Icon: MessageCircle, drawing: 'stories' },
  { room: communities.find(room => room.id === 'c-kopi')!, Icon: Coffee, drawing: 'coffee' },
  { room: communities.find(room => room.id === 'c-jalan')!, Icon: MapPin, drawing: 'city' },
] as const

function reveal(calm: boolean, delay = 0) {
  return {
    initial: calm ? false as const : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: .18 },
    transition: { duration: calm ? 0 : .64, delay: calm ? 0 : delay, ease },
  }
}

export function WelcomePage({ calm }: { calm: boolean }) {
  const t = useT()
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll()
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const artY = useTransform(heroProgress, [0, 1], [0, 95])
  const artRotate = useTransform(heroProgress, [0, 1], [0, 10])

  return <div className="landing-site" id="awal">
    {/* Sections below the hero are paused for now. Re-enable the progress bar when they return. */}
    {/* {!calm && <motion.div className="landing-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />} */}
    <section ref={heroRef} className="welcome-page" aria-labelledby="landing-title">
      <header className="landing-header">
        <Link to="/" aria-label="Unsaid"><Wordmark /></Link>
        {/* Landing sections are hidden temporarily, so their in-page links are paused too.
        <nav aria-label={t('Jelajahi Unsaid')}>
          <a href="#cerita">{t('Cara kerja')}</a>
          <a href="#ruang">{t('Komunitas')}</a>
        </nav>
        */}
        <Link className="landing-header-signin" to="/signin">{t('Masuk')} <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </header>
      <div className="welcome-copy">
        <motion.span className="welcome-kicker" {...reveal(calm, .06)}>{t('Ruang untuk pikiranmu')}</motion.span>
        <h1 id="landing-title">
          <motion.span {...reveal(calm, .12)}>A place for</motion.span>
          <motion.em {...reveal(calm, .22)}>the unspoken.</motion.em>
        </h1>
        <motion.p {...reveal(calm, .30)}>{t('Bagikan pikiran, ceritakan pengalaman, dan temukan orang-orang yang mengerti.')}</motion.p>
        <motion.div {...reveal(calm, .37)}>
          <div className="welcome-actions">
            <Link className="button button-primary" to="/signup">{t('Buat akun')} <ChevronRight size={17} aria-hidden="true" /></Link>
            <Link className="button button-outline" to="/home">{t('Buka beranda demo')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </motion.div>
      </div>
      <motion.div className="welcome-art" aria-hidden="true" style={calm ? undefined : { y: artY, rotate: artRotate }}>
        <HeroOrbit />
        <div className="art-mark">
          <BrandMark size={42} />
        </div>
        <div className="art-note note-one">
          “{t('Ada yang pernah merasa begini juga?')}”
        </div>
        <div className="art-note note-two">
          {t('Kadang cukup didengar.')}
        </div>
      </motion.div>
      {/* <a className="landing-scroll-link" href="#cerita"><ArrowDown size={17} aria-hidden="true" />{t('Lihat cara kerjanya')}</a> */}
    </section>
    {/* Landing sections temporarily hidden. Restore this block to bring the full landing page back.
    <StoryShowcase calm={calm} />
    <RoomPreview calm={calm} />
    <section className="landing-close" aria-labelledby="landing-close-title">
      <motion.div className="landing-close-art" aria-hidden="true" {...reveal(calm)}>
        <ClosingFlow />
        <span className="landing-close-mark"><BrandMark size={34} /></span>
      </motion.div>
      <motion.div className="landing-close-copy" {...reveal(calm, .10)}>
        <h2 id="landing-close-title">{t('Apa yang sedang kamu pikirkan?')}</h2>
        <div className="welcome-actions">
          <Link className="button button-primary" to="/signup">{t('Buat akun')} <ArrowRight size={17} aria-hidden="true" /></Link>
          <Link className="button button-outline" to="/home">{t('Buka beranda demo')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </motion.div>
    </section>
    <footer className="landing-footer">
      <a href="#awal" aria-label={t('Kembali ke atas')}><ArrowUp size={17} aria-hidden="true" /></a>
      <span>© 2026 LangitKode.id Studio</span>
    </footer>
    */}
  </div>
}

function StoryShowcase({ calm }: { calm: boolean }) {
  const t = useT()

  return <section className="landing-section landing-story" id="cerita" aria-labelledby="landing-story-title">
    <motion.div className="landing-section-copy" {...reveal(calm)}>
      <h2 id="landing-story-title">{t('Mulai dari satu cerita.')}</h2>
      <p>{t('Tulis dengan nama akunmu atau secara anonim. Orang lain bisa membaca dan membalas ceritamu.')}</p>
    </motion.div>
    <motion.div className="landing-story-scene" {...reveal(calm, .10)}>
      <StoryIllustration calm={calm} />
    </motion.div>
  </section>
}

function RoomPreview({ calm }: { calm: boolean }) {
  const t = useT()
  const [active, setActive] = useState(0)
  const { room, drawing } = rooms[active]

  return <section className="landing-section landing-rooms" id="ruang" aria-labelledby="landing-room-title">
    <motion.div className="landing-section-copy" {...reveal(calm)}>
      <h2 id="landing-room-title">{t('Cari ruang yang cocok.')}</h2>
      <p>{t('Pilih komunitas untuk mengintip topik yang dibahas di dalamnya.')}</p>
      <div className="landing-room-choices" role="group" aria-label={t('Komunitas')}>
        {rooms.map(({ room, Icon }, index) => <button type="button" key={room.id} aria-pressed={index === active} onClick={() => setActive(index)}>
          {index === active && <motion.span className="landing-room-selection" layoutId={calm ? undefined : 'landing-room-selection'} transition={{ type: 'spring', stiffness: 340, damping: 32 }} />}
          <Icon size={19} aria-hidden="true" /><span>{t(room.name)}</span><ChevronRight size={16} aria-hidden="true" />
        </button>)}
      </div>
    </motion.div>
    <motion.div className="landing-room-scene" {...reveal(calm, .10)}>
      <div className="landing-room-art">
        <AnimatePresence mode="wait">
          <RoomIllustration key={drawing} kind={drawing} calm={calm} />
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false} mode="wait">
        <motion.div className="landing-room-content" key={room.id} aria-live="polite"
          initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={calm ? undefined : { opacity: 0 }}
          transition={{ duration: calm ? 0 : .23, ease }}>
          <h3>{t(room.name)}</h3>
          <p>{t(room.description)}</p>
          <Link to={'/communities/' + room.slug}>{t('Lihat komunitas')} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  </section>
}
