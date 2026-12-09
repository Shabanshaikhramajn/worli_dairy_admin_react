# Dairy Delivery — Admin Panel

React 19 + TypeScript + Vite web panel for operations: dashboard, demand, customers, riders, products, offers, complaints, reports and settings. English and Hindi, light and dark theme.

## Requirements
- Node.js 22+

## Run
```bash
npm install
npm run dev       # http://localhost:5173 — API requests are proxied to the backend
npm run build     # type-check + production build into dist/
npm run preview   # serve the build locally
```
By default the dev server proxies `/api` and `/uploads` to the deployed backend (`https://dairy-delivery-api.onrender.com`). To use a local backend:
```bash
DEV_API_URL=http://localhost:4000 npm run dev
```
Sign in with phone `9999999999` and OTP `123456`.

## Structure
```
src/
  pages/        Dashboard, Demand, Customers, Riders, Products, Offers, Complaints, Reports, Settings, Login
  components/   shared UI (tables, skeleton loaders, modals)
  api.ts        API client      i18n.tsx   English/Hindi      theme.tsx   light/dark
```

## Deploy to Netlify
`netlify.toml` is included: it builds with `VITE_BASE=/ npm run build`, publishes `dist`, and forwards `/api/*` and `/uploads/*` to the Render backend. Connect the repo, set the base directory to `admin`, and deploy. If the backend URL changes, update the two redirects in `netlify.toml`.

When the backend serves the panel itself (Docker/Render single service), it is available at `/admin/` and the default `VITE_BASE` applies.
