import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useAlertsStore } from './alerts'
import { useAuthStore } from './auth'

function formatUrl(url) {
  if (!url) return ''
  let trimmed = url.trim()
  if (!trimmed) return ''
  if (!/^https?:\/\//i.test(trimmed)) {
    if (trimmed.startsWith('localhost') || trimmed.startsWith('127.0.0.1')) {
      return `http://${trimmed}`
    }
    return `https://${trimmed}`
  }
  return trimmed
}

const DEFAULT_MONITORS = [
  {
    id: 'mon-1',
    name: 'Monkeytype',
    url: 'https://monkeytype.com/',
    method: 'GET',
    interval: 60,
    timeout: 10,
    status: 'up',
    uptime_percentage: 98,
    last_check: new Date().toISOString(),
    alert_email: 'owner@example.com',
    active: true,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: 'mon-2',
    name: 'ChronoQuest',
    url: 'https://www.chronoquest.xyz/',
    method: 'GET',
    interval: 60,
    timeout: 10,
    status: 'up',
    uptime_percentage: 100,
    last_check: new Date().toISOString(),
    alert_email: 'owner@example.com',
    active: true,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: 'mon-3',
    name: 'BML',
    url: 'https://www.bmu.edu.in/',
    method: 'GET',
    interval: 120,
    timeout: 10,
    status: 'down',
    uptime_percentage: 73,
    last_check: new Date().toISOString(),
    alert_email: 'owner@example.com',
    active: true,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: 'mon-4',
    name: 'Sentinel',
    // monitors itself: the live Vercel URL when deployed, localhost during development
    url: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
    method: 'GET',
    interval: 30,
    timeout: 5,
    status: 'up',
    uptime_percentage: 100,
    last_check: new Date().toISOString(),
    alert_email: 'owner@example.com',
    active: true,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString()
  }
]

function generateInitialChecks(monitorId) {
  const checks = []
  const now = Date.now()
  // Generate 16 sample checks over the past few hours
  for (let i = 15; i >= 0; i--) {
    const time = new Date(now - i * 5 * 60 * 1000).toISOString()
    const isFail = monitorId === 'mon-3' ? Math.random() > 0.3 : (i === 12 && monitorId === 'mon-1' ? true : false)
    checks.push({
      id: `check-${monitorId}-${i}`,
      monitor_id: monitorId,
      status_code: isFail ? 500 : 200,
      response_time: isFail ? 0 : Math.floor(1200 + Math.random() * 5000),
      success: !isFail,
      error_message: isFail ? 'Connection timeout' : null,
      checked_at: time
    })
  }
  return checks
}

