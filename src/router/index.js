import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/Login.vue'
import Dashboard from '../views/Dashboard.vue'
import Tickets from '../views/Tickets.vue'
import Profile from '../views/Profile.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import FlightManagement from '../views/FlightManagement.vue'
import OrderManagement from '../views/OrderManagement.vue'

const routes = [
  {
    path: '/',
    name: 'LoginView',
    component: LoginView
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/tickets',
    name: 'Tickets',
    component: Tickets,
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin-dashboard',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/flight-management',
    name: 'FlightManagement',
    component: FlightManagement,
    meta: { requiresAuth: true }
  },
  {
    path: '/order-management',
    name: 'OrderManagement',
    component: OrderManagement,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

// Navigation guard for protected routes
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
  const isAdminMode = localStorage.getItem('isAdminMode') === 'true'
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/')
  } else if (to.path === '/' && isAuthenticated) {
    if (isAdminMode) {
      next('/admin-dashboard')
    } else {
      next('/dashboard')
    }
  } else if ((to.path.startsWith('/admin-') || to.path === '/flight-management' || to.path === '/order-management') && !isAdminMode) {
    next('/dashboard')
  } else if (!to.path.startsWith('/admin-') && to.path !== '/flight-management' && to.path !== '/order-management' && isAdminMode && to.path !== '/') {
    next('/admin-dashboard')
  } else {
    next()
  }
})

export default router
