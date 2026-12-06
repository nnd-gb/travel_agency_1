import './style.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initStore } from './store'

// 1. on lit data/db.json et on le charge en localStorage, 2. on monte l'application
initStore().then(() => {
  createApp(App).use(router).mount('#app')
})
