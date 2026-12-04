import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function preloadAboveFoldFonts() {
  return {
    name: 'preload-above-fold-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx?.bundle) return html;
        const targets = ['archivo-latin-wdth-normal', 'inter-latin-wght-normal'];
        const preloadLinks = Object.keys(ctx.bundle)
          .filter((fileName) =>
            fileName.endsWith('.woff2') && targets.some((prefix) => fileName.includes(prefix))
          )
          .sort()
          .map(
            (fileName) =>
              `    <link rel="preload" as="font" type="font/woff2" href="./${fileName}" crossorigin />`
          )
          .join('\n');

        if (!preloadLinks) return html;
        return html.replace('</head>', `${preloadLinks}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), preloadAboveFoldFonts()],
  build: {
    // Target modern browsers for smaller, faster output
    target: 'es2020',
    // Raise warning threshold — GSAP is intentionally large
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Vite 8 (rolldown) requires manualChunks as a function
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/gsap')) {
            return 'vendor-gsap';
          }
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
        },
      },
    },
    // CSS code splitting
    cssCodeSplit: true,
    // Vite 8 uses OXC (oxc-minifier) by default — do not specify 'esbuild'
    // minify: 'oxc' is the default and fastest option in Vite 8
    sourcemap: false,
  },
});
