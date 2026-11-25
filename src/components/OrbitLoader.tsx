import { useContext, useId, useLayoutEffect, useRef } from 'react'
import { MotionConfigContext, useReducedMotion } from 'motion/react'
import { orbitCompanion } from '../brand'
import { afterStartup } from '../startupReady'
import { OrbitGradient } from './OrbitGradient'

const CENTER = 36
const INTERNAL_ORBIT_DURATION = 1150
const BREAKOUT_DURATION = 480
const ROTATION_DURATION = 1050
const GLOW_CYCLE_DURATION = 1450
const BODY_TRANSFORM = 'translate(6.12 6.12) scale(.83)'
const toRadians = (angle: number) => angle * Math.PI / 180
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
const point = (rx: number, ry: number, angle: number) => {
  const theta = toRadians(angle)
  return [CENTER + rx * Math.cos(theta), CENTER + ry * Math.sin(theta)]
}
const xy = (p: number[]) => p.map(n => n.toFixed(3)).join(' ')

function orbitAt(progress: number, idleProgress = 1) {
  // Start with a closed, tilted ring that rocks around the bubble in its own plane.
  const idleEase = idleProgress * idleProgress * (3 - 2 * idleProgress)
  const internalTilt = mix(-20, -31, idleEase)
  const internalHeight = mix(10.3, 8.9, idleEase)
  // One continuous ellipse: open the gap while expanding both axes into a circle.
  const ease = progress * progress * (3 - 2 * progress)
  const rx = mix(26.2, 33.4, ease)
  const ry = mix(internalHeight, 33.4, ease)
  const tilt = mix(internalTilt, 0, ease)
  const sweep = mix(360, 104, ease)
  // Reach exactly the angular velocity of the external spinner at the handoff.
  const head = 360 + (360 / ROTATION_DURATION) * BREAKOUT_DURATION * progress * progress / 2
  const tail = head - sweep
  const start = point(rx, ry, tail)
  const mid = point(rx, ry, tail + sweep / 2)
  const end = point(rx, ry, head)
  const arc = `A${rx.toFixed(3)} ${ry.toFixed(3)} 0 0 1`
  return {
    d: `M${xy(start)}${arc} ${xy(mid)}${arc} ${xy(end)}`,
    tilt,
    stroke: mix(4.35, 3.9, ease),
    star: 1 - ease,
  }
}

