import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// The backend serves the panel at /admin, so the default base is "/admin/". Netlify serves it from the site root,
// so its build sets VITE_BASE=/ (see netlify.toml).
// In `npm run dev` the API is proxied to DEV_API_URL if set, otherwise to the deployed backend on Render.
// To use a backend on your own computer: DEV_API_URL=http://localhost:4000 npm run dev
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = process.env.DEV_API_URL || env.DEV_API_URL || 'https://dairy-delivery-api.onrender.com';
  return {
    base: process.env.VITE_BASE || '/admin/',
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': { target, changeOrigin: true, secure: true },
        '/uploads': { target, changeOrigin: true, secure: true },
      },
    },
  };
});
