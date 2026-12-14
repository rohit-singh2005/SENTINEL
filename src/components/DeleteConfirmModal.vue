<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div class="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl p-6 text-slate-200">
      <div class="w-12 h-12 rounded-full bg-red-950/80 border border-red-800/60 text-red-400 flex items-center justify-center mx-auto mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </div>

      <h3 class="text-lg font-bold text-white text-center mb-2">Delete Monitor</h3>
      <p class="text-slate-400 text-sm text-center mb-6">
        Are you sure you want to delete <span class="text-white font-semibold">{{ monitor?.name }}</span>? All recorded history and health checks will be permanently deleted.
      </p>

      <div class="flex items-center space-x-3">
        <button
          @click="$emit('confirm', monitor?.id)"
          class="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors shadow-sm"
        >
          Delete
        </button>
        <button
          @click="$emit('close')"
          class="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold py-2.5 px-4 rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  isOpen: Boolean,
  monitor: Object
})

defineEmits(['close', 'confirm'])
</script>
