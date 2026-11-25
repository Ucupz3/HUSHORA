import { useLanguage, useT } from '../language'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { TouchEvent } from 'react'
import { Button, Glass, Menu, SegmentedControl, Switch, TabBar } from 'glisse'
import { Bell, Check, ChevronDown, Home, MessageCircle, Plus, UserRound } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { ButtonProps } from 'glisse'

export const EffectsContext = createContext(true)

export function ReaderButton({ icon, tint, variant, children, ...props }: ButtonProps) {
  const glass = useContext(EffectsContext)
  if (glass) return <Button {...props} icon={icon} tint={tint} variant={variant}>{children}</Button>
  return <button {...props} type={props.type ?? 'button'}>{icon}{children}</button>
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

export function ChoiceBar({ label, choices, value, onChange }: {
  label: string
  choices: string[]
  value: string
  onChange: (value: string) => void
}) {
  const t = useT()
  const glass = useContext(EffectsContext)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStart.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null
  }
  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current
    touchStart.current = null
    if (!start || !event.changedTouches.length) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy) * 1.25) return
    const selected = choices.indexOf(value)
    const next = Math.max(0, Math.min(choices.length - 1, selected + (dx < 0 ? 1 : -1)))
    if (next !== selected) onChange(choices[next])
  }
  if (glass) {
    return <div className="choice-bar-swipe" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <SegmentedControl className="reader-segments" aria-label={label}
        items={choices.map(choice => ({ value: choice, label: t(choice) }))}
        value={value} onValueChange={onChange} />
    </div>
  }
  return <div className="choice-bar-swipe" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
    <div className="plain-segments" role="group" aria-label={label}>
      {choices.map(choice => <button key={choice} aria-pressed={value === choice}
        onClick={() => onChange(choice)}>{t(choice)}</button>)}
    </div>
  </div>
}

const languages = [
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'en', label: 'English' },
] as const

export function LanguageDropdown() {
  const { language, setLanguage } = useLanguage()
  const t = useT()
  const selected = languages.find(item => item.code === language)!
  return <Menu className="language-menu" align="end"
    aria-label={t('Bahasa antarmuka') + ', ' + selected.label}
    icon={<span className="language-trigger">{selected.label}<ChevronDown size={16} /></span>}
    items={languages.map(({ code, label }) => ({
      label: <span className="language-option" lang={code}>{label}{code === language && <Check size={16} />}</span>,
      onSelect: () => setLanguage(code),
    }))} />
}

export function SettingSwitch({ title, checked, onChange }: {
  title: string
  checked: boolean
  onChange: () => void
}) {
  const glass = useContext(EffectsContext)
  if (glass) return <Switch aria-label={title} checked={checked} onCheckedChange={onChange} />
  return <button className={'switch ' + (checked ? 'switch-on' : '')} role="switch"
    aria-label={title} aria-checked={checked} onClick={onChange}><i /></button>
}

export function ReaderDock({ compose, unread, contextAction, contextLabel }: {
  compose: () => void; unread: number; contextAction?: () => void; contextLabel?: string
}) {
  const t = useT()
  const glass = useContext(EffectsContext)
  const mobile = useMediaQuery('(max-width: 760px)')
  const { key, pathname } = useLocation()
  const navigate = useNavigate()
  const dock = useRef<HTMLElement>(null)
  const didDrag = useRef(false)
  const pointerStart = useRef({ x: 0, y: 0 })
  const route = pathname.replace(/\/+$/, '').toLowerCase()
  const isCommunities = route === '/communities'
  const autoHide = route === '/home' || isCommunities
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    setHidden(false)
    if (!mobile || !autoHide) return

    // Require a short, sustained change in direction so small scrolls don't toggle the dock.
    const threshold = 24
    const page = document.documentElement
    let maxScrollY = Math.max(0, page.scrollHeight - page.clientHeight)
    const updateBounds = () => {
      maxScrollY = Math.max(0, page.scrollHeight - page.clientHeight)
    }
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateBounds)
    resizeObserver?.observe(page)
    if (document.body) resizeObserver?.observe(document.body)
    let previousY = Math.min(maxScrollY, Math.max(0, window.scrollY))
    let travel = 0
    let dockHidden = false

    const showDock = () => {
      travel = 0
      if (!dockHidden) return
      dockHidden = false
      setHidden(false)
    }
    const update = () => {
      const y = Math.min(maxScrollY, Math.max(0, window.scrollY))
      const delta = y - previousY
      previousY = y

      if (y <= threshold || dock.current?.querySelector(':focus-visible')) {
        showDock()
        return
      }
      if (!delta) return
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta
      if (travel < -threshold) showDock()
      if (travel > threshold && !dockHidden) {
        dockHidden = true
        setHidden(true)
      }
    }
    const showOnTab = (event: KeyboardEvent) => {
      if (event.key === 'Tab') showDock()
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', updateBounds, { passive: true })
    window.addEventListener('keydown', showOnTab)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', updateBounds)
      window.removeEventListener('keydown', showOnTab)
      resizeObserver?.disconnect()
    }
  }, [key, mobile, autoHide])

  if (!mobile) return null
  const contextualAction = isCommunities && contextAction ? contextAction : compose
  const tabs = [
    { to: '/home', label: t('Beranda'), icon: <Home size={23} /> },
    { to: '/messages', label: t('Pesan'), icon: <MessageCircle size={23} /> },
    { to: '/activity', label: t('Aktivitas'), icon: <span className="dock-icon-wrap"><Bell size={23} />{unread > 0 && <i className="dock-badge" />}</span> },
    { to: '/profile', label: t('Profil'), icon: <UserRound size={23} /> },
  ]
  const section = '/' + pathname.split('/')[1]
  const selected = section === '/post' ? '/home' : section
  const label = isCommunities && contextAction ? (contextLabel || t('Buat komunitas')) : t('Buat postingan')
  const dockHidden = hidden && autoHide
  const glisseTabs = [
    ...tabs.slice(0, 2).map(({ to, label, icon }) => ({ value: to, label, icon })),
    { value: 'compose', label, icon: <Plus size={25} /> },
    ...tabs.slice(2).map(({ to, label, icon }) => ({ value: to, label, icon })),
  ]

  return <>
    <nav ref={dock} className="reader-dock" aria-label={t('Navigasi bawah')} data-hidden={dockHidden} data-glass={glass}>
      <TabBar className="reader-dock-tabs" items={glisseTabs} value={selected}
        onValueChange={value => {
          if (value === 'compose') { if (!didDrag.current) contextualAction(); return }
          navigate(value)
        }}
        onPointerDownCapture={event => { didDrag.current = false; pointerStart.current = { x: event.clientX, y: event.clientY } }}
        onPointerMoveCapture={event => {
          if (event.buttons || event.pointerType === 'touch') {
            const dx = Math.abs(event.clientX - pointerStart.current.x)
            const dy = Math.abs(event.clientY - pointerStart.current.y)
            if (dx > 6 || dy > 6) didDrag.current = true
          }
        }}
        onKeyDownCapture={() => { didDrag.current = false }} />
    </nav>
    {autoHide && <div className="reader-compose-fab" data-hidden={!dockHidden} data-glass={glass}>
      {glass && <Glass className="reader-compose-fab-glass" aria-hidden="true" />}
      <ReaderButton className="reader-compose-button" variant="glass"
        icon={<Plus size={25} aria-hidden="true" />} aria-label={label}
        tabIndex={dockHidden ? undefined : -1} onClick={contextualAction} />
    </div>}
  </>
}
