<template>
  <aside class="w-72 bg-slate-900/95 border-r border-slate-800 p-4 flex flex-col h-[calc(100vh-57px)]">
    <!-- Add Monitor button -->
    <button
      @click="$emit('open-add-modal')"
      class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors mb-4 flex items-center justify-center space-x-2 shadow-sm"
    >
      <span>Add Monitor</span>
    </button>

    <!-- Search input -->
    <div class="relative mb-4">
      <input
        v-model="monitorsStore.searchQuery"
        type="text"
        placeholder="Search..."
        class="w-full bg-slate-800/80 border border-slate-700 text-slate-200 text-sm rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-emerald-500 placeholder-slate-500 transition-colors"
      />
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-4 w-4 text-slate-400 absolute right-2.5 top-2.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>

    <!-- Monitors List -->
    <div class="flex-1 overflow-y-auto space-y-2.5 pr-1">
      <div
        v-for="monitor in monitorsStore.filteredMonitors"
        :key="monitor.id"
        @click="monitorsStore.activeMonitorId = monitor.id"
        :class="[
          'p-3.5 rounded-xl cursor-pointer transition-all border relative',
          monitorsStore.activeMonitorId === monitor.id
            ? 'bg-slate-800 border-slate-700 shadow-md'
            : 'bg-slate-800/40 hover:bg-slate-800/70 border-transparent hover:border-slate-800'
        ]"
      >
        <!-- Top row: Name & Status Dot -->
        <div class="flex items-center justify-between mb-1">
          <h3 class="text-white text-sm font-semibold truncate max-w-[170px]">
            {{ monitor.name }}
          </h3>
          <span
            :class="[
              'w-2.5 h-2.5 rounded-full flex-shrink-0',
              monitor.status === 'up' ? 'bg-emerald-400 shadow-sm shadow-emerald-500/50' :
              monitor.status === 'down' ? 'bg-red-500 shadow-sm shadow-red-500/50' :
              monitor.status === 'degraded' ? 'bg-amber-400' : 'bg-slate-500'
            ]"
          ></span>
        </div>

        <!-- URL -->
        <p class="text-slate-400 text-xs truncate mb-2">
          {{ monitor.url }}
        </p>

        <!-- Uptime Badge -->
        <div class="flex items-center">
          <span
            :class="[
              'text-[11px] font-bold px-2 py-0.5 rounded-md inline-block',
              (monitor.uptime_percentage >= 90) ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/50' : 'bg-red-950/80 text-red-400 border border-red-800/50'
            ]"
          >
            {{ monitor.uptime_percentage }}%
          </span>
        </div>
      </div>

      <div
        v-if="monitorsStore.filteredMonitors.length === 0"
        class="text-center py-8 text-slate-500 text-sm"
      >
        No monitors found
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useMonitorsStore } from '../stores/monitors'

defineEmits(['open-add-modal'])
const monitorsStore = useMonitorsStore()
</script>
