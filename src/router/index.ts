import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/zzz'
  },
  {
    path: '/zzz',
    name: 'ZZZ',
    component: () => import('@/views/ZZZView.vue'),
    meta: { title: '绝区零' }
  },
  {
    path: '/reversal',
    name: 'Reversal',
    component: () => import('@/views/ReversalView.vue'),
    meta: { title: '异环' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: '设置' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router