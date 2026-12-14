<template>
  <div class="min-h-screen bg-slate-950 flex items-center justify-center p-4">
    <div class="bg-slate-900/90 border border-slate-800 rounded-2xl w-full max-w-md p-8 shadow-2xl backdrop-blur-md">
      <!-- Logo & Title -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-white tracking-tight">Sentinel</h1>
        <p class="text-emerald-400 text-xs font-bold tracking-widest uppercase mt-1">
          UPTIME MONITORING SYSTEM
        </p>
      </div>

      <!-- Error alert -->
      <div
        v-if="errorMessage"
        class="bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-lg p-3 mb-5 text-center"
      >
        {{ errorMessage }}
      </div>

      <!-- Auth Form -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">Email</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="you@example.com"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-lg shadow-emerald-950/50 disabled:opacity-50 text-sm mt-2"
        >
          {{ isSignUp ? 'Sign Up' : 'Sign In' }}
        </button>
      </form>

      <!-- Divider -->
      <div class="relative my-6 text-center">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-slate-800"></div>
        </div>
        <span class="relative bg-slate-900 px-3 text-xs text-slate-500 font-medium">Or continue with</span>
      </div>

      <!-- OAuth Providers -->
      <div class="space-y-2.5">
        <button
          @click="handleOAuth('google')"
          class="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"/>
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
            <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9c-.6-1.5-.9-3.2-.9-5z"/>
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"/>
          </svg>
          <span>Google</span>
        </button>

        <button
          @click="handleOAuth('github')"
          class="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2"
        >
          <svg class="h-4 w-4 fill-current text-white" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          <span>GitHub</span>
        </button>

        <button
          @click="handleDemo"
          class="w-full bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-700/60 text-emerald-300 font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center space-x-2 mt-4"
        >
          <span>⚡ Quick Demo Access (Instant Launch)</span>
        </button>
      </div>

      <!-- Toggle mode -->
      <div class="mt-6 text-center text-xs text-slate-400">
        <span v-if="!isSignUp">Don't have an account? </span>
        <span v-else>Already have an account? </span>
        <button
          @click="isSignUp = !isSignUp"
          class="text-emerald-400 hover:underline font-semibold ml-1"
        >
          {{ isSignUp ? 'Sign in' : 'Sign up' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const isSignUp = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  loading.value = true
  errorMessage.value = ''
  try {
    if (isSignUp.value) {
      await authStore.signUp(email.value, password.value)
    } else {
      await authStore.login(email.value, password.value)
    }
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message || 'Authentication failed'
  } finally {
    loading.value = false
  }
}

async function handleOAuth(provider) {
  try {
    await authStore.loginWithProvider(provider)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message || `Failed to sign in with ${provider}`
  }
}

function handleDemo() {
  authStore.loginDemo()
  router.push('/')
}
</script>
