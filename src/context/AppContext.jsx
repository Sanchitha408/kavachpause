import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, settingsApi } from '../lib/api'
import { SPEECH_CODES, fill, translate } from '../lib/i18n'

const AppContext = createContext(null)

const DEFAULT_SETTINGS = {
  assistantName: 'Kavach',
  language: 'en',
  voiceSpeed: 'normal',
  voiceType: 'auto',
  textSize: 'normal',
  highContrast: 0,
  sensitivity: 'normal',
  dailyLimit: 5000,
  weeklySummary: 0,
  wakeWord: 0,
}

const storedLang = () => {
  if (typeof window === 'undefined') return 'en'
  const value = window.localStorage.getItem('kp-lang')
  return ['en', 'hi', 'kn'].includes(value) ? value : 'en'
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [lang, setLang] = useState(storedLang)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await authApi.me()
        if (!alive) return
        if (data.user) {
          setUser(data.user)
          setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
          setLang(data.settings?.language || data.user.language || 'en')
        }
      } catch {
        /* offline or no session — stay logged out */
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  // Apply accessibility + language preferences to the document.
  useEffect(() => {
    const root = document.documentElement
    root.lang = SPEECH_CODES[lang] || 'en-IN'
    root.dataset.textSize = settings.textSize || 'normal'
    root.classList.toggle('kp-contrast', Boolean(settings.highContrast))
    if (user) {
      document.title = `${translate(lang, 'brandName')} — ${translate(lang, 'tagline2')}`
    }
    window.localStorage.setItem('kp-lang', lang)
  }, [lang, settings.textSize, settings.highContrast, user])

  const t = useCallback(
    (key, vars) => fill(translate(lang, key), vars),
    [lang],
  )

  const changeLanguage = useCallback(
    async (next) => {
      if (!['en', 'hi', 'kn'].includes(next)) return
      setLang(next)
      setSettings((current) => ({ ...current, language: next }))
      if (user) {
        try {
          const data = await settingsApi.update({ language: next })
          setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
          setUser((current) => (current ? { ...current, language: next } : current))
        } catch {
          /* keep the local choice; the server will catch up next time */
        }
      }
    },
    [user],
  )

  const updateSettings = useCallback(async (patch) => {
    const data = await settingsApi.update(patch)
    setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
    if (data.settings?.language) setLang(data.settings.language)
    if (data.settings?.language) {
      setUser((current) => (current ? { ...current, language: data.settings.language } : current))
    }
    return data.settings
  }, [])

  const applyLocalSettings = useCallback((patch) => {
    setSettings((current) => ({ ...DEFAULT_SETTINGS, ...current, ...patch }))
  }, [])

  const login = useCallback((nextUser, nextSettings) => {
    setUser(nextUser)
    if (nextSettings) {
      setSettings({ ...DEFAULT_SETTINGS, ...nextSettings })
      if (nextSettings.language) setLang(nextSettings.language)
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const data = await authApi.me()
    if (data.user) {
      setUser(data.user)
      setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
      setLang(data.settings?.language || data.user.language || 'en')
      return data
    }
    setUser(null)
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      /* local logout still applies */
    }
    setUser(null)
    setStatus(null)
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const value = useMemo(
    () => ({
      user,
      settings,
      lang,
      loading,
      status,
      setStatus,
      t,
      changeLanguage,
      updateSettings,
      applyLocalSettings,
      login,
      logout,
      refreshUser,
    }),
    [user, settings, lang, loading, status, t, changeLanguage, updateSettings, applyLocalSettings, login, logout, refreshUser],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
