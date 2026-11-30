import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Check } from 'lucide-react'
import { BrandLockup } from '../components/Brand'
import { useApp } from '../context/AppContext'
import { authFlow } from '../lib/authClient'
import { LANGUAGES } from '../lib/i18n'

export default function Onboarding() {
  const { t, user, login, lang, changeLanguage } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [language, setLanguage] = useState(lang)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (name.trim().length < 2) {
      setError(t('nameError'))
      return
    }
    setBusy(true)
    setError('')
    try {
      const data = await authFlow.onboarding(name.trim(), language)
      login(data.user)
      await changeLanguage(language)
      navigate('/dashboard', { replace: true })
    } catch {
      setError(t('errorGeneric'))
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex w-full max-w-md items-center px-4 py-4">
        <BrandLockup compact subtitle={t('tagline2')} />
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10">
        <div className="animate-rise rounded-[2rem] border border-ink/10 bg-white/90 p-5 shadow-xl shadow-brand/10 sm:p-6">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink">{t('onboardingTitle')}</h1>
          <p className="mt-1.5 text-[13.5px] text-ink-soft">{t('onboardingLead')}</p>

          <form onSubmit={submit}>
            <label htmlFor="name" className="mt-5 block text-[12.5px] font-semibold text-ink">
              {t('yourName')}
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value.slice(0, 60))}
              placeholder={t('namePlaceholder')}
              className="mt-1.5 h-14 w-full rounded-2xl border border-ink/15 bg-parchment px-3.5 text-[18px] font-semibold text-ink outline-none transition focus:border-brand focus:bg-white"
            />

            <fieldset className="mt-5">
              <legend className="text-[12.5px] font-semibold text-ink">{t('preferredLanguage')}</legend>
              <div className="mt-2 grid gap-2">
                {LANGUAGES.map((option) => {
                  const active = language === option.code
                  return (
                    <button
                      key={option.code}
                      type="button"
                      onClick={() => {
                        setLanguage(option.code)
                        changeLanguage(option.code)
                      }}
                      aria-pressed={active}
                      className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-4 text-left transition ${
                        active
                          ? 'border-brand bg-brand/8 text-ink shadow-sm'
                          : 'border-ink/12 bg-white text-ink-soft hover:border-brand/30'
                      }`}
                    >
                      <span>
                        <span className="block text-[15px] font-bold">{option.label}</span>
                        <span className="block text-[11px] uppercase tracking-wide text-ink-soft/70">
                          {option.speech}
                        </span>
                      </span>
                      {active && (
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-white">
                          <Check size={15} aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
                <AlertTriangle size={15} aria-hidden="true" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || name.trim().length < 2}
              className="kp-btn mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-[16px] font-bold text-white shadow-lg shadow-brand/25 disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink-soft/60 disabled:shadow-none"
            >
              {busy ? t('saving') : t('finishSetup')}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>

          <p className="mt-3 text-center text-[11px] text-ink-soft/80">{t('onboardingNote')}</p>
        </div>
      </main>
    </div>
  )
}
