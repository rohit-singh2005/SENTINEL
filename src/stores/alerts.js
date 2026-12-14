import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAlertsStore = defineStore('alerts', () => {
  const enabled = ref(true)
  const thresholdMin = ref(5)
  const channels = ref({
    browser: true,
    email: true
  })
  const alerts = ref([])
  const isPanelOpen = ref(false)

  function togglePanel() {
    isPanelOpen.value = !isPanelOpen.value
  }

  function closePanel() {
    isPanelOpen.value = false
  }

  function addAlert(alert) {
    alerts.value.unshift({
      id: 'alert-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      triggered_at: new Date().toISOString(),
      read: false,
      ...alert
    })
    if (channels.value.browser && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`Sentinel Alert: ${alert.monitorName || 'Monitor'}`, {
        body: alert.message || 'Status changed'
      })
    }
  }

  async function requestNotificationPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      return permission === 'granted'
    }
    return false
  }

  function dismissAlert(id) {
    alerts.value = alerts.value.filter(a => a.id !== id)
  }

  function clearAll() {
    alerts.value = []
  }

  return {
    enabled,
    thresholdMin,
    channels,
    alerts,
    isPanelOpen,
    togglePanel,
    closePanel,
    addAlert,
    requestNotificationPermission,
    dismissAlert,
    clearAll
  }
})
