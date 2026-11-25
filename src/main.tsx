import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/dm-sans/wght.css'
import 'glisse/styles.css'
import './styles.css'
import './reader.css'
import './interactions.css'
import './landing.css'
import './messages.css'
import './loading-music.css'
import './brand.css'
import { primaryColors } from './appearance'

const userAgent = navigator.userAgent
const isAndroid = /Android/i.test(userAgent)
const isIOS = /iPhone|iPad|iPod/i.test(userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
document.documentElement.dataset.platform = isAndroid ? 'android' : isIOS ? 'ios' : 'other'



const startup = document.getElementById('startup')
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
try {
  if (startup) {
    const dark = true
    startup.dataset.theme = 'dark'
    startup.dataset.calm = String(reduceMotion.matches)
    const paletteId = JSON.parse(localStorage.getItem('unsaid:primary-color') ?? '"terracotta"')
    const palette = primaryColors.find(color => color.id === paletteId) ?? primaryColors[0]
    startup.style.setProperty('--startup-accent', dark ? palette.dark : palette.solid)
    startup.style.setProperty('--startup-deep', palette.solid)
  }
} catch { /* Defaults apply if storage is unavailable. */ }

// The splash can move before React mounts, while still respecting reduced motion.
if (startup && !reduceMotion.matches) {
  const light = startup.querySelector<SVGAnimationElement>('#startup-ring-light')
  light?.beginElement?.()
}

function StartupReady() {
  React.useEffect(() => {
    if (!startup) return
    const calm = reduceMotion.matches || startup.dataset.calm === 'true'
    const timer = window.setTimeout(() => {
      startup.setAttribute('aria-hidden', 'true')
      startup.classList.add('is-ready')
      window.setTimeout(() => startup.remove(), calm ? 0 : 165)
    }, calm ? 0 : Math.max(0, 1450 - performance.now()))
    return () => window.clearTimeout(timer)
  }, [])
  return null
}

import('./App').then(({ default: App }) => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode><App /><StartupReady /></React.StrictMode>,
  )
}).catch(() => { if (startup) startup.dataset.failed = 'true' })

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => undefined))
}
