import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    proxy: {
      // CORS 后备：当 settings 选择 proxy 模式时，前端请求 /api/deepseek/* 会被转发到 DeepSeek。
      // 深入接入后可替换为你自己的后端转发服务。
      '/api/deepseek': {
        target: 'https://api.deepseek.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/deepseek/, ''),
      },
    },
  },
})

