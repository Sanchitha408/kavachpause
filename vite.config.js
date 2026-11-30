import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        // 127.0.0.1 avoids "localhost" resolving to IPv6 ::1 where the API
        // (listening on IPv4) would refuse the connection.
        target: process.env.API_PROXY_TARGET || 'http://127.0.0.1:8787',
        changeOrigin: false,
        configure: (proxy) => {
          proxy.on('error', (error, req, res) => {
            console.error(
              `[vite] /api proxy could not reach the API (${error.code || error.message}). Start it with "npm run dev:api" or run "npm run dev".`,
            )
            if (!res || res.headersSent || res.writableEnded) return
            res.writeHead(503, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'server_unavailable' }))
          })
        },
      },
    },
  },
})
