import { ApiError, authApi } from './api'
import {
  DemoError,
  clearDemoSession,
  demoSession,
  requestDemoOtp,
  updateDemoUser,
  verifyDemoOtp,
} from './demoAuth'

// `npm run dev` and the Docker/Node deploy answer /api with JSON. A static
// Vercel deployment answers 404 (or index.html), and a crashed API answers 5xx.
// None of those should dead-end the login, so they switch to the local demo.
export function isApiUnavailable(error) {
  if (error instanceof DemoError) return false
  if (!(error instanceof ApiError)) return false
  const code = String(error.message || '')
  return (
    error.status === 0 ||
    error.status === 404 ||
    error.status >= 500 ||
    code === 'server_unavailable' ||
    code === 'network' ||
    code === 'server_error' ||
    code.startsWith('request_failed_')
  )
}

// Set once a request proves the API is missing, so the OTP step does not repeat
// a doomed network call and can verify straight from localStorage.
let localDemo = false

export const isLocalDemo = () => localDemo

export const authFlow = {
  async requestOtp(phone) {
    try {
      const data = await authApi.requestOtp(phone)
      localDemo = false
      return data
    } catch (error) {
      if (!isApiUnavailable(error)) throw error
      localDemo = true
      return requestDemoOtp(phone)
    }
  },

  async verifyOtp(phone, code) {
    if (localDemo) return verifyDemoOtp(phone, code)
    try {
      return await authApi.verifyOtp(phone, code)
    } catch (error) {
      if (!isApiUnavailable(error)) throw error
      localDemo = true
      return verifyDemoOtp(phone, code)
    }
  },

  async me() {
    try {
      const data = await authApi.me()
      localDemo = false
      return data
    } catch (error) {
      if (!isApiUnavailable(error)) throw error
      localDemo = true
      return demoSession()
    }
  },

  async onboarding(name, language) {
    try {
      return await authApi.onboarding(name, language)
    } catch (error) {
      if (!isApiUnavailable(error)) throw error
      localDemo = true
      return updateDemoUser({ name, language, onboarded: true })
    }
  },

  async logout() {
    localDemo = false
    try {
      await authApi.logout()
    } catch {
      /* the local session is what matters here */
    }
    clearDemoSession()
  },
}
