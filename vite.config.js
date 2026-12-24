import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-homepage-sources',
      apply: 'serve',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html.replace('css/style.css', 'src/index.css')
            .replace('defer src="js/site.min.js"', 'type="module" src="/js/main.js"')
        }
      }
    }
  ],
  server: { port: 3000, open: true },
  build: {
    lib: { entry: 'js/main.js', formats: ['iife'], name: 'Zovatek', fileName: () => 'site.min.js' },
    outDir: 'dist/js'
  }
})
