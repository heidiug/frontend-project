import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  // GitHub Pages 部署配置
  base: process.env.GITHUB_PAGES === "true" ? "/frontend-project/" : "/",
  build: {
    outDir: "dist",
    assetsDir: "assets",
  },
})
