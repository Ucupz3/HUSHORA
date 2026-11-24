import { useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode, TouchEvent } from 'react'
import { motion } from 'motion/react'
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
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [direction, setDirection] = useState(1)

  function selectIndex(next: number) {
    if (next === selected) return
    setDirection(next > selected ? 1 : -1)
    onChange(choices[next].value)
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1 || (event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"], [data-tab-swipe-ignore]')) {
      touchStart.current = null
      return
    }
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current
    touchStart.current = null
    if (!start || !event.changedTouches.length) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.25) return
    selectIndex(Math.max(0, Math.min(choices.length - 1, selected + (dx < 0 ? 1 : -1))))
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
      key={value} className="app-tab-panel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}
      initial={{ opacity: 0, x: direction * 18 }} animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 360, damping: 34 }}>
      {children}
    </motion.div>
  </>
}
