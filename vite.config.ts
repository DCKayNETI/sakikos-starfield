import { copyFile } from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const base = '/' + (env.VITE_BASE_PATH || '').split('/').filter(Boolean).join('/')
  return {
    base: base === '/' ? '/' : base + '/',
    define: {
      __CHIBI_ACTION_ASSETS__: JSON.stringify(readdirSync(resolve('public/assets/chibi'))
        .filter(name => /-(walk|sleep|action)\.png$/.test(name))),
    },
    plugins: [
      react(),
      {
        name: 'github-pages-spa-fallback',
        apply: 'build',
        async writeBundle({ dir }) {
          const output = resolve(dir ?? 'dist')
          await copyFile(resolve(output, 'index.html'), resolve(output, '404.html'))
        },
      },
    ],
  }
})
