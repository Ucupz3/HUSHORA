import type { Ref } from 'react'

// All live Orbit Companion variants use this exact moving light.
export function OrbitGradient({ id, duration, gradientRef }: {
  id: string
  duration?: string
  gradientRef?: Ref<SVGLinearGradientElement>
}) {
  return <linearGradient ref={gradientRef} id={id} gradientUnits="objectBoundingBox" x1="0" y1=".65" x2="1" y2=".35">
    <stop stopColor="var(--companion-glint)" />
    <stop offset=".18" stopColor="var(--companion-glint)" />
    <stop offset=".43" stopColor="var(--companion-accent)" />
    <stop offset=".72" stopColor="var(--companion-accent)" />
    <stop offset="1" stopColor="var(--companion-orbit-shadow)" />
    {duration && <animateTransform attributeName="gradientTransform" type="rotate"
      from="0 .5 .5" to="360 .5 .5" dur={duration} repeatCount="indefinite" />}
  </linearGradient>
}
