import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^triply-shared\/(.+)$/,
        replacement: path.resolve(__dirname, "../triply-shared/$1"),
      },
      {
        find: "triply-shared",
        replacement: path.resolve(__dirname, "../triply-shared/index.ts"),
      },
    ],
  },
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
