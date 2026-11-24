import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'unsaid-offline-assets',
      apply: 'build',
      generateBundle(_, bundle) {
        const assets = Object.keys(bundle).filter(path => path.startsWith('assets/'))
        this.emitFile({
          type: 'asset',
          fileName: 'offline-assets.json',
          source: JSON.stringify(assets.map(path => '/' + path)),
        })
      },
    },
  ],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['yolonda-electrotypic-rebeca.ngrok-free.dev'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-core'
        },
      },
    },
  },
})
