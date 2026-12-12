import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages serves the site from /smemate-v2/.
  base: process.env.GITHUB_PAGES ? '/smemate-v2/' : '/',
  plugins: [react()],
  server: { port: 5180, host: true },
})
