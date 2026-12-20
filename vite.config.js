import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React app calls /api/*, and Vite forwards it to the NestJS backend (without the /api prefix).
const api = {
  '/api': {
    target: process.env.VITE_API_PROXY || 'http://localhost:3000',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, ''),
  },
};

export default defineConfig({
  plugins: [react()],
  base: './',
  server: { proxy: api },
  preview: { proxy: api },
});
