import { createRouter, createWebHistory } from 'vue-router'

import IndexPage from '../pages/index.vue'
import SettingsPage from '../pages/settings.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: IndexPage },
    { path: '/settings', component: SettingsPage },
  ],
})

