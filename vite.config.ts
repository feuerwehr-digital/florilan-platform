import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Allow Docker access
    port: 5173,
    watch: {
      // Use polling for Windows Docker volume mounts (inotify doesn't work)
      usePolling: true,
      interval: 500,
    },
    proxy: {
      // Proxy /api requests to backend in development
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3001',
        changeOrigin: true,
      },
      '/health': {
        target: process.env.VITE_API_URL || 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
