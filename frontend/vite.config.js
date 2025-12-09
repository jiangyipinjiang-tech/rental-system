import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    // 强制使用 IPv4 地址并将代理指向后端实际运行的端口（5007）
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5007',
        changeOrigin: true
      }
    }
  }
});