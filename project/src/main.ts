import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './assets/main.css'
import { useAuthStore } from './stores/auth'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Initialize auth store
const authStore = useAuthStore()
authStore.initAuth()

// Create demo accounts if they don't exist
const existingUsers = JSON.parse(localStorage.getItem('users') || '[]')
if (existingUsers.length === 0) {
  const demoUsers = [
    {
      id: 1,
      email: 'admin@musicapp.com',
      password: 'admin123',
      name: 'Admin User',
      role: 'admin',
      createdAt: new Date().toISOString()
    },
   
  ]
  localStorage.setItem('users', JSON.stringify(demoUsers))
}

app.mount('#app')