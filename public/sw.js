const CACHE_NAME = 'unsaid-shell-v23'
const APP_SHELL = [
  '/', '/manifest.webmanifest', '/icon.svg', '/icon-maskable.svg', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png', '/companion-motion.css', '/startup.css', '/startup-font.woff2', '/media/kopi-filter.jpg',
  '/media/demo/mrt-bundaran-hi.webp', '/media/demo/perpustakaan-cikini.webp',
  '/media/demo/bakso-bihun.webp', '/media/demo/langit-jakarta.webp',
  '/media/demo/avatar-bayu.webp', '/media/demo/avatar-tari.webp', '/media/demo/credits.txt',
  // Native iPhone launch images (also available offline).
  '/launch/ios-640x1136.png',
  '/launch/ios-750x1334.png',
  '/launch/ios-1242x2208.png',
  '/launch/ios-1080x2340.png',
  '/launch/ios-1125x2436.png',
  '/launch/ios-828x1792.png',
  '/launch/ios-1242x2688.png',
  '/launch/ios-1170x2532.png',
  '/launch/ios-1179x2556.png',
  '/launch/ios-1284x2778.png',
  '/launch/ios-1290x2796.png',
  '/launch/ios-1206x2622.png',
  '/launch/ios-1320x2868.png',
]

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const manifest = await fetch('/offline-assets.json', { cache: 'reload' })
    if (!manifest.ok) throw new Error('Daftar aset offline gagal dimuat')
    const files = await manifest.json()
    const cache = await caches.open(CACHE_NAME)
    await cache.addAll([...APP_SHELL, ...files])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys
      .filter(key => key.startsWith('unsaid-shell-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME)
    try {
      const response = await fetch(request)
      if (response.ok) {
        try { await cache.put(request, response.clone()) } catch { /* Storage can be full. */ }
      }
      return response
    } catch {
      const cached = await cache.match(request)
      if (cached) return cached
      if (request.mode === 'navigate') {
        const shell = await cache.match('/')
        if (shell) return shell
      }
      return Response.error()
    }
  })())
})
