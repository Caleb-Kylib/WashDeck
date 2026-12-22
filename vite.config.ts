import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // "prompt" lets us show our own "Update available" toast instead of
      // reloading under a clerk who is halfway through entering a book.
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'WashDesk',
        short_name: 'WashDesk',
        description: 'Car wash management: daily entries, M-Pesa reconciliation and washer commissions.',
        theme_color: '#0F766E',
        background_color: '#F5F7F7',
        display: 'standalone',
        start_url: '/app',
        scope: '/',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks so app deploys don't bust the framework cache.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run)[\\/]/, priority: 30 },
            { name: 'query', test: /node_modules[\\/]@tanstack[\\/]/, priority: 20 },
            { name: 'forms', test: /node_modules[\\/](zod|react-hook-form|@hookform)[\\/]/, priority: 20 },
            { name: 'state', test: /node_modules[\\/](zustand|i18next|react-i18next)[\\/]/, priority: 20 },
          ],
        },
      },
    },
  },
});
