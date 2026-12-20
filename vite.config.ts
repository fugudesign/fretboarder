import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { ManifestOptions, VitePWA } from 'vite-plugin-pwa';
import viteTsConfigPaths from 'vite-tsconfig-paths';
import { launchScript } from './src/pwa/launch';
// Source unique du manifest, tenue à jour par `yarn gen:pwa` (icônes)
import manifest from './src/pwa/manifest.json' with { type: 'json' };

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
      manifest: manifest as Partial<ManifestOptions>,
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
