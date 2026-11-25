import { useT } from '../language'
import { useContext, useState } from 'react'
import { motion, MotionConfigContext } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { MessageCircle, UserRound } from 'lucide-react'
import type { User } from '../types'

export function Avatar({ user, size = 'md', className = '' }: { user: User; size?: 'xs' | 'sm' | 'md' | 'lg'; className?: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className={'avatar avatar-' + size + ' ' + className + (failed ? ' avatar-placeholder' : '')} aria-label={user.name}>
      {!failed ? <img src={user.avatar} alt="" loading="lazy" onError={() => setFailed(true)} /> : <UserRound className="avatar-placeholder-icon" aria-hidden="true" />}
    </span>
  )
}

export function BrandMark({ size = 22 }: { size?: number }) {
  const calm = useContext(MotionConfigContext).reducedMotion === 'always'
  const glance = size * .09
  return <motion.span className="brand-glyph" style={{ width: size, height: size }} aria-hidden="true"
    initial={calm ? false : { rotate: 0, y: 0 }}
    animate={{ rotate: calm ? 0 : [0, -8, 4, 0], y: calm ? 0 : [0, -1.5, 0, 0] }}
    transition={{ duration: calm ? 0 : 3.4, repeat: calm ? 0 : Infinity, repeatDelay: 1.1, ease: 'easeInOut' }}>
    <MessageCircle size={size} strokeWidth={1.75} />
    <motion.span className="brand-eyes" initial={calm ? false : { x: 0, y: 0, scaleY: 1 }}
      animate={{
        x: calm ? 0 : [0, -glance, -glance, glance, glance, 0],
        y: calm ? 0 : [0, 0, -glance * .55, -glance * .55, 0, 0],
        scaleY: calm ? 1 : [1, 1, 1, 1, .26, 1],
      }}
      transition={{
        duration: calm ? 0 : 3.4, times: [0, .18, .37, .6, .82, 1],
        repeat: calm ? 0 : Infinity, repeatDelay: 1.1, ease: 'easeInOut',
      }}>
      <i /><i />
    </motion.span>
  </motion.span>
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  const calm = useContext(MotionConfigContext).reducedMotion === 'always'
  return <motion.span className={'wordmark ' + (compact ? 'wordmark-compact' : '')}
    initial={calm ? false : { opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: calm ? 0 : .44, ease: 'easeOut' }}>
    <BrandMark size={compact ? 19 : 22} />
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
