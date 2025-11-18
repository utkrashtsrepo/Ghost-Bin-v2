import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        download: 'download.html'
      }
    }
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/download': 'http://localhost:3000'
    }
  }
});
