import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const unbundledAssets = [
  'src/assets/images/project_portfolio_preview_1795617181125.jpg',
  'src/assets/images/portrait_christine_hero_20261207.jpg',
  'src/assets/images/project_future_preview_1795617181327.jpg',
  'src/assets/images/project_nutritrack_preview_1795617180502.jpg',
  'src/assets/images/portrait_christine_about_1795617180434.jpg',
];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'emit-unbundled-src-assets',
        apply: 'build',
        generateBundle() {
          for (const assetPath of unbundledAssets) {
            this.emitFile({
              type: 'asset',
              fileName: assetPath,
              source: fs.readFileSync(path.resolve(__dirname, assetPath)),
            });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
