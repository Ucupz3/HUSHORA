import { useT } from '../language'
import { useContext, useId } from 'react'
import { motion, MotionConfigContext } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import type { PointerEvent, ReactNode } from 'react'
import { orbitCompanion } from '../brand'
import type { User } from '../types'

export function Avatar({ user, size = 'md', className = '' }: { user: User; size?: 'xs' | 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span className={'avatar avatar-' + size + ' avatar-placeholder ' + className} aria-label={user.name}>
      <svg className="avatar-placeholder-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8.5" r="4.25" />
        <path d="M3 24c.35-5.55 4.1-9.1 9-9.1s8.65 3.55 9 9.1H3Z" />
      </svg>
    </span>
  )
}

export function BrandMark({ size = 31, mode = 'idle' }: {
  size?: number
  mode?: 'idle' | 'hero' | 'loading'
}) {
  const calm = useContext(MotionConfigContext).reducedMotion === 'always'
  const id = 'orbit-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const body = id + '-body'
  const ring = id + '-ring'
  const spinner = id + '-spinner'
  const backMask = id + '-back-mask'
  const frontClip = id + '-front-clip'

  function lookAt(event: PointerEvent<HTMLSpanElement>) {
    if (calm || mode === 'loading' || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    event.currentTarget.style.setProperty('--companion-look-x', `${Math.max(-1, Math.min(1, x * 2)) * 3.2}px`)
    event.currentTarget.style.setProperty('--companion-look-y', `${Math.max(-1, Math.min(1, y * 2)) * 2.4}px`)
  }
  function resetLook(event: PointerEvent<HTMLSpanElement>) {
    event.currentTarget.style.removeProperty('--companion-look-x')
    event.currentTarget.style.removeProperty('--companion-look-y')
  }

  return <span className="brand-glyph companion-motion" data-mode={mode} data-calm={calm ? 'true' : undefined}
    style={{ width: size, height: size }} aria-hidden="true"
    onPointerMove={lookAt} onPointerLeave={resetLook}>
    <svg className="companion-svg" viewBox="0 0 72 72" fill="none" focusable="false" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2=".25" y2="1">
          <stop stopColor="currentColor" />
          <stop offset=".62" stopColor="currentColor" />
          <stop offset="1" stopColor="var(--companion-accent)" />
        </linearGradient>
        {/* Both depth layers share this rotating light in the ring's own coordinate space. */}
        <linearGradient id={ring} gradientUnits="objectBoundingBox" x1="0" y1=".65" x2="1" y2=".35">
          <stop stopColor="var(--companion-glint)" />
          <stop offset=".18" stopColor="var(--companion-glint)" />
          <stop offset=".43" stopColor="var(--companion-accent)" />
          <stop offset=".72" stopColor="var(--companion-accent)" />
          <stop offset="1" stopColor="var(--companion-orbit-shadow)" />
          {!calm && <animateTransform attributeName="gradientTransform" type="rotate"
            from="0 .5 .5" to="360 .5 .5"
            dur={mode === 'loading' ? '2.1s' : mode === 'hero' ? '5.2s' : '5.8s'}
            repeatCount="indefinite" />}
        </linearGradient>
        <linearGradient id={spinner} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--companion-glint)" />
          <stop offset=".48" stopColor="var(--companion-accent)" />
          <stop offset="1" stopColor="var(--companion-glint)" />
        </linearGradient>
        <mask id={backMask} maskUnits="userSpaceOnUse" x="0" y="0" width="72" height="72">
          <rect width="72" height="72" fill="white" />
          <path d={orbitCompanion.silhouette} fill="black" />
        </mask>
        <clipPath id={frontClip}><rect x="-36" y="0" width="72" height="18" /></clipPath>
      </defs>
      <g className="companion-float">
        <g className="companion-react">
          <g mask={`url(#${backMask})`}>
            <g className="companion-orbit">
              <g transform={orbitCompanion.ringTransform}>
                <path d={orbitCompanion.ring} fill={`url(#${ring})`} fillRule="evenodd" />
              </g>
            </g>
          </g>
          <g className="companion-body">
            <path d={orbitCompanion.body} fill={`url(#${body})`} fillRule="evenodd" />
            <g className="companion-look">
              <g className="companion-face">
                <g className="companion-eyes" fill="currentColor">
                  <ellipse cx="32" cy="31" rx="2.65" ry="4.6" />
                  <ellipse cx="44.5" cy="31" rx="2.65" ry="4.6" />
                </g>
                <g className="companion-happy" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M28.5 32.5Q32 26 35.5 32.5M41 32.5Q44.5 26 48 32.5" />
                </g>
              </g>
            </g>
          </g>
          <g className="companion-orbit">
            <g transform={orbitCompanion.ringTransform}>
              <path d={orbitCompanion.ring} fill={`url(#${ring})`} fillRule="evenodd"
                clipPath={`url(#${frontClip})`} />
            </g>
          </g>
          {mode === 'loading' && <g className="companion-spinner-outer">
            <g className="companion-spinner-emerge" filter="drop-shadow(0 0 2px color-mix(in srgb, var(--companion-accent) 55%, transparent))">
              <path d="M48.25 9.45A29.2 29.2 0 0 1 48.25 62.55"
                stroke={`url(#${spinner})`} strokeWidth="3.4" strokeLinecap="round" />
              <path d="M23.75 62.55A29.2 29.2 0 0 1 23.75 9.45"
                stroke={`url(#${spinner})`} strokeWidth="3.4" strokeLinecap="round" />
            </g>
          </g>}
          <g className="companion-spark">
            <path className="companion-spark-halo" d={orbitCompanion.sparkle} />
            <path d={orbitCompanion.sparkle} fill="currentColor" />
          </g>
        </g>
      </g>
    </svg>
  </span>
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  const calm = useContext(MotionConfigContext).reducedMotion === 'always'
  return <motion.span className={'wordmark ' + (compact ? 'wordmark-compact' : '')}
    initial={calm ? false : { opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: calm ? 0 : .44, ease: 'easeOut' }}>
    <BrandMark size={compact ? 25 : 31} />
    <motion.span initial={calm ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: calm ? 0 : .42, delay: calm ? 0 : .12, ease: 'easeOut' }}>
      unsaid<span className="brand-period">.</span>
    </motion.span>
  </motion.span>
}

export function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="section-label"><span>{children}</span>{action}</div>
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  const t = useT()
  if (!message) return null
  return <div className="toast" role="status"><span className="toast-dot" />{message}<button onClick={onClose} aria-label={t('Tutup notifikasi')}>×</button></div>
}

export function EmptyState({ Icon, title, copy, action }: { Icon: LucideIcon; title: string; copy: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={23} strokeWidth={1.7} /></span><h2>{title}</h2><p>{copy}</p>{action}</div>
}
