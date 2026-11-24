import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, ChevronRight, Coffee, EyeOff, MapPin, MessageCircle, PenLine, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { communities } from '../data'
import { useT } from '../language'
import { BrandMark, Wordmark } from './ui'

const ease = [0.22, 0.61, 0.36, 1] as const
const rooms = [
  { room: communities.find(room => room.id === 'c-cerita')!, Icon: MessageCircle, image: '/media/lanskap-sore.jpg', tint: 'coral', position: 'center 58%' },
  { room: communities.find(room => room.id === 'c-kopi')!, Icon: Coffee, image: '/media/kopi-filter.jpg', tint: 'coffee', position: 'center 45%' },
  { room: communities.find(room => room.id === 'c-jalan')!, Icon: MapPin, image: '/media/lanskap-pagi.jpg', tint: 'sky', position: 'center 52%' },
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
  const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' as const })

  return <div className="landing-site" id="awal">
    {!calm && <motion.div className="landing-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />}
    <section ref={heroRef} className="welcome-page" aria-labelledby="landing-title">
      <header className="landing-header">
        <Link to="/" aria-label="Unsaid"><Wordmark /></Link>
        <nav aria-label={t('Jelajahi Unsaid')}>
          <a href="#cerita">{t('Cara kerja')}</a>
          <a href="#ruang">{t('Komunitas')}</a>
        </nav>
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
        <motion.div className="art-orbit" initial={false}
          animate={calm ? { rotate: 28 } : { rotate: [28, 45, 28, 14, 28] }} transition={calm ? { duration: 0 } : loop(11)} />
        <motion.div className="art-mark" initial={false}
          animate={calm ? { rotate: -7 } : { y: [0, -7, 0, 4, 0], rotate: [-7, -3, -7, -10, -7] }} transition={calm ? { duration: 0 } : loop(5.5)}>
          <BrandMark size={42} />
        </motion.div>
        <motion.div className="art-note note-one" initial={false} animate={calm ? { rotate: -5 } : { y: [0, -11, 0], rotate: [-5, -8, -5] }} transition={calm ? { duration: 0 } : loop(5.4)}>
          “{t('Ada yang pernah merasa begini juga?')}”
        </motion.div>
        <motion.div className="art-note note-two" initial={false} animate={calm ? { rotate: 5 } : { y: [0, 10, 0], rotate: [5, 8, 5] }} transition={calm ? { duration: 0 } : loop(5.9, .35)}>
          {t('Kadang cukup didengar.')}
        </motion.div>
      </motion.div>
      <a className="landing-scroll-link" href="#cerita"><ArrowDown size={17} aria-hidden="true" />{t('Lihat cara kerjanya')}</a>
    </section>
    <StoryPreview calm={calm} />
    <RoomPreview calm={calm} />
    <section className="landing-close" aria-labelledby="landing-close-title">
      <motion.div className="landing-close-orbit" aria-hidden="true" {...reveal(calm)}><BrandMark size={34} /></motion.div>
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
  </div>
}

function StoryPreview({ calm }: { calm: boolean }) {
  const t = useT()
  const [draft, setDraft] = useState<string | null>(null)
  const [anonymous, setAnonymous] = useState(false)
  const [posted, setPosted] = useState(false)
  const demoRef = useRef<HTMLDivElement>(null)
  const story = draft ?? t('Ada yang pernah ganti arah pas sudah nyaman di kerjaan? Aku lagi mikirin itu.')
  const AuthorIcon = anonymous ? EyeOff : UserRound

  function changePreview(next: boolean) {
    setPosted(next)
    demoRef.current?.focus({ preventScroll: true })
  }

  return <section className="landing-section landing-story" id="cerita" aria-labelledby="landing-story-title">
    <motion.div className="landing-section-copy" {...reveal(calm)}>
      <h2 id="landing-story-title">{t('Mulai dari satu cerita.')}</h2>
      <p>{t('Pakai nama akunmu atau pilih anonim. Coba tulis di sini dan lihat seperti apa percakapannya.')}</p>
    </motion.div>
    <motion.div className="landing-story-scene" {...reveal(calm, .10)}>
      <div ref={demoRef} className="landing-story-demo" tabIndex={-1} role="group" aria-label={t('Simulasi cerita')}>
        <div className="landing-demo-heading">
          {posted ? <MessageCircle size={17} aria-hidden="true" /> : <PenLine size={17} aria-hidden="true" />}
          <strong>{t(posted ? 'Contoh percakapan' : 'Cerita baru')}</strong>
          <span>{t('Simulasi')}</span>
        </div>
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={posted ? 'thread' : 'draft'}
            initial={calm ? false : { opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={calm ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: calm ? 0 : .22, ease }}>
            <div className="landing-demo-author"><span className="landing-demo-avatar"><AuthorIcon size={18} aria-hidden="true" /></span><strong>{t(anonymous ? 'Seseorang' : 'Kamu')}</strong></div>
            {posted ? <>
              <p className="landing-demo-story-text">{story.trim()}</p>
              <motion.div className="landing-demo-reply" initial={calm ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: calm ? 0 : .23, duration: calm ? 0 : .38, ease }}>
                <img src="/media/avatars/47.jpg" width="32" height="32" alt="" loading="lazy" />
                <div><strong>Nara</strong><p>{t('Aku pernah. Waktu itu aku mulai dari ngobrol sama orang yang sudah pindah duluan.')}</p></div>
              </motion.div>
              <div className="landing-demo-actions"><button type="button" className="landing-demo-toggle" onClick={() => changePreview(false)}><ArrowLeft size={16} aria-hidden="true" />{t('Kembali menulis')}</button></div>
            </> : <form onSubmit={event => { event.preventDefault(); if (story.trim()) changePreview(true) }}>
              <label className="sr-only" htmlFor="landing-demo-text">{t('Isi cerita')}</label>
              <textarea id="landing-demo-text" value={story} maxLength={280} onChange={event => setDraft(event.target.value)} />
              <div className="landing-demo-actions">
                <button type="button" className="landing-demo-toggle" aria-pressed={anonymous} onClick={() => setAnonymous(value => !value)}><EyeOff size={17} aria-hidden="true" />{t('Anonim')}</button>
                <button className="button button-primary" type="submit" disabled={!story.trim()}>{t('Lihat contoh balasan')} <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </form>}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  </section>
}

function RoomPreview({ calm }: { calm: boolean }) {
  const t = useT()
  const [active, setActive] = useState(0)
  const sceneRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ['start end', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%'])
  const { room, image, tint, position, Icon } = rooms[active]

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
    <motion.div className="landing-room-scene" ref={sceneRef} {...reveal(calm, .10)}>
      <AnimatePresence initial={false}>
        <motion.div className={'landing-room-photo landing-room-' + tint} key={room.id} aria-hidden="true"
          initial={calm ? false : { clipPath: 'inset(0 0 0 100%)' }} animate={{ clipPath: 'inset(0 0 0 0%)' }}
          exit={calm ? undefined : { opacity: 0 }} transition={{ duration: calm ? 0 : .62, ease }}>
          <motion.img src={image} alt="" loading="lazy" style={{ y: calm ? 0 : photoY, objectPosition: position }} />
        </motion.div>
      </AnimatePresence>
      <AnimatePresence initial={false} mode="wait">
        <motion.div className="landing-room-content" key={room.id} aria-live="polite"
          initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={calm ? undefined : { opacity: 0 }}
          transition={{ duration: calm ? 0 : .23, ease }}>
          <Icon size={26} aria-hidden="true" />
          <h3>{t(room.name)}</h3>
          <p>{t(room.description)}</p>
          <Link to={'/communities/' + room.slug}>{t('Lihat komunitas')} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  </section>
}