export function OrbitLoader({ size }: { size: number }) {
  const context = useContext(MotionConfigContext)
  const systemCalm = useReducedMotion()
  const calm = context.reducedMotion === 'always' || (context.reducedMotion !== 'never' && systemCalm)
  const id = 'loader-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const arc = useRef<SVGPathElement>(null)
  const spin = useRef<SVGGElement>(null)
  const gradient = useRef<SVGLinearGradientElement>(null)
  const back = useRef<SVGRectElement>(null)
  const star = useRef<SVGGElement>(null)
  const initial = orbitAt(calm ? 1 : 0, 0)

  useLayoutEffect(() => {
    const ring = arc.current
    const rotor = spin.current
    const light = gradient.current
    const backHalf = back.current
    const spark = star.current
    if (!ring || !rotor || !light || !backHalf || !spark) return

    // Match the logo's gradient rotation, easing its speed during the breakout
    // so the light never jumps between the two animation phases.
    function paintLight(elapsed: number) {
      const internalSpeed = 360 / INTERNAL_ORBIT_DURATION
      const externalSpeed = 360 / GLOW_CYCLE_DURATION
      const t = Math.max(0, elapsed - INTERNAL_ORBIT_DURATION)
      const transition = Math.min(BREAKOUT_DURATION, t)
      const angle = internalSpeed * Math.min(elapsed, INTERNAL_ORBIT_DURATION)
        + internalSpeed * transition
        + (externalSpeed - internalSpeed) * transition * transition / (2 * BREAKOUT_DURATION)
        + externalSpeed * Math.max(0, t - BREAKOUT_DURATION)
      light!.setAttribute('gradientTransform', `rotate(${(angle % 360).toFixed(3)} .5 .5)`)
    }

    function paint(progress: number, idleProgress = 1) {
      const pose = orbitAt(progress, idleProgress)
      ring!.setAttribute('d', pose.d)
      ring!.setAttribute('stroke-width', String(pose.stroke))
      ring!.setAttribute('transform', `rotate(${pose.tilt} 36 36)`)
      backHalf!.setAttribute('transform', `rotate(${pose.tilt} 36 36)`)
      spark!.setAttribute('opacity', String(pose.star))
      spark!.setAttribute('transform', `translate(64.2 8.7) scale(${.25 + .75 * pose.star}) translate(-64.2 -8.7)`)
    }

    rotor.removeAttribute('data-spinning')
    paintLight(0)
    if (calm) {
      paint(1)
      return
    }

    paint(0, 0)
    let frame = 0
    const stopWaiting = afterStartup(() => {
      let start: number | undefined
      let spinStarted: number | undefined
      const step = (now: number) => {
        start ??= now
        const elapsed = now - start
        paintLight(elapsed)
        if (spinStarted === undefined) {
          const idle = Math.min(1, elapsed / INTERNAL_ORBIT_DURATION)
          const progress = Math.max(0, Math.min(1, (elapsed - INTERNAL_ORBIT_DURATION) / BREAKOUT_DURATION))
          paint(progress, idle)
          if (progress === 1) {
            spinStarted = now
            rotor.setAttribute('data-spinning', 'true')
          }
        }
        frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    })
    return () => {
      stopWaiting()
      cancelAnimationFrame(frame)
      rotor.removeAttribute('data-spinning')
    }
  }, [calm])

  return <span className="brand-glyph companion-motion orbit-loader" data-mode="loading" data-calm={calm ? 'true' : undefined}
    style={{ width: size, height: size }} aria-hidden="true">
    <svg className="companion-svg" viewBox="0 0 72 72" fill="none" focusable="false" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-body'} x1="0" y1="0" x2=".25" y2="1">
          <stop stopColor="currentColor" />
          <stop offset=".62" stopColor="currentColor" />
          <stop offset="1" stopColor="var(--companion-accent)" />
        </linearGradient>
        <OrbitGradient id={id + '-light'} gradientRef={gradient} />
        <clipPath id={id + '-back'}>
          <rect ref={back} x="-36" y="-36" width="144" height="72" transform={`rotate(${initial.tilt} 36 36)`} />
        </clipPath>
        <mask id={id + '-depth'} maskUnits="userSpaceOnUse" x="-8" y="-8" width="88" height="88">
          <rect x="-8" y="-8" width="88" height="88" fill="white" />
          <g clipPath={`url(#${id}-back)`}>
            <path d={orbitCompanion.silhouette} transform={BODY_TRANSFORM} fill="black" />
          </g>
        </mask>
      </defs>
      <g transform={BODY_TRANSFORM}>
        <path d={orbitCompanion.body} fill={`url(#${id}-body)`} fillRule="evenodd" />
        <g className="companion-face">
          <g className="companion-eyes" fill="currentColor">
            <ellipse cx="32" cy="31" rx="2.65" ry="4.6" />
            <ellipse cx="44.5" cy="31" rx="2.65" ry="4.6" />
          </g>
        </g>
        <g ref={star} opacity={initial.star}>
          <path d={orbitCompanion.sparkle} fill="currentColor" />
        </g>
      </g>
      <g ref={spin} className="orbit-loader-rotor" mask={`url(#${id}-depth)`}>
        <path ref={arc} d={initial.d} transform={`rotate(${initial.tilt} 36 36)`}
          stroke={`url(#${id}-light)`} strokeWidth={initial.stroke} strokeLinecap="round" fill="none" />
      </g>
    </svg>
  </span>
}
