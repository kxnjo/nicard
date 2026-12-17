import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { wishesApi } from './wishes-api.js'

// https://vite.dev/config/
export default defineConfig({
  base: '/nicard/', // GitHub Pages serves the site from kxnjo.github.io/nicard/
  plugins: [
    react(),
    tailwindcss(),
    wishesApi({
      dataFile: fileURLToPath(new URL('./src/data/wishes.json', import.meta.url)),
      uploadsDir: fileURLToPath(new URL('./public/uploads', import.meta.url)),
    }),
  ],
})
