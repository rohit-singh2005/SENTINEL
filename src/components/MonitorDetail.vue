<template>
  <div v-if="monitor" class="space-y-6">
    <!-- Monitor Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h2 class="text-3xl font-extrabold text-white tracking-tight mb-1">
          {{ monitor.name }}
        </h2>
        <a
          :href="monitor.url"
          target="_blank"
          rel="noopener noreferrer"
          class="text-emerald-400 hover:text-emerald-300 hover:underline text-sm font-medium transition-colors"
        >
          {{ monitor.url }}
        </a>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center space-x-2.5">
        <button
          @click="monitorsStore.checkMonitorNow(monitor.id)"
          :disabled="isChecking"
          class="bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-600/50 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm"
        >
          <svg
            :class="['h-3.5 w-3.5', isChecking ? 'animate-spin' : '']"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Check Now</span>
        </button>

        <button
          @click="monitorsStore.togglePauseMonitor(monitor.id)"
          class="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5"
        >
          <span>{{ monitor.active ? '|| Pause' : '▶ Resume' }}</span>
        </button>

        <button
          @click="$emit('open-edit-modal', monitor)"
          class="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5"
        >
          <span>✏ Edit</span>
        </button>

        <button
          @click="$emit('open-delete-modal', monitor)"
          class="bg-red-600/90 hover:bg-red-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm shadow-red-950"
        >
          <span>🗑 Delete</span>
        </button>
      </div>
    </div>

    <!-- Main Metrics Row 1 -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
        <p class="text-slate-400 text-xs font-medium mb-1">Response</p>
        <p class="text-white text-xl font-bold tracking-tight">{{ stats.current }}ms</p>
        <p class="text-slate-500 text-[11px] mt-1">Current</p>
      </div>

      <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
        <p class="text-slate-400 text-xs font-medium mb-1">Avg Response</p>
        <p class="text-white text-xl font-bold tracking-tight">{{ stats.avg }}ms</p>
        <p class="text-slate-500 text-[11px] mt-1">24h</p>
      </div>

      <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
        <p class="text-slate-400 text-xs font-medium mb-1">Uptime 24h</p>
        <p :class="['text-xl font-bold tracking-tight', monitor.uptime_percentage >= 90 ? 'text-white' : 'text-red-400']">
          {{ monitor.uptime_percentage }}%
        </p>
        <p class="text-slate-500 text-[11px] mt-1">Today</p>
      </div>

      <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
        <p class="text-slate-400 text-xs font-medium mb-1">Uptime 30d</p>
        <p :class="['text-xl font-bold tracking-tight', monitor.uptime_percentage >= 90 ? 'text-white' : 'text-red-400']">
          {{ monitor.uptime_percentage }}%
        </p>
        <p class="text-slate-500 text-[11px] mt-1">Month</p>
      </div>

      <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 col-span-2 sm:col-span-1">
        <p class="text-slate-400 text-xs font-medium mb-1">Certificate</p>
        <p class="text-white text-xl font-bold tracking-tight">
          {{ monitor.url.startsWith('https') ? 'Valid' : 'N/A' }}
        </p>
        <p class="text-slate-500 text-[11px] mt-1">{{ monitor.url.startsWith('https') ? 'SSL Active' : 'HTTP Only' }}</p>
      </div>
    </div>

    <!-- Response Time Trend Chart -->
    <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-white text-sm font-semibold">Response Time Trend</h3>
        <span class="text-xs text-slate-400 font-medium">Last 100 checks</span>
      </div>
      <ResponseChart :checks="checks" />
    </div>

    <!-- Detailed Analytics Breakdown -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-1">Total Checks</p>
        <p class="text-white text-lg font-bold">{{ analytics.totalChecks }}</p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-1">Successful</p>
        <p class="text-emerald-400 text-lg font-bold">{{ analytics.successfulChecks }}</p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-1">Failed</p>
        <p :class="['text-lg font-bold', analytics.failedChecks > 0 ? 'text-red-400' : 'text-slate-300']">
          {{ analytics.failedChecks }}
        </p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-1">24h Checks</p>
        <p class="text-white text-lg font-bold">{{ analytics.checks24h }}</p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-1">7d Checks</p>
        <p class="text-white text-lg font-bold">{{ analytics.checks7d }}</p>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-1">Last Check</p>
        <p :class="['text-lg font-bold capitalize', monitor.status === 'up' ? 'text-emerald-400' : 'text-red-400']">
          {{ monitor.status }}
        </p>
      </div>
    </div>

    <!-- Min/Avg/Median/P95/Max Stats Row -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-0.5">Min</p>
        <p class="text-white text-base font-bold">{{ stats.min }}ms</p>
      </div>
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-0.5">Avg</p>
        <p class="text-white text-base font-bold">{{ stats.avg }}ms</p>
      </div>
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-0.5">Median</p>
        <p class="text-white text-base font-bold">{{ stats.median }}ms</p>
      </div>
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5">
        <p class="text-slate-400 text-xs font-medium mb-0.5">P95</p>
        <p class="text-white text-base font-bold">{{ stats.p95 }}ms</p>
      </div>
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3.5 col-span-2 sm:col-span-1">
        <p class="text-slate-400 text-xs font-medium mb-0.5">Max</p>
        <p class="text-white text-base font-bold">{{ stats.max }}ms</p>
      </div>
    </div>

    <!-- 7-Day History Section -->
    <div class="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5">
      <h3 class="text-white text-sm font-semibold mb-4">7-Day History</h3>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div
          v-for="(item, idx) in history"
          :key="idx"
          :class="[
            'p-3.5 rounded-xl border text-center flex flex-col justify-between transition-colors',
            item.uptime === 'N/A'
              ? 'bg-slate-800/40 border-slate-700/50'
              : (item.status === 'up'
                  ? 'bg-emerald-950/40 border-emerald-800/60'
                  : 'bg-red-950/40 border-red-800/60')
          ]"
        >
          <span class="text-slate-400 text-xs font-medium mb-2">{{ item.day }}</span>
          <div>
            <p
              :class="[
                'text-base font-bold mb-0.5',
                item.uptime === 'N/A' ? 'text-slate-500' : (item.status === 'up' ? 'text-emerald-400' : 'text-red-400')
              ]"
            >
              {{ item.uptime }}
            </p>
            <p class="text-[11px] text-slate-500">{{ item.count ? item.count : '-' }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="flex flex-col items-center justify-center py-20 text-slate-500">
    <p class="text-base font-medium">Select a monitor from the left sidebar to view detailed analytics.</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useMonitorsStore } from '../stores/monitors'
import ResponseChart from './ResponseChart.vue'

const props = defineProps({
  monitor: {
    type: Object,
    default: null
  }
})

defineEmits(['open-edit-modal', 'open-delete-modal'])

const monitorsStore = useMonitorsStore()

const checks = computed(() => {
  if (!props.monitor) return []
  return monitorsStore.healthChecks[props.monitor.id] || []
})

const stats = computed(() => {
  if (!props.monitor) return { avg: 0, min: 0, max: 0, median: 0, p95: 0, current: 0 }
  return monitorsStore.getResponseTimeStats(props.monitor.id)
})

const analytics = computed(() => {
  if (!props.monitor) return { totalChecks: 0, successfulChecks: 0, failedChecks: 0, checks24h: 0, checks7d: 0 }
  return monitorsStore.getDetailedAnalytics(props.monitor.id)
})

const history = computed(() => {
  if (!props.monitor) return []
  return monitorsStore.get7DayHistory(props.monitor.id)
})

const isChecking = computed(() => {
  if (!props.monitor) return false
  return Boolean(monitorsStore.checkingMap[props.monitor.id])
})
</script>
