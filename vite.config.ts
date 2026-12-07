import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Built with base "/admin/" because the backend serves the panel at /admin. In `npm run dev` the API is proxied.
export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:4000', '/uploads': 'http://localhost:4000' },
  },
});
