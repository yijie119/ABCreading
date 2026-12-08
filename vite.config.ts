import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'images/*.jpg'],
      manifest: {
        name: 'ABCreading · Michael & Lucy 英语绘本乐园',
        short_name: 'ABCreading',
        description: '专为 Michael 和 Lucy 打造的 RAZ 分级英语阅读、口语跟读、趣味写练玩与 Google AI 语音伴读 PWA',
        theme_color: '#1D6FE2',
        background_color: '#FFFBF2',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        icons: [
          {
            src: './icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: './icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff2}'],
      },
    }),
  ],
});
