import { defineConfig } from 'vite';

// `base: './'` keeps asset URLs relative so the same build works when served
// from a sub-path or wrapped by Capacitor later on.
export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 5173
  },
  build: {
    target: 'es2020',
    sourcemap: true,
    chunkSizeWarningLimit: 1600
  }
});
