import { useEffect, useRef } from 'react'

type SwipeDismissGripProps = {
  onDismiss: () => void
  label: string
}

/** Mobile sheet handle: drag from the grip or header to dismiss. */
export function SwipeDismissGrip({ onDismiss, label }: SwipeDismissGripProps) {
  const grip = useRef<HTMLDivElement>(null)
  const dismiss = useRef(onDismiss)
  dismiss.current = onDismiss

  useEffect(() => {
    const handle = grip.current
    const sheet = handle?.closest<HTMLElement>('.composer-modal, .profile-editor, .send-story-dialog, .create-community-modal')
    const header = sheet?.querySelector<HTMLElement>('.composer-header, .profile-editor-header, .send-story-header, .community-create-header')
    if (!handle || !sheet) return

    let gesture: { id: number; startY: number; startX: number; lastY: number; lastTime: number } | undefined
    let closeTimer = 0

    const pointerDown = (event: PointerEvent) => {
      if (!window.matchMedia('(max-width: 760px)').matches || event.button !== 0) return
      if (event.currentTarget === header && (event.target as HTMLElement).closest('button, a, input, textarea, select, [role="button"]')) return
      gesture = { id: event.pointerId, startY: event.clientY, startX: event.clientX, lastY: event.clientY, lastTime: performance.now() }
      ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    }

    const pointerMove = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return
      const dx = event.clientX - gesture.startX
      const dy = event.clientY - gesture.startY
      if (Math.abs(dx) > Math.abs(dy) || dy < 0) return
      sheet.classList.add('swipe-dragging')
      sheet.style.setProperty('--swipe-offset', `${Math.min(dy, window.innerHeight)}px`)
      gesture.lastY = event.clientY
      gesture.lastTime = performance.now()
    }

    const reset = () => {
      sheet.classList.remove('swipe-dragging', 'swipe-dismissing')
      sheet.style.removeProperty('--swipe-offset')
    }

    const pointerUp = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return
      const active = gesture
      gesture = undefined
      const dy = event.clientY - active.startY
      const dx = event.clientX - active.startX
      const velocity = (event.clientY - active.lastY) / Math.max(1, performance.now() - active.lastTime)
      sheet.classList.remove('swipe-dragging')
      if (dy >= 0 && Math.abs(dy) > Math.abs(dx) && (dy > 88 || (dy > 36 && velocity > .55))) {
        sheet.classList.add('swipe-dismissing')
        sheet.style.setProperty('--swipe-offset', '110dvh')
        closeTimer = window.setTimeout(() => dismiss.current(), 170)
      } else {
        reset()
      }
    }

    const pointerCancel = () => {
      gesture = undefined
      reset()
    }

    const targets = header ? [handle, header] : [handle]
    targets.forEach(target => {
      target.addEventListener('pointerdown', pointerDown)
      target.addEventListener('pointermove', pointerMove)
      target.addEventListener('pointerup', pointerUp)
      target.addEventListener('pointercancel', pointerCancel)
    })
    return () => {
      window.clearTimeout(closeTimer)
      targets.forEach(target => {
        target.removeEventListener('pointerdown', pointerDown)
        target.removeEventListener('pointermove', pointerMove)
        target.removeEventListener('pointerup', pointerUp)
        target.removeEventListener('pointercancel', pointerCancel)
      })
    }
  }, [])

  return <div ref={grip} className="swipe-dismiss-grip" aria-hidden="true"><span /></div>
}