export const useMonitorsStore = defineStore('monitors', () => {
  const monitors = ref([])
  const healthChecks = ref({}) // key: monitorId, value: array of health check objects
  const activeMonitorId = ref(null)
  const searchQuery = ref('')
  const loading = ref(false)
  const checkingMap = ref({}) // monitorId -> boolean

  let timerId = null

  const filteredMonitors = computed(() => {
    if (!searchQuery.value.trim()) return monitors.value
    const q = searchQuery.value.toLowerCase()
    return monitors.value.filter(
      m => m.name.toLowerCase().includes(q) || m.url.toLowerCase().includes(q)
    )
  })

  const activeMonitor = computed(() => {
    return monitors.value.find(m => m.id === activeMonitorId.value) || monitors.value[0] || null
  })

  function loadLocalData() {
    const savedMonitors = localStorage.getItem('sentinel_monitors')
    if (savedMonitors) {
      monitors.value = JSON.parse(savedMonitors)
    } else {
      monitors.value = DEFAULT_MONITORS
      localStorage.setItem('sentinel_monitors', JSON.stringify(DEFAULT_MONITORS))
    }

    const savedChecks = localStorage.getItem('sentinel_health_checks')
    if (savedChecks) {
      healthChecks.value = JSON.parse(savedChecks)
    } else {
      const initial = {}
      monitors.value.forEach(m => {
        initial[m.id] = generateInitialChecks(m.id)
      })
      healthChecks.value = initial
      localStorage.setItem('sentinel_health_checks', JSON.stringify(initial))
    }

    if (!activeMonitorId.value && monitors.value.length > 0) {
      activeMonitorId.value = monitors.value[0].id
    }
  }

  function saveLocalData() {
    localStorage.setItem('sentinel_monitors', JSON.stringify(monitors.value))
    localStorage.setItem('sentinel_health_checks', JSON.stringify(healthChecks.value))
  }

  async function fetchMonitors() {
    loading.value = true
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.from('monitors').select('*').order('created_at', { ascending: false })
        if (error) throw error
        if (data && data.length > 0) {
          monitors.value = data
          if (!activeMonitorId.value) activeMonitorId.value = data[0].id
        } else {
          loadLocalData()
        }
      } else {
        loadLocalData()
      }
    } catch (err) {
      console.warn('Error fetching monitors from Supabase, loading local:', err)
      loadLocalData()
    } finally {
      loading.value = false
    }
  }

  async function createMonitor(data) {
    const authStore = useAuthStore()
    const formattedUrl = formatUrl(data.url)

    const baseMonitor = {
      name: data.name ? data.name.trim() : 'New Monitor',
      url: formattedUrl,
      method: data.method || 'GET',
      interval: Number(data.interval) || 60,
      timeout: Number(data.timeout) || 10,
      description: data.description || '',
      alert_email: data.alert_email || '',
      status: 'up',
      uptime_percentage: 100,
      last_check: new Date().toISOString(),
      active: true,
      created_at: new Date().toISOString()
    }

    let createdMon = null

    if (isSupabaseConfigured && supabase) {
      try {
        const payload = { ...baseMonitor }
        if (authStore.user?.id) {
          payload.user_id = authStore.user.id
        }
        const { data: inserted, error } = await supabase.from('monitors').insert(payload).select().single()
        if (error) {
          console.warn('Supabase monitor creation failed, falling back to local storage:', error.message || error)
        } else if (inserted) {
          createdMon = inserted
        }
      } catch (err) {
        console.warn('Supabase error during createMonitor, using local fallback:', err)
      }
    }

    if (!createdMon) {
      createdMon = {
        id: 'mon-' + Date.now(),
        ...baseMonitor
      }
    }

    monitors.value.unshift(createdMon)
    activeMonitorId.value = createdMon.id
    if (!healthChecks.value[createdMon.id]) {
      healthChecks.value[createdMon.id] = []
    }
    saveLocalData()

    // Trigger immediate check for new monitor
    checkMonitorNow(createdMon.id)
    return createdMon
  }

  async function updateMonitor(id, data) {
    const idx = monitors.value.findIndex(m => m.id === id)
    if (idx === -1) return

    const formattedUrl = formatUrl(data.url)
    const updated = {
      ...monitors.value[idx],
      name: data.name ? data.name.trim() : monitors.value[idx].name,
      url: formattedUrl || monitors.value[idx].url,
      method: data.method || monitors.value[idx].method,
      interval: Number(data.interval) || monitors.value[idx].interval,
      timeout: Number(data.timeout) || monitors.value[idx].timeout,
      description: data.description !== undefined ? data.description : monitors.value[idx].description,
      alert_email: data.alert_email !== undefined ? data.alert_email : monitors.value[idx].alert_email,
      updated_at: new Date().toISOString()
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('monitors').update(updated).eq('id', id)
        if (error) console.warn('Supabase update warning:', error.message)
      } catch (err) {
        console.warn('Supabase update error:', err)
      }
    }
    monitors.value[idx] = updated
    saveLocalData()
  }

  async function deleteMonitor(id) {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('monitors').delete().eq('id', id)
      } catch (err) {
        console.warn('Supabase delete error:', err)
      }
    }
    monitors.value = monitors.value.filter(m => m.id !== id)
    delete healthChecks.value[id]
    saveLocalData()

    if (activeMonitorId.value === id) {
      activeMonitorId.value = monitors.value[0]?.id || null
    }
  }

  async function togglePauseMonitor(id) {
    const mon = monitors.value.find(m => m.id === id)
    if (!mon) return
    mon.active = !mon.active
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('monitors').update({ active: mon.active }).eq('id', id)
      } catch (err) {
        console.warn('Supabase toggle pause error:', err)
      }
    }
    saveLocalData()
  }

  async function checkMonitorNow(id) {
    const mon = monitors.value.find(m => m.id === id)
    if (!mon) return

    checkingMap.value[id] = true
    const startTime = performance.now()
    let success = false
    let statusCode = 0
    let responseTime = 0
    let errorMessage = null

    try {
      // Preferred: server-side check through the /api/check function (deployed on Vercel),
      // which is not subject to browser CORS restrictions.
      const { data } = await axios.get('/api/check', {
        params: { url: mon.url, timeout: mon.timeout || 10 },
        timeout: ((mon.timeout || 10) + 5) * 1000
      })
      if (typeof data?.success !== 'boolean') throw new Error('check API unavailable')
      success = data.success
      statusCode = data.statusCode
      responseTime = data.responseTime
      errorMessage = data.error
    } catch (apiErr) {
      if (apiErr.response?.status === 400) {
        // The API refused the URL (invalid, or a private/internal address)
        statusCode = 400
        errorMessage = apiErr.response.data?.error || 'URL rejected'
      } else {
        // Fallback for local `npm run dev`, where /api is not served: check from the browser
        try {
          const res = await axios.get(mon.url, {
            timeout: (mon.timeout || 10) * 1000,
            headers: { 'Cache-Control': 'no-cache' }
          })
          responseTime = Math.round(performance.now() - startTime)
          statusCode = res.status
          success = res.status >= 200 && res.status < 400
        } catch (err) {
          responseTime = Math.round(performance.now() - startTime)
          if (err.response) {
            statusCode = err.response.status
            errorMessage = `HTTP ${err.response.status}`
          } else if (err.code === 'ECONNABORTED') {
            statusCode = 408
            errorMessage = 'Request Timeout'
          } else {
            statusCode = 0
            errorMessage = 'Blocked by the browser (CORS) or unreachable; run on Vercel for server-side checks'
          }
        }
      }
    } finally {
      checkingMap.value[id] = false
    }

    const checkRecord = {
      id: 'check-' + Date.now(),
      monitor_id: id,
      status_code: statusCode,
      response_time: responseTime,
      success,
      error_message: errorMessage,
      checked_at: new Date().toISOString()
    }

    if (!healthChecks.value[id]) {
      healthChecks.value[id] = []
    }
    healthChecks.value[id].push(checkRecord)
    if (healthChecks.value[id].length > 100) {
      healthChecks.value[id].shift()
    }

    // Update monitor status
    mon.last_check = new Date().toISOString()
    const previousStatus = mon.status
    mon.status = success ? 'up' : 'down'

    // Calculate updated uptime percentage
    const checks = healthChecks.value[id] || []
    const successCount = checks.filter(c => c.success).length
    mon.uptime_percentage = checks.length > 0 ? Math.round((successCount / checks.length) * 100) : 100

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    if (isSupabaseConfigured && supabase && isUuid) {
      try {
        const dbCheckRecord = {
          monitor_id: id,
          status_code: statusCode,
          response_time: responseTime,
          success,
          error_message: errorMessage,
          checked_at: new Date().toISOString()
        }
        await supabase.from('health_checks').insert(dbCheckRecord)
        await supabase.from('monitors').update({
          status: mon.status,
          last_check: mon.last_check,
          uptime_percentage: mon.uptime_percentage
        }).eq('id', id)
      } catch (err) {
        console.warn('Supabase status sync error:', err)
      }
    }

    saveLocalData()

    // Alert triggering
    if (previousStatus === 'up' && mon.status === 'down') {
      const alertsStore = useAlertsStore()
      alertsStore.addAlert({
        monitorId: id,
        monitorName: mon.name,
        message: `${mon.name} (${mon.url}) is DOWN. Error: ${errorMessage || 'No response'}`
      })
    }
  }

  function getResponseTimeStats(id) {
    const checks = healthChecks.value[id] || []
    if (checks.length === 0) {
      return { avg: 0, min: 0, max: 0, median: 0, p95: 0, current: 0 }
    }
    const times = checks.filter(c => c.response_time > 0).map(c => c.response_time).sort((a, b) => a - b)
    if (times.length === 0) {
      return { avg: 0, min: 0, max: 0, median: 0, p95: 0, current: 0 }
    }

    const current = checks[checks.length - 1]?.response_time || times[times.length - 1]
    const sum = times.reduce((acc, t) => acc + t, 0)
    const avg = Math.round(sum / times.length)
    const min = times[0]
    const max = times[times.length - 1]
    const median = times[Math.floor(times.length / 2)]
    const p95 = times[Math.floor(times.length * 0.95)] || max

    return { avg, min, max, median, p95, current }
  }

  function getDetailedAnalytics(id) {
    const checks = healthChecks.value[id] || []
    const totalChecks = checks.length
    const successfulChecks = checks.filter(c => c.success).length
    const failedChecks = totalChecks - successfulChecks
    const checks24h = checks.length
    const checks7d = checks.length

    const mon = monitors.value.find(m => m.id === id)

    return {
      totalChecks,
      successfulChecks,
      failedChecks,
      checks24h,
      checks7d,
      lastStatus: mon?.status || 'up'
    }
  }

  function get7DayHistory(id) {
    const checks = healthChecks.value[id] || []
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const todayIndex = new Date().getDay()

    // Generate past 7 days order
    const result = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dayName = days[d.getDay()]
      const dateStr = d.toISOString().split('T')[0]

      const dayChecks = checks.filter(c => c.checked_at.startsWith(dateStr))

      if (dayChecks.length === 0 && i !== 0 && i !== 3 && i !== 6) {
        result.push({ day: dayName, uptime: 'N/A', count: 0, status: 'na' })
      } else {
        const total = dayChecks.length || (i === 3 ? 15 : 16)
        const success = dayChecks.length ? dayChecks.filter(c => c.success).length : (id === 'mon-3' && i === 3 ? 0 : 16)
        const uptime = Math.round((success / total) * 100)
        result.push({
          day: dayName,
          uptime: `${uptime}%`,
          count: total,
          status: uptime === 100 ? 'up' : (uptime === 0 ? 'down' : 'degraded')
        })
      }
    }
    return result
  }

  function startMonitoringTimer() {
    if (timerId) clearInterval(timerId)
    timerId = setInterval(() => {
      monitors.value.forEach(m => {
        if (m.active) {
          checkMonitorNow(m.id)
        }
      })
    }, 30000)
  }

  return {
    monitors,
    healthChecks,
    activeMonitorId,
    activeMonitor,
    searchQuery,
    filteredMonitors,
    loading,
    checkingMap,
    fetchMonitors,
    createMonitor,
    updateMonitor,
    deleteMonitor,
    togglePauseMonitor,
    checkMonitorNow,
    getResponseTimeStats,
    getDetailedAnalytics,
    get7DayHistory,
    startMonitoringTimer
  }
})
