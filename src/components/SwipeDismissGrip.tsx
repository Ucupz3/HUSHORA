import { useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'

type SwipeDismissGripProps = {
  onDismiss: () => void
  label: string
}

/** A small mobile-only drag handle that dismisses its containing sheet. */
export function SwipeDismissGrip({ onDismiss, label }: SwipeDismissGripProps) {
  const gesture = useRef<{ startY: number; startX: number; lastY: number; lastTime: number; sheet: HTMLElement } | null>(null)

  function pointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!window.matchMedia('(max-width: 760px)').matches || event.button !== 0) return
    const sheet = event.currentTarget.closest<HTMLElement>('.composer-modal, .send-story-dialog')
    if (!sheet) return
    gesture.current = { startY: event.clientY, startX: event.clientX, lastY: event.clientY, lastTime: performance.now(), sheet }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const active = gesture.current
    if (!active) return
    const dx = event.clientX - active.startX
    const dy = event.clientY - active.startY
    if (Math.abs(dx) > Math.abs(dy) || dy < 0) return
    active.sheet.classList.add('swipe-dragging')
    active.sheet.style.setProperty('--swipe-offset', `${Math.min(dy, 180)}px`)
    active.lastY = event.clientY
    active.lastTime = performance.now()
  }

  function finish(event: ReactPointerEvent<HTMLDivElement>, cancel = false) {
    const active = gesture.current
    if (!active) return
    gesture.current = null
    const dy = event.clientY - active.startY
    const dx = event.clientX - active.startX
    const velocity = (event.clientY - active.lastY) / Math.max(1, performance.now() - active.lastTime)
    active.sheet.classList.remove('swipe-dragging')
    active.sheet.style.removeProperty('--swipe-offset')
    if (!cancel && dy >= 0 && Math.abs(dy) > Math.abs(dx) && (dy > 88 || (dy > 42 && velocity > .55))) onDismiss()
  }

  return <div className="swipe-dismiss-grip" aria-label={label} role="button" tabIndex={-1}
    onPointerDown={pointerDown} onPointerMove={pointerMove}
    onPointerUp={event => finish(event)} onPointerCancel={event => finish(event, true)}>
    <span />
  </div>
}
