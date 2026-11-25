// Orbit Companion — shared geometry for the live mark and browser/app icons.
export const orbitCompanion = {
  body: 'M36.5 8.5C50.5 8.5 61.6 19.1 61.6 32.8C61.6 46.5 50.7 57.2 36.5 57.2C32.2 57.2 28 56.2 24.3 54.4L12.1 61.1C9.8 62.4 8.3 60.9 9.2 58.7L14.4 46.3C11.2 42.3 9.6 37.8 9.6 32.8C9.6 19.1 21.4 8.5 36.5 8.5ZM36.5 14.4C24.7 14.4 15.6 22.4 15.6 32.8C15.6 43.2 24.7 51.3 36.5 51.3C47.7 51.3 55.6 43 55.6 32.8C55.6 22.5 47.7 14.4 36.5 14.4Z',
  silhouette: 'M36.5 8.5C50.5 8.5 61.6 19.1 61.6 32.8C61.6 46.5 50.7 57.2 36.5 57.2C32.2 57.2 28 56.2 24.3 54.4L12.1 61.1C9.8 62.4 8.3 60.9 9.2 58.7L14.4 46.3C11.2 42.3 9.6 37.8 9.6 32.8C9.6 19.1 21.4 8.5 36.5 8.5Z',
  back: 'M5.1 46.9C1.8 38.6 18.9 28.2 34.9 22.8C50.9 17.4 63.4 17 66.5 25',
  front: 'M5.1 46.9C8.3 55 22 54.5 38.2 49.1C54.4 43.7 69.8 33.3 66.5 25',
  loop: 'M5.1 46.9C8.3 55 22 54.5 38.2 49.1C54.4 43.7 69.8 33.3 66.5 25C63.4 17 50.9 17.4 34.9 22.8C18.9 28.2 1.8 38.6 5.1 46.9Z',
  sparkle: 'M64.2 1.7C65.2 6.4 66.3 7.7 71 8.7C66.3 9.7 65.2 11 64.2 15.7C63.2 11 62 9.7 57.4 8.7C62 7.7 63.2 6.4 64.2 1.7Z',
} as const

export function orbitIconSvg({
  accent = '#ef9b86',
  deep = '#a64232',
  monochrome = false,
  maskable = false,
}: { accent?: string; deep?: string; monochrome?: boolean; maskable?: boolean } = {}) {
  const white = '#f6f4ef'
  const light = monochrome ? white : accent
  const shade = monochrome ? '#aaa8a4' : deep
  const scale = maskable ? .62 : .86
  const offset = (72 - 72 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${white}"/><stop offset=".62" stop-color="${white}"/><stop offset="1" stop-color="${light}"/></linearGradient>
      <linearGradient id="ring" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${white}"/><stop offset=".28" stop-color="${light}"/><stop offset=".69" stop-color="${shade}" stop-opacity=".7"/><stop offset="1" stop-color="${shade}" stop-opacity="0"/></linearGradient>
      <linearGradient id="back-ring" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${light}"/><stop offset=".55" stop-color="${light}" stop-opacity=".6"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></linearGradient>
      <mask id="back-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="72" height="72"><rect width="72" height="72" fill="#fff"/><path d="${orbitCompanion.silhouette}" fill="#000"/></mask>
    </defs>
    <rect width="72" height="72" rx="${maskable ? 0 : 20}" fill="#171615"/>
    <g transform="translate(${offset} ${offset}) scale(${scale})">
      <path d="${orbitCompanion.back}" fill="none" stroke="url(#back-ring)" stroke-width="4" stroke-linecap="round" opacity=".82" mask="url(#back-mask)"/>
      <path d="${orbitCompanion.body}" fill="url(#body)" fill-rule="evenodd"/>
      <ellipse cx="32" cy="31" rx="2.65" ry="4.6" fill="${white}"/>
      <ellipse cx="44.5" cy="31" rx="2.65" ry="4.6" fill="${white}"/>
      <path d="${orbitCompanion.front}" fill="none" stroke="url(#ring)" stroke-width="6.1" stroke-linecap="round"/>
      <path d="${orbitCompanion.sparkle}" fill="${white}"/>
    </g>
  </svg>`
}
