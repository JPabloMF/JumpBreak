import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'timer',
    meta: { depth: 0 },
    component: () => import('../views/TimerView.vue'),
  },
  {
    path: '/today',
    name: 'today',
    meta: { depth: 1 },
    component: () => import('../views/TodayView.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    meta: { depth: 2 },
    component: () => import('../views/SettingsView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

export default router
