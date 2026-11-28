import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/Proyecto_Drop/',
  server: {
    port: 3000,
    open: false
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          exceljs: ['exceljs'],
          dexie: ['dexie', 'dexie-react-hooks'],
          vendor: ['react', 'react-dom', 'lucide-react']
        }
      }
    }
  }
});
