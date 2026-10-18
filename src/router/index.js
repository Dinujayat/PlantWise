import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import AdminView from '@/views/AdminView.vue'
import EventView from '@/views/EventView.vue'
import {authReady, isLoggedIn, role} from '@/stores/auth'
import MyEventsView from '@/views/MyEventsView.vue'
import ManageUsersView from '@/views/ManageUsersView.vue'
import SuburbEventsView from '@/views/SuburbEventsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
    { 
      path: '/admin', 
      name: 'admin', 
      component: AdminView, 
      meta: { 
        requiresAuth: true, 
        role: 'admin' 
      } 
    },
    { 
      path: '/events/:id', 
      name: 'event', 
      component: EventView 
    },
    { 
      path: '/my-events', 
      name: 'my-events', 
      component: MyEventsView, 
      meta: { 
        requiresAuth: true 
      } 
    },
    {
      path: '/admin/users',
      name: 'manage-users',
      component: ManageUsersView,
      meta: { 
        requiresAuth: true, 
        role: 'admin' }
    },
    {
      path: '/events',
      name: 'suburb-events',
      component: SuburbEventsView
    }
  ],
})

// Navigation guard to check authentication and role before each route change
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true

  await authReady // Wait for Firebase auth state to be initialized

  if (!isLoggedIn.value) return { name: 'login' }
  if (to.meta.role && role.value !== to.meta.role) return { name: 'home' }

  return true
})

export default router
