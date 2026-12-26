import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor_react: ['react', 'react-dom', 'react-router-dom', 'react-helmet-async'],
          vendor_markdown: ['marked', 'prismjs', 'fuse.js'],
          vendor_katex: ['katex'],
        },
      },
    },
  },
  server: {
    port: 3000,
    host: true,
  },
});
