import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.jpg', 'apple-touch-icon.png', 'santa-rosa.png'],
      manifest: {
        name: 'Dízimo — Paróquia Santa Rosa de Lima',
        short_name: 'Dízimo PSRL',
        description: 'Controle de dízimo e ofertório da Paróquia Santa Rosa de Lima',
        lang: 'pt-BR',
        theme_color: '#9b5148',
        background_color: '#f7f4f5',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/maskable_icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallbackDenylist: [/^\/api/],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  server: {
    // Em desenvolvimento, /api vai para o NestJS
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('apexcharts')) return 'charts';
          if (id.includes('jspdf')) return 'pdf';
        },
      },
    },
  },
});
