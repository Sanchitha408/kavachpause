import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ArrowRight, Lock, MessageCircle, ShieldCheck } from 'lucide-react'
import { BrandLockup } from '../components/Brand'
import LanguagePills from '../components/LanguagePills'
import { useApp } from '../context/AppContext'
import { authFlow } from '../lib/authClient'
import { LANGUAGES } from '../lib/i18n'

export default function Login() {
  const { t, login, user } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [demoCode, setDemoCode] = useState(null)
  const [demoReason, setDemoReason] = useState('no_keys')
  const [error, setError] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [resendIn, setResendIn] = useState(0)
  const boxes = useRef([])
  const [requestedPhone, setRequestedPhone] = useState('')

  useEffect(() => {
    if (user?.onboarded) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  useEffect(() => {
    if (resendIn <= 0) return undefined
    const timer = setTimeout(() => setResendIn((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  useEffect(() => {
    if (step === 'otp') boxes.current[0]?.focus()
  }, [step])

  const errorText = (code, data = {}) => {
    if (code === 'wrong_code') {
      return `${t('wrongOtp')} ${data.attemptsLeft !== undefined ? t('attemptsLeft', { count: data.attemptsLeft }) : ''}`
    }
    if (code === 'expired' || code === 'no_active_code') return t('otpExpired')
    if (code === 'too_many_attempts') return t('otpAttempts')
    if (code === 'rate_limited') return t('rateLimited', { minutes: data.retryAfterMinutes || 10 })
    if (code === 'delivery_failed') return t('deliveryFailed')
    if (code === 'invalid_phone') return t('invalidPhone')
    if (code === 'invalid_code') return t('invalidCode')
    if (code === 'network' || code === 'server_unavailable' || code === 'server_error') {
      return t('serverUnavailable')
    }
    return t('errorGeneric')
  }

  const sendOtp = async (event) => {
    event?.preventDefault?.()
    const digits = phone.replace(/\D/g, '')
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError(t('invalidPhone'))
      return
    }
    setBusy(true)
    setError('')
    try {
      const data = await authFlow.requestOtp(digits)
      setRequestedPhone(data.phone)
      setDemoCode(data.demoCode || null)
      setDemoReason(data.reason || 'no_keys')
      setResendIn(data.resendAfter || 30)
      setAttemptsLeft(null)
      setStep('otp')
      setOtp(['', '', '', '', '', ''])
    } catch (err) {
      setDemoCode(null)
      setError(errorText(err.message, err.data))
    } finally {
      setBusy(false)
    }
  }

  const verify = async (codeValue) => {
    const code = (codeValue || otp.join('')).replace(/\D/g, '')
    if (code.length !== 6 || busy) return
    setBusy(true)
    setError('')
    try {
      const data = await authFlow.verifyOtp(requestedPhone || phone, code)
      login(data.user, data.settings)
      navigate(data.user.onboarded ? '/dashboard' : '/onboarding', { replace: true })
    } catch (err) {
      setError(errorText(err.message, err.data))
      setAttemptsLeft(err.data?.attemptsLeft ?? null)
      setOtp(['', '', '', '', '', ''])
      boxes.current[0]?.focus()
    } finally {
      setBusy(false)
    }
  }

  const setDigit = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...otp]
    next[index] = digit
    setOtp(next)
    if (digit && index < 5) boxes.current[index + 1]?.focus()
    if (digit && index === 5) {
      const code = next.join('')
      if (code.length === 6) verify(code)
    }
  }

  const onKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      boxes.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) boxes.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < 5) boxes.current[index + 1]?.focus()
  }

  const onPaste = (event) => {
    const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    event.preventDefault()
    const next = Array.from({ length: 6 }, (_, index) => text[index] || '')
    setOtp(next)
    boxes.current[Math.min(text.length, 5)]?.focus()
    if (text.length === 6) verify(text)
  }

  return (
    <div className="min-h-svh">
      <header className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
        <BrandLockup compact subtitle={t('tagline2')} />
        <div className="ml-auto">
          <LanguagePills />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-12 pt-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-[12.5px] font-semibold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {t('loginBack')}
        </Link>

        <div className="animate-rise mt-2 rounded-[2rem] border border-ink/10 bg-white/90 p-5 shadow-xl shadow-brand/10 sm:p-6">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>

          {step === 'phone' ? (
            <form onSubmit={sendOtp}>
              <h1 className="mt-4 text-center text-[26px] font-bold leading-tight tracking-tight text-ink">
                {t('loginTitle')}
              </h1>
              <p className="mx-auto mt-1.5 max-w-xs text-center text-[13.5px] leading-relaxed text-ink-soft">
                {t('loginLead')}
              </p>

              <label htmlFor="phone" className="mt-6 block text-[12.5px] font-semibold text-ink">
                {t('phoneLabel')}
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-ink/15 bg-parchment px-3 focus-within:border-brand/50">
                <span className="flex items-center gap-1.5 border-r border-ink/10 py-3 pr-3 text-[15px] font-semibold text-ink">
                  <span aria-hidden="true">🇮🇳</span> +91
                </span>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
                    setError('')
                  }}
                  placeholder={t('phonePlaceholder')}
                  aria-describedby={error ? 'login-error' : undefined}
                  className="h-14 w-full min-w-0 bg-transparent text-[18px] font-semibold tracking-wide text-ink outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-soft/50"
                />
              </div>

              {error && (
                <p id="login-error" role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || phone.length !== 10}
                className="kp-btn mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-[16px] font-bold text-white shadow-lg shadow-brand/25 disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink-soft/60 disabled:shadow-none"
              >
                <MessageCircle size={19} aria-hidden="true" />
                {busy ? t('sendingOtp') : t('continueBtn')}
              </button>

              <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-snug text-ink-soft">
                <Lock size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                {t('secureNote')}
              </p>
            </form>
          ) : (
            <div>
              <h1 className="mt-4 text-center text-[26px] font-bold leading-tight tracking-tight text-ink">
                {t('otpTitle')}
              </h1>
              <p className="mt-1.5 text-center text-[13px] text-ink-soft">
                {t('otpSentTo')}{' '}
                <span className="font-semibold text-ink">+91 {requestedPhone.replace('+91', '')}</span>
              </p>

              {demoCode && (
                <div className="mt-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3">
                  <p className="text-[13px] font-bold text-amber-950">
                    {t('demoOtpBanner', { code: demoCode })}
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-amber-900/80">
                    {demoReason === 'delivery_failed'
                      ? t('demoOtpFallbackNote')
                      : demoReason === 'api_unavailable'
                        ? t('demoOtpOfflineNote')
                        : t('demoOtpNote')}
                  </p>
                </div>
              )}

              <div
                className="mt-5 flex justify-between gap-1.5 sm:gap-2"
                role="group"
                aria-label={t('otpLabel')}
                onPaste={onPaste}
              >
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      boxes.current[index] = element
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    aria-label={`${t('otpLabel')} ${index + 1}`}
                    value={digit}
                    onChange={(event) => setDigit(index, event.target.value)}
                    onKeyDown={(event) => onKeyDown(index, event)}
                    maxLength={1}
                    className="h-14 min-h-14 w-full rounded-xl border border-ink/15 bg-parchment text-center text-[22px] font-bold text-ink outline-none transition focus:border-brand focus:bg-white"
                  />
                ))}
              </div>

              {error && (
                <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => verify()}
                disabled={busy || otp.join('').length !== 6}
                className="kp-btn mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-[16px] font-bold text-white shadow-lg shadow-brand/25 disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink-soft/60 disabled:shadow-none"
              >
                {busy ? t('verifying') : t('verifyBtn')}
                <ArrowRight size={18} aria-hidden="true" />
              </button>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={busy || resendIn > 0}
                  className="min-h-11 rounded-full px-2 text-[12.5px] font-semibold text-brand disabled:text-ink-soft/50"
                >
                  {resendIn > 0 ? t('resendIn', { seconds: resendIn }) : t('resendBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone')
                    setError('')
                    setDemoCode(null)
                    setDemoReason('no_keys')
                    setAttemptsLeft(null)
                    setOtp(['', '', '', '', '', ''])
                  }}
                  className="min-h-11 rounded-full px-2 text-[12.5px] font-semibold text-ink-soft hover:text-ink"
                >
                  {t('changeNumber')}
                </button>
              </div>
              {attemptsLeft !== null && attemptsLeft <= 2 && (
                <p className="mt-1 text-center text-[11px] text-ink-soft">{t('attemptsLeft', { count: attemptsLeft })}</p>
              )}
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-soft/70">
          {LANGUAGES.map((language) => language.label).join(' · ')} · {t('footerTeam')}
        </p>
      </main>
    </div>
  )
}
