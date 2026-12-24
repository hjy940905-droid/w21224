import { defineConfig } from 'vite';

export default defineConfig({
  base: '/w21224/',
  server: {
    port: 5173,
    strictPort: false,
    host: true,
  },
});
