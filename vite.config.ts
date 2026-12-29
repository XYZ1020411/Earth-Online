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
          if (id.includes('/globe.gl/') || id.includes('/three-globe/') || id.includes('/three-render-objects/') || id.includes('/three-spritetext/') || id.includes('/three/')) return 'vendor-globe';
          if (id.includes('/leaflet/') || id.includes('/react-leaflet/')) return 'vendor-map';
          if (id.includes('/lucide-react/')) return 'vendor-icons';
          return 'vendor-shared';
        }
      }
    }
  }
});
