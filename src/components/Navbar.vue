<template>
  <header class="bg-slate-900 border-b border-slate-800 px-6 py-3 flex items-center justify-between sticky top-0 z-30">
    <div class="flex items-center space-x-3">
      <div class="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <h1 class="text-white text-lg font-bold leading-tight">Sentinel</h1>
        <p class="text-emerald-400 text-xs font-medium leading-none">Monitoring</p>
      </div>
    </div>

    <div class="flex items-center space-x-3">
      <button
        @click="$emit('open-add-modal')"
        class="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 shadow-sm shadow-emerald-900/50"
      >
        <span>Add Monitor</span>
      </button>

      <button
        @click="alertsStore.togglePanel"
        class="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium px-3 py-2 rounded-lg transition-colors flex items-center space-x-2 relative"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span>Alerts</span>
        <span
          v-if="alertsStore.alerts.length > 0"
          class="absolute -top-1 -right-1 bg-emerald-500 text-slate-950 text-xs font-extrabold w-4 h-4 rounded-full flex items-center justify-center"
        >
          {{ alertsStore.alerts.length }}
        </span>
      </button>

      <button
        @click="handleLogout"
        class="text-slate-400 hover:text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
      >
        Logout
      </button>
    </div>
  </header>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useAlertsStore } from '../stores/alerts'

defineEmits(['open-add-modal'])

const router = useRouter()
const authStore = useAuthStore()
const alertsStore = useAlertsStore()

async function handleLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>
