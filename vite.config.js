import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const ogSiteUrl = (
  process.env.CF_PAGES_URL || 'https://logicalreality.github.io'
).replace(/\/+$/, '')

function ogSiteUrlPlugin() {
  return {
    name: 'og-site-url',
    transformIndexHtml(html) {
      return html.replaceAll('%OG_SITE_URL%', ogSiteUrl)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), ogSiteUrlPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
