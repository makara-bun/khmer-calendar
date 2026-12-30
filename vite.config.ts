import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Relative paths, so the build works in a subfolder such as github.io/<repo>/
  base: './',
  plugins: [vue()],
  server: { port: 5190 },
})
