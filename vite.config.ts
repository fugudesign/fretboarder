import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import viteTsConfigPaths from 'vite-tsconfig-paths';
import { launchScript } from './src/pwa/launch';

export default defineConfig({
  cacheDir: './node_modules/.vite/fretboarder',
  base: './',
  server: {
    port: 4200,
    host: 'localhost',
  },
  preview: {
    port: 4300,
    host: 'localhost',
  },
  plugins: [
    react(),
    viteTsConfigPaths({
      root: './',
    }),
    {
      // L'écran de lancement décide avant le premier affichage (src/pwa/launch.ts).
      name: 'fretboarder:launch',
      transformIndexHtml: () => [
        { tag: 'script', children: launchScript(), injectTo: 'head-prepend' },
      ],
    },
    VitePWA({
      // skipWaiting + clientsClaim ; l'enregistrement et la mise à jour à l'ouverture sont les
      // nôtres (src/pwa/register.ts, docs/specs/pwa-update.md).
      registerType: 'autoUpdate',
      injectRegister: false,
      devOptions: {
        enabled: false,
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        cleanupOutdatedCaches: true,
        // La nouvelle version prend la main dès son installation (src/pwa/register.ts).
        skipWaiting: true,
        clientsClaim: true,
        sourcemap: true,
      },
      manifest: {
        name: 'FretBoarder',
        short_name: 'FretBoarder',
        description:
          'FretBoarder is an application to visualize different scales on the instrument neck.',
        icons: [
          {
            src: '/icons/manifest-icon-192.maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/manifest-icon-192.maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/manifest-icon-512.maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/manifest-icon-512.maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        theme_color: '#8D8232',
        background_color: '#8D8232',
        display: 'standalone',
        scope: '/',
        start_url: '/',
      },
    }),
  ],

  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    cache: { dir: './node_modules/.vitest' },
  },
});
