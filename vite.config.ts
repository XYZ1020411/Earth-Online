import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) return 'vendor-react';
          if (id.includes('/maplibre-gl/')) return 'vendor-globe-map';
          if (id.includes('/leaflet/') || id.includes('/react-leaflet/')) return 'vendor-map';
          if (id.includes('/lucide-react/')) return 'vendor-icons';
          return 'vendor-shared';
        }
      }
    }
  }
});
