<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div class="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-lg shadow-2xl p-6 relative text-slate-200">
      <h3 class="text-xl font-bold text-white mb-6">
        {{ isEditing ? 'Edit Monitor' : 'Create New Monitor' }}
      </h3>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Monitor Name -->
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">Monitor Name</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="My Website"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <!-- URL to Monitor -->
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">URL to Monitor</label>
          <input
            v-model="form.url"
            type="text"
            required
            placeholder="https://example.com or example.com"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <!-- Check Interval -->
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">Check Interval</label>
          <div class="grid grid-cols-4 gap-2 mb-2">
            <button
              type="button"
              v-for="opt in [30, 60, 120, 300]"
              :key="opt"
              @click="form.interval = opt"
              :class="[
                'py-2 text-xs font-semibold rounded-lg border transition-colors',
                form.interval === opt
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              ]"
            >
              {{ opt }}s
            </button>
          </div>
          <input
            v-model.number="form.interval"
            type="number"
            min="5"
            max="3600"
            required
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">Description</label>
          <textarea
            v-model="form.description"
            rows="2"
            placeholder="Optional description"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          ></textarea>
        </div>

        <!-- Alert Email Address -->
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">Alert Email Address</label>
          <input
            v-model="form.alert_email"
            type="email"
            placeholder="owner@example.com"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <p class="text-[11px] text-slate-400 mt-1">Email address where downtime alerts will be sent</p>
        </div>

        <!-- Actions -->
        <div class="flex items-center space-x-3 pt-4 border-t border-slate-800">
          <button
            type="submit"
            :disabled="submitting"
            class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            {{ isEditing ? 'Save Changes' : 'Create Monitor' }}
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold py-2.5 px-4 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  isOpen: Boolean,
  monitor: Object
})

const emit = defineEmits(['close', 'save'])

const isEditing = ref(false)
const submitting = ref(false)
const form = ref({
  name: '',
  url: '',
  interval: 60,
  description: '',
  alert_email: ''
})

watch(
  () => props.isOpen,
  val => {
    if (val) {
      if (props.monitor) {
        isEditing.value = true
        form.value = {
          name: props.monitor.name || '',
          url: props.monitor.url || '',
          interval: props.monitor.interval || 60,
          description: props.monitor.description || '',
          alert_email: props.monitor.alert_email || ''
        }
      } else {
        isEditing.value = false
        form.value = {
          name: '',
          url: '',
          interval: 60,
          description: '',
          alert_email: ''
        }
      }
    }
  }
)

async function handleSubmit() {
  submitting.value = true
  try {
    await emit('save', { ...form.value, id: props.monitor?.id })
    emit('close')
  } catch (err) {
    console.error(err)
  } finally {
    submitting.value = false
  }
}
</script>
