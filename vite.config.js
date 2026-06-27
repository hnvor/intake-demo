import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Local dev: Vite serves the SPA and proxies /api/* to the local Express dev-server
// (dev-server.mjs) which holds the OpenRouter key. On Vercel, /api/*.js run as
// serverless functions and this proxy is irrelevant.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
})
