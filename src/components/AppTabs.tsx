import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { motion } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { useT } from '../language'

type Tab = string | { value: string; label: ReactNode }

type AppTabsProps = {
  label: string
  tabs: readonly Tab[]
  value: string
  onChange: (value: string) => void
  className?: string
  children: ReactNode
}

export function AppTabs({ label, tabs, value, onChange, className, children }: AppTabsProps) {
  const t = useT()
  const id = useId()
  const choices = tabs.map(tab => typeof tab === 'string' ? { value: tab, label: t(tab) } : tab)
  const selected = Math.max(0, choices.findIndex(tab => tab.value === value))
  const panelId = id + '-panel'
  const [direction, setDirection] = useState(1)
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches)
  const [dragTargetX, setDragTargetX] = useState<number | null>(null)
  const pendingTab = useRef<number | null>(null)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const update = () => setIsMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  function selectIndex(next: number) {
    if (next === selected) return
    setDirection(next > selected ? 1 : -1)
    onChange(choices[next].value)
  }

  function handleDragEnd(info: PanInfo) {
    const swipeDistance = info.offset.x
    const direction = swipeDistance < 0 ? 1 : -1
    const next = selected + direction
    const passedThreshold = Math.abs(swipeDistance) > 58 || Math.abs(info.velocity.x) > 520
    if (!passedThreshold || next < 0 || next >= choices.length) {
      setDragTargetX(0)
      return
    }

    setDirection(direction)
    pendingTab.current = next
    setDragTargetX(direction > 0 ? -Math.max(window.innerWidth, 360) : Math.max(window.innerWidth, 360))
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    switch (event.key) {
      case 'ArrowLeft': next = (index - 1 + choices.length) % choices.length; break
      case 'ArrowRight': next = (index + 1) % choices.length; break
      case 'Home': next = 0; break
      case 'End': next = choices.length - 1; break
      default: return
    }
    event.preventDefault()
    selectIndex(next)
    document.getElementById(id + '-tab-' + next)?.focus()
  }

  return <>
    {choices.length > 0 && <div className={['app-tabs', className].filter(Boolean).join(' ')}>
      <div role="tablist" aria-label={label} className="app-tab-grid"
        style={{ '--tab-count': choices.length, '--active-tab': selected } as CSSProperties}>
        <span className="app-tab-indicator" aria-hidden="true" />
        {choices.map((tab, index) => <button
          key={tab.value} type="button" role="tab" id={id + '-tab-' + index}
          aria-selected={index === selected} aria-controls={panelId}
          tabIndex={index === selected ? 0 : -1}
          onClick={() => selectIndex(index)} onKeyDown={event => handleKey(event, index)}>
          {tab.label}
        </button>)}
      </div>
    </div>}
    <motion.div role={choices.length ? 'tabpanel' : undefined} id={panelId}
      aria-labelledby={choices.length ? id + '-tab-' + selected : undefined}
      key={value} className="app-tab-panel" drag={isMobile ? 'x' : false}
      dragMomentum={false} dragElastic={.16} animate={{ x: dragTargetX ?? 0 }}
      onDragEnd={(_, info) => handleDragEnd(info)}
      onAnimationComplete={() => {
        if (pendingTab.current !== null) {
          const next = pendingTab.current
          pendingTab.current = null
          setDragTargetX(null)
          onChange(choices[next].value)
        } else if (dragTargetX === 0) setDragTargetX(null)
      }}
      initial={{ x: isMobile ? direction * 22 : 0 }}
      transition={{ type: 'spring', stiffness: 360, damping: 34 }}>
      {children}
    </motion.div>
  </>
}
