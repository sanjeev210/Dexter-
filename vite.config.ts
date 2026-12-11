import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

// Detect Termux/Android or explicit NO_PWA flag to avoid PWA plugin hang on closeBundle
const isTermux = (process.env.TERMUX_VERSION && process.env.TERMUX_VERSION.length > 0) ||
                 (process.env.PREFIX && process.env.PREFIX.includes('termux')) ||
                 process.env.NO_PWA === '1';

const pwaPlugin = isTermux ? null : VitePWA({
  registerType: 'autoUpdate',
  includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
  manifest: {
    name: 'Dexter - German Learning',
    short_name: 'Dexter',
    description: 'Free offline-capable German learning PWA for Hindi/English speakers',
    theme_color: '#1e3a5f',
    background_color: '#ffffff',
    display: 'standalone',
    orientation: 'portrait-primary',
    scope: '/Dexter-/',
    start_url: '/Dexter-/',
    icons: [
      { src: 'pwa-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
      { src: 'pwa-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any' },
      { src: 'pwa-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' }
    ],
    categories: ['education'],
    lang: 'en',
    dir: 'ltr'
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,json}'],
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'google-fonts-cache',
          expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
          cacheableResponse: { statuses: [0, 200] }
        }
      },
      {
        urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'gstatic-fonts-cache',
          expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
          cacheableResponse: { statuses: [0, 200] }
        }
      }
    ],
    navigateFallback: '/Dexter-/index.html',
    cleanupOutdatedCaches: true
  },
  devOptions: { enabled: true }
});

export default defineConfig({
  base: '/Dexter-/',
  plugins: [
    react(),
    pwaPlugin
  ].filter(Boolean),
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  build: {
    target: 'es2020',
    minify: 'esbuild',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          db: ['dexie'],
          search: ['flexsearch'],
          utils: ['date-fns']
        }
      }
    }
  },
  server: { port: 3000, host: true }
});