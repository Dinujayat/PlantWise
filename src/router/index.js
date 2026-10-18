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
import CreateEventView from '@/views/CreateEventView.vue'
import DirectionsView from '@/views/DirectionsView.vue'
import ApiDocsView from '@/views/ApiDocsView.vue'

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
        roles: ['admin'] 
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
        requiresAuth: true,
        roles: ['user'] 
      } 
    },
    {
      path: '/admin/users',
      name: 'manage-users',
      component: ManageUsersView,
      meta: { 
        requiresAuth: true, 
        roles: ['admin'] }
    },
    {
      path: '/events',
      name: 'suburb-events',
      component: SuburbEventsView
    },
     {
      path: '/create-event',
      name: 'create-event',
      component: CreateEventView,
      meta: {
        requiresAuth: true,
        roles: ['organiser', 'admin']
      }
    },
    {
      path: '/directions/:id',
      name: 'directions',
      component: DirectionsView
    },
    { 
      path: '/developers', 
      name: 'developers', 
      component: ApiDocsView 
    },
  ],
  scrollBehavior(to) {
    // scroll to section #impact - leaves room for the sticky navbar
    if (to.hash) return { el: to.hash, top: 70, behavior: 'smooth' }
    // every other page starts at the top
    return { top: 0 }
  }
})

// Navigation guard to check authentication and role before each route change
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true

  await authReady // Wait for Firebase auth state to be initialized

  if (!isLoggedIn.value) return { name: 'login' }

  // from a list of roles in the route's meta, check if the user's role is included
  if (to.meta.roles && !to.meta.roles.includes(role.value)) return { name: 'home' }
  return true

})

export default router
