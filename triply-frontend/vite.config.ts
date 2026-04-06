import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/plan": "http://localhost:8000",
      "/refine": "http://localhost:8000",
      "/trips": "http://localhost:8000",
      "/wallet": "http://localhost:8000",
      "/pois": "http://localhost:8000",
    },
  },
})
