import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('sentinel_user') || 'null'))
  const loading = ref(false)
  const error = ref(null)

  // Initialize session listener if Supabase is active
  if (isSupabaseConfigured && supabase) {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        user.value = session.user
        localStorage.setItem('sentinel_user', JSON.stringify(session.user))
      }
    })

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        user.value = session.user
        localStorage.setItem('sentinel_user', JSON.stringify(session.user))
      } else {
        user.value = null
        localStorage.removeItem('sentinel_user')
      }
    })
  }

  async function login(email, password) {
    loading.value = true
    error.value = null
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email,
          password
        })
        if (err) throw err
        user.value = data.user
        localStorage.setItem('sentinel_user', JSON.stringify(data.user))
      } else {
        // Fallback demo user
        const demoUser = {
          id: 'demo-user-123',
          email: email || 'demo@sentinel.local',
          created_at: new Date().toISOString()
        }
        user.value = demoUser
        localStorage.setItem('sentinel_user', JSON.stringify(demoUser))
      }
    } catch (err) {
      error.value = err.message || 'Failed to login'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function signUp(email, password) {
    loading.value = true
    error.value = null
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password
        })
        if (err) throw err
        if (data.user) {
          user.value = data.user
          localStorage.setItem('sentinel_user', JSON.stringify(data.user))
        }
      } else {
        const demoUser = {
          id: 'demo-user-' + Date.now(),
          email,
          created_at: new Date().toISOString()
        }
        user.value = demoUser
        localStorage.setItem('sentinel_user', JSON.stringify(demoUser))
      }
    } catch (err) {
      error.value = err.message || 'Failed to sign up'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function loginWithProvider(provider) {
    loading.value = true
    error.value = null
    try {
      if (isSupabaseConfigured && supabase) {
        const { error: err } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: window.location.origin
          }
        })
        if (err) throw err
      } else {
        // Local demo login with provider
        const demoUser = {
          id: `demo-${provider}-user`,
          email: `user@${provider}.com`,
          created_at: new Date().toISOString()
        }
        user.value = demoUser
        localStorage.setItem('sentinel_user', JSON.stringify(demoUser))
      }
    } catch (err) {
      error.value = err.message || `Failed to sign in with ${provider}`
      throw err
    } finally {
      loading.value = false
    }
  }

  function loginDemo() {
    const demoUser = {
      id: 'demo-user-123',
      email: 'admin@sentinel.io',
      created_at: new Date().toISOString()
    }
    user.value = demoUser
    localStorage.setItem('sentinel_user', JSON.stringify(demoUser))
  }

  async function logout() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    user.value = null
    localStorage.removeItem('sentinel_user')
  }

  return {
    user,
    loading,
    error,
    login,
    signUp,
    loginWithProvider,
    loginDemo,
    logout
  }
})
