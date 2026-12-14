<template>
  <div
    v-if="alertsStore.isPanelOpen"
    class="absolute top-16 right-6 z-40 w-80 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-5 text-slate-200"
  >
    <!-- Header -->
    <div class="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
      <h3 class="text-sm font-bold text-white">Alert Settings</h3>
      <button @click="alertsStore.closePanel" class="text-slate-400 hover:text-white text-xs">
        ✕
      </button>
    </div>

    <!-- Enable Alerts -->
    <div class="flex items-center justify-between mb-4">
      <label class="text-xs font-semibold text-slate-300">Enable Alerts</label>
      <input
        v-model="alertsStore.enabled"
        type="checkbox"
        class="w-4 h-4 rounded bg-slate-800 border-slate-700 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-slate-900"
      />
    </div>

    <!-- Threshold -->
    <div class="mb-4">
      <label class="block text-xs font-semibold text-slate-300 mb-1.5">Threshold (min)</label>
      <input
        v-model.number="alertsStore.thresholdMin"
        type="number"
        min="1"
        max="60"
        class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
      />
    </div>

    <!-- Channels -->
    <div class="mb-4">
      <label class="block text-xs font-semibold text-slate-300 mb-1.5">Channels</label>
      <div class="space-y-2">
        <label class="flex items-center space-x-2 text-xs text-slate-300">
          <input
            v-model="alertsStore.channels.browser"
            type="checkbox"
            class="w-4 h-4 rounded bg-slate-800 border-slate-700 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-slate-900"
          />
          <span>Browser</span>
        </label>
        <label class="flex items-center space-x-2 text-xs text-slate-300">
          <input
            v-model="alertsStore.channels.email"
            type="checkbox"
            class="w-4 h-4 rounded bg-slate-800 border-slate-700 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-slate-900"
          />
          <span>Email</span>
        </label>
      </div>
    </div>

    <!-- Enable Notifications Button -->
    <button
      @click="alertsStore.requestNotificationPermission"
      class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2.5 px-4 rounded-lg transition-colors mb-5 shadow-sm"
    >
      Enable Notifications
    </button>

    <!-- Alert List Feed -->
    <div class="pt-3 border-t border-slate-800">
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-semibold text-slate-400">Recent Alerts</span>
        <button
          v-if="alertsStore.alerts.length > 0"
          @click="alertsStore.clearAll"
          class="text-[11px] text-slate-400 hover:text-red-400 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div v-if="alertsStore.alerts.length > 0" class="space-y-2 max-h-48 overflow-y-auto pr-1">
        <div
          v-for="alert in alertsStore.alerts"
          :key="alert.id"
          class="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-lg text-xs"
        >
          <div class="flex items-center justify-between text-slate-300 font-semibold mb-1">
            <span>{{ alert.monitorName || 'Alert' }}</span>
            <button @click="alertsStore.dismissAlert(alert.id)" class="text-slate-500 hover:text-slate-300">✕</button>
          </div>
          <p class="text-slate-400 text-[11px] leading-relaxed mb-1">{{ alert.message }}</p>
          <span class="text-[10px] text-slate-500">{{ new Date(alert.triggered_at).toLocaleTimeString() }}</span>
        </div>
      </div>

      <div v-else class="text-center py-6 text-slate-500 text-xs font-medium">
        No alerts yet
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAlertsStore } from '../stores/alerts'
const alertsStore = useAlertsStore()
</script>
