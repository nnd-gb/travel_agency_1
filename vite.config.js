import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dbSync from './vite-plugin-db-sync.js'

export default defineConfig({
  plugins: [vue(), dbSync()],
  // db.json est réécrit par l'application : on évite tout rechargement de page à chaque sauvegarde
  server: { watch: { ignored: ['**/data/db.json', '**/data/db.json.tmp'] } },
})
