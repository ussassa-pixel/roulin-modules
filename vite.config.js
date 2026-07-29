import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 로컬 개발에서만 필요한 프록시.
// 프로덕션에선 roulin-fe의 Vercel rewrite가 이 앱을 같은 오리진(dev.roulin.ai/care/app)으로
// 서빙하므로 /api/roulin/... 호출에 기존 쿠키가 그대로 실린다. 로컬은 5173 ↔ 8000이라
// 교차 오리진이 되어 쿠키가 빠지므로, 여기서 같은 오리진처럼 만들어 준다.
const API_TARGET = process.env.VITE_API_PROXY || 'http://localhost:8000'

// https://vite.dev/config/
export default defineConfig({
  // roulin.ai/care(채팅 앱 라우트)의 iframe이 /care/app 프록시로 서빙되므로 에셋 경로를 /care/ 기준으로 빌드.
  base: '/care/app/',
  plugins: [react()],
  server: {
    ...(process.env.PORT ? { port: Number(process.env.PORT), strictPort: true } : {}),
    proxy: {
      '/api/roulin': { target: API_TARGET, changeOrigin: false },
    },
  },
})
