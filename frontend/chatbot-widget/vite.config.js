/**
 * vite.config.js — Chatbot Widget Build Configuration
 *
 * Builds the React widget as a self-contained IIFE bundle:
 *  - Single output file: chatbot.js
 *  - CSS injected inline via <style> tag (no separate .css file)
 *  - React bundled in (not externalized) so it works on any page
 *  - Output goes to ../../public/ for the embed test page
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';

export default defineConfig({
  plugins: [
    react(),
    // Inject CSS into the JS bundle — makes chatbot.js fully self-contained
    cssInjectedByJsPlugin(),
  ],

  // Dev server proxies API calls to the production backend on Render
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://banking-chatbot-backend-2756.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },

  build: {
    lib: {
      entry: 'src/main.jsx',
      name: 'BankingChatbot',    // Global name for the IIFE
      formats: ['iife'],
      fileName: () => 'chatbot.js',
    },
    rollupOptions: {
      // Do NOT externalize React — bundle it in so the widget is self-contained
      external: [],
    },
    outDir: '../../public',    // Output to the shared public folder
    emptyOutDir: false,        // Don't wipe the public folder (index.html lives there)
    sourcemap: false,
    minify: 'esbuild',
  },
});
