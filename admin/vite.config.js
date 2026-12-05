import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Separate app, separate port from the public site (frontend/ uses 5173) —
// kept on its own port so it can be exposed differently in deployment (see
// docker-compose.yml's admin service) instead of sharing the public one.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, proxy: { '/api': 'http://localhost:8000' } },
})
