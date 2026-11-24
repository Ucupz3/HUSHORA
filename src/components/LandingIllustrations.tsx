import { motion } from 'motion/react'

const fullTurn = 2 * Math.PI
const orbitSamples = Array.from({ length: 100 }, (_, index) => fullTurn * index / 100)
const orbitFrameCount = 24

function makeOrbitPath(radius: number, amplitude: number, phase: number) {
  const points = orbitSamples.map(angle => {
    // Narrow the crests and leave wider valleys so the wave reads at mobile sizes.
    const crest = ((1 + Math.cos(5 * angle - phase)) / 2) ** 5
    const drift = .22 * Math.sin(3 * angle + phase)
    const reach = radius + amplitude * (1.55 * crest - .48 + drift)
    const x = 200 + reach * Math.cos(angle)
    const y = 180 + reach * Math.sin(angle)
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return 'M' + points.join('L') + 'Z'
}

const heroOrbits = [150, 119, 89].map((radius, index) => {
  const frames = Array.from({ length: orbitFrameCount }, (_, frame) =>
    makeOrbitPath(radius, 22 - 2 * index, fullTurn * frame / orbitFrameCount + .18 * index))
  return { path: frames[0], waveform: [...frames, frames[0]].join(';') }
})

const closingPaths = [
  'M20 83C73 19 142 12 197 42S288 131 360 113S440 51 480 37',
  'M20 67C86 112 145 128 201 90S291 14 359 41S420 108 480 114',
  'M20 119C85 128 130 71 197 67S294 95 353 82S434 44 480 64',
]

export function LandingFlow({ closing = false, calm = false }: { closing?: boolean; calm?: boolean }) {
  return <svg className={closing ? 'landing-flow landing-flow-close' : 'landing-flow landing-flow-hero'}
    viewBox={closing ? '0 0 500 150' : '0 0 400 360'} fill="none" aria-hidden="true">
    {closing
      ? closingPaths.map((path, index) => <path key={path} className={'landing-flow-line landing-flow-line-' + index} d={path} />)
      : heroOrbits.map(({ path, waveform }, index) => <path key={path} className={'landing-flow-line landing-flow-line-' + index} d={path}>
        {!calm && <animate attributeName="d" values={waveform} dur="3.8s" repeatCount="indefinite" />}
      </path>)}
  </svg>
}

const draw = { hidden: { pathLength: 0 }, drawn: { pathLength: 1 } }

export function StoryIllustration({ calm }: { calm: boolean }) {
  return <motion.svg className="landing-story-drawing" viewBox="0 0 540 365" fill="none" aria-hidden="true"
    initial={calm ? false : 'hidden'} whileInView="drawn" viewport={{ once: true, amount: .3 }}>
    <path className="landing-sketch-guide" d="M31 284C88 309 156 326 236 323S410 302 500 272M66 97C111 54 154 38 218 31M441 77C475 88 502 109 513 140" />
    <motion.path className="landing-sketch-ink" d="M81 262C112 274 138 245 167 250C189 254 199 278 225 270C246 264 256 241 273 232"
      variants={draw} transition={{ duration: .9, ease: 'easeInOut' }} />
    <g className="landing-sketch-pencil">
      <path className="landing-sketch-paper" d="m74 258 14-41 66-74c4-4 11-5 16-1l13 12c5 4 5 11 1 16l-67 74-43 14Z" />
      <path className="landing-sketch-ink" d="m88 217 29 27m27-90 29 26M96 223l60-67m-78 89 10 9" />
      <path className="landing-sketch-guide" d="m68 217-23 8m20-20-13-2m26 72-14 10" />
    </g>
    <g className="landing-sketch-message">
      <path className="landing-sketch-primary" d="M201 70c17-16 141-20 166-3 20 13 24 89 5 105-13 11-60 14-108 12l-37 26 9-28c-22-2-38-7-44-15-14-16-11-85 9-97Z" />
      <motion.path className="landing-sketch-ink" d="M220 103c32-3 73-4 121-2m-120 24c43-2 88-2 132 0m-131 22c27 0 60 0 88 1"
        variants={draw} transition={{ duration: .72, delay: .12 }} />
    </g>
    <g className="landing-sketch-response">
      <path className="landing-sketch-secondary" d="M320 209c17-13 136-12 149 3 10 12 10 54-2 64-6 5-18 7-31 8l6 21-32-20c-41 0-84-1-93-12-11-12-10-54 3-64Z" />
      <motion.path className="landing-sketch-mint" d="M337 231c29-2 72-2 111 0m-111 22c22-1 50-1 74 0"
        variants={draw} transition={{ duration: .62, delay: .48 }} />
    </g>
    <path className="landing-sketch-gold" d="M406 82v26m-12-13h24m40 77v16m-8-8h16M150 108v20m-9-10h18" />
    <circle className="landing-sketch-mint" cx="490" cy="153" r="5" />
  </motion.svg>
}

const roomDrawings = {
  stories: [
    'M100 62c16-18 122-21 142-4 16 13 16 63 2 75-9 8-34 10-69 9l-31 24 7-24c-29-1-47-4-53-11-14-14-12-57 2-69Z',
    'M119 79h99m-99 19h77m-77 18h52m58 50 14 23 26-16c19-1 36-3 42-12 9-13 7-39-4-46-11-8-30-10-48-9m-1 43h27',
  ],
  coffee: [
    'M91 163h220m-199 11h179m-156-70h116v19c0 22-17 40-39 40h-38c-22 0-39-18-39-40Zm116 7h15a15 15 0 1 1 0 30h-20',
    'M160 86c-11-10 12-17 3-28m29 28c-11-10 12-17 3-28m29 28c-11-10 12-17 3-28M103 144V44h183v48m-91-48v11m-82 95h11',
  ],
  city: [
    'M65 160h270m-232 0V97h56v63m0 0V61h81v99m0 0V110h54v50m-117-99V46h45v15m-50 64h17m-17-18h17m17 0h16m-16 18h16m-31 35v-18h18v18m-94-33h10m-10-15h10m142 12h11m-11 14h11',
    'M89 180h221m-187 15h37m15 0h56m15 0h31m6-114a20 20 0 1 0-31-25m-155 4c1-6 6-10 12-10 5 0 9 2 12 6 7-1 12 1 15 7H86c1-2 5-4 11-3Z',
  ],
}

export function RoomIllustration({ kind, calm }: { kind: keyof typeof roomDrawings; calm: boolean }) {
  return <motion.svg className={'landing-room-drawing landing-room-drawing-' + kind} viewBox="0 0 400 230" fill="none" aria-hidden="true"
    initial={calm ? false : 'hidden'} animate="drawn" exit={calm ? undefined : { opacity: 0 }}>
    <path className="landing-sketch-guide" d="M67 174c-31-35-21-81 11-108 42-36 140-48 207-20 59 25 80 68 57 108-23 38-93 52-159 51-54-2-94-11-116-31Z" />
    {roomDrawings[kind].map((path, index) => <motion.path key={path} className={index === 0 ? 'landing-sketch-room-ink' : 'landing-sketch-muted'} d={path}
      variants={draw} transition={{ duration: calm ? 0 : .58, delay: calm ? 0 : index * .16, ease: 'easeOut' }} />)}
    <path className="landing-sketch-gold" d="M69 89v16m-8-8h16m249-32v22m-11-11h22" />
  </motion.svg>
}
