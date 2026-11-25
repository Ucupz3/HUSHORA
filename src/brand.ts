// Orbit Companion — shared geometry for the live mark and browser/app icons.
export const orbitCompanion = {
  body: 'M36.5 8.5C50.5 8.5 61.6 19.1 61.6 32.8C61.6 46.5 50.7 57.2 36.5 57.2C32.2 57.2 28 56.2 24.3 54.4L12.1 61.1C9.8 62.4 8.3 60.9 9.2 58.7L14.4 46.3C11.2 42.3 9.6 37.8 9.6 32.8C9.6 19.1 21.4 8.5 36.5 8.5ZM36.5 14.4C24.7 14.4 15.6 22.4 15.6 32.8C15.6 43.2 24.7 51.3 36.5 51.3C47.7 51.3 55.6 43 55.6 32.8C55.6 22.5 47.7 14.4 36.5 14.4Z',
  silhouette: 'M36.5 8.5C50.5 8.5 61.6 19.1 61.6 32.8C61.6 46.5 50.7 57.2 36.5 57.2C32.2 57.2 28 56.2 24.3 54.4L12.1 61.1C9.8 62.4 8.3 60.9 9.2 58.7L14.4 46.3C11.2 42.3 9.6 37.8 9.6 32.8C9.6 19.1 21.4 8.5 36.5 8.5Z',
  // A single annulus in its own plane. The inner ellipse is slightly offset
  // so the near rim is wider, with a continuous transition at each side.
  ring: 'M-34 0A34 14.6 0 1 0 34 0A34 14.6 0 1 0 -34 0ZM-29.1 -.9A29.1 10.2 0 1 0 29.1 -.9A29.1 10.2 0 1 0 -29.1 -.9Z',
  ringTransform: 'translate(36 36) rotate(-20)',
  sparkle: 'M64.2 1.7C65.2 6.4 66.3 7.7 71 8.7C66.3 9.7 65.2 11 64.2 15.7C63.2 11 62 9.7 57.4 8.7C62 7.7 63.2 6.4 64.2 1.7Z',
} as const

function mixWithWhite(hex: string, amount: number) {
  const rgb = hex.match(/^#([0-9a-f]{6})$/i)?.[1]
  if (!rgb) return '#ffffff'
  return '#' + [0, 2, 4].map(i =>
    Math.round(parseInt(rgb.slice(i, i + 2), 16) * (1 - amount) + 255 * amount)
      .toString(16).padStart(2, '0'),
  ).join('')
}

export function orbitIconSvg({
  accent = '#ef9b86',
  deep = '#a64232',
  monochrome = false,
  maskable = false,
}: { accent?: string; deep?: string; monochrome?: boolean; maskable?: boolean } = {}) {
  const white = '#f6f4ef'
  const light = monochrome ? white : accent
  const shade = monochrome ? '#aaa8a4' : deep
  // Match the theme's soft highlight used by the live companion.
  const highlight = mixWithWhite(light, .66)
  const scale = maskable ? .62 : .86
  const offset = (72 - 72 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="${white}"/><stop offset=".62" stop-color="${white}"/><stop offset="1" stop-color="${light}"/></linearGradient>
      <linearGradient id="ring" gradientUnits="userSpaceOnUse" x1="-32" y1="6" x2="32" y2="-8">
        <stop stop-color="${highlight}"/><stop offset=".31" stop-color="${light}"/>
        <stop offset=".55" stop-color="${light}"/><stop offset="1" stop-color="${shade}"/>
      </linearGradient>
      <clipPath id="front-clip"><rect x="-36" y="0" width="72" height="18"/></clipPath>
      <mask id="back-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="72" height="72"><rect width="72" height="72" fill="#fff"/><path d="${orbitCompanion.silhouette}" fill="#000"/></mask>
    </defs>
    <rect width="72" height="72" rx="${maskable ? 0 : 20}" fill="#171615"/>
    <g transform="translate(${offset} ${offset}) scale(${scale})">
      <g mask="url(#back-mask)"><g transform="${orbitCompanion.ringTransform}">
        <path d="${orbitCompanion.ring}" fill="url(#ring)" fill-rule="evenodd"/>
      </g></g>
      <path d="${orbitCompanion.body}" fill="url(#body)" fill-rule="evenodd"/>
      <ellipse cx="32" cy="31" rx="2.65" ry="4.6" fill="${white}"/>
      <ellipse cx="44.5" cy="31" rx="2.65" ry="4.6" fill="${white}"/>
      <g transform="${orbitCompanion.ringTransform}">
        <path d="${orbitCompanion.ring}" fill="url(#ring)" fill-rule="evenodd" clip-path="url(#front-clip)"/>
      </g>
      <path d="${orbitCompanion.sparkle}" fill="${white}"/>
    </g>
  </svg>`
}
