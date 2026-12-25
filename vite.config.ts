import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
    // Photos load as their own files, so the page code stays small.
    assetsInlineLimit: 4096,
  },
});
