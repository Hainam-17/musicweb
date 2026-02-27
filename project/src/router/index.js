import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'
import PlaylistsView from '../views/PlaylistsView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import ProfileView from '../views/ProfileView.vue'
import AdminView from '../views/AdminView.vue'
import OAuthSuccessView from '../views/OAuthSuccessView.vue'
import ForgotPasswordView from '../views/ForgotPasswordView.vue'
import ResetPasswordView from '../views/ResetPasswordView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/playlists',
    name: 'Playlists',
    component: PlaylistsView
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView
  },
  { 
    path: '/register', 
    name: 'Register', 
    component: RegisterView 
  }, 
  {
    path: '/profile',
    name: 'Profile',
    component: ProfileView,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminView,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/oauth-success',
    name: 'OAuthSuccess',
    component: OAuthSuccessView
  },
  {
    path: '/auth/callback', // 👈 THÊM ROUTE NÀY CHO OAUTH CALLBACK
    name: 'OAuthCallback',
    component: OAuthSuccessView
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: ForgotPasswordView
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: ResetPasswordView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // 👇 SỬA THÀNH initializeAuth() ĐỂ ĐẢM BẢO KHỞI TẠO ĐÚNG
  if (!authStore.isInitialized) {
    authStore.initializeAuth()
  }
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next('/')
  } else if (to.path === '/login' && authStore.isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router