import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  MessageCircle,
  Settings as SettingsIcon,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import AppShell from '../components/AppShell'
import { useApp } from '../context/AppContext'
import { activityApi, profileApi } from '../lib/api'
import { LANGUAGES } from '../lib/i18n'

export default function Profile() {
  const { t, user, settings, changeLanguage, refreshUser, logout } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [avatar, setAvatar] = useState(user?.avatar || '')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState(false)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [summaryNote, setSummaryNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    activityApi
      .weeklySummary()
      .then(setSummary)
      .catch(() => {})
  }, [])

  const pickPhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const size = 220
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const context = canvas.getContext('2d')
        const side = Math.min(image.width, image.height)
        context.drawImage(
          image,
          (image.width - side) / 2,
          (image.height - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size,
        )
        setAvatar(canvas.toDataURL('image/jpeg', 0.8))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const save = async (event) => {
    event.preventDefault()
    if (name.trim().length < 2) {
      setError(t('nameError'))
      return
    }
    setSaving(true)
    setError('')
    try {
      await profileApi.update({ name: name.trim(), avatar })
      await refreshUser()
      setSavedAt(true)
      setTimeout(() => setSavedAt(false), 2200)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setSaving(false)
    }
  }

  const sendSummary = () => {
    if (!summary?.primaryContact) {
      setSummaryNote(t('weeklyNoContact'))
      return
    }
    setSummaryNote(summary.delivery === 'demo' ? t('weeklyDemoNote') : t('saved'))
  }

  const removeData = async () => {
    try {
      await profileApi.remove()
    } catch {
      /* the account may already be gone */
    }
    await logout()
    navigate('/')
  }

  return (
    <AppShell>
      <div className="flex items-start justify-between gap-3 pt-2">
        <div>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink sm:text-[30px]">
            {t('profileTitle')}
          </h1>
          <p className="mt-1 text-[13px] text-ink-soft">{t('profileLead')}</p>
        </div>
        <Link
          to="/settings"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-brand px-3.5 text-[12.5px] font-bold text-white shadow-lg shadow-brand/20"
        >
          <SettingsIcon size={15} aria-hidden="true" />
          {t('openSettings')}
        </Link>
      </div>

      <form onSubmit={save} className="mt-4 rounded-3xl border border-ink/10 bg-white/85 p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-3">
          <div className="relative">
            {avatar ? (
              <img
                src={avatar}
                alt={t('photoLabel')}
                className="h-20 w-20 rounded-3xl object-cover ring-2 ring-brand/20"
              />
            ) : (
              <span className="grid h-20 w-20 place-items-center rounded-3xl bg-brand/10 text-brand">
                <UserRound size={34} aria-hidden="true" />
              </span>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label={avatar ? t('photoChange') : t('photoAdd')}
              className="absolute -bottom-1.5 -right-1.5 grid h-9 w-9 place-items-center rounded-full bg-brand text-white shadow-md"
            >
              <Camera size={15} aria-hidden="true" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-ink">{t('photoLabel')}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{t('photoHint')}</p>
            {avatar && (
              <button
                type="button"
                onClick={() => setAvatar('')}
                className="mt-1 min-h-8 rounded-full px-2 text-[11px] font-semibold text-rose-700"
              >
                {t('photoRemove')}
              </button>
            )}
          </div>
        </div>

        <label htmlFor="profile-name" className="mt-4 block text-[12px] font-semibold text-ink">
          {t('yourName')}
        </label>
        <input
          id="profile-name"
          value={name}
          onChange={(event) => setName(event.target.value.slice(0, 60))}
          className="mt-1 h-13 min-h-13 w-full rounded-2xl border border-ink/15 bg-parchment px-3.5 text-[16px] font-semibold text-ink outline-none focus:border-brand"
        />

        <label htmlFor="profile-phone" className="mt-3 block text-[12px] font-semibold text-ink">
          {t('phoneReadOnly')}
        </label>
        <input
          id="profile-phone"
          value={user?.phone || ''}
          readOnly
          aria-readonly="true"
          className="mt-1 h-13 min-h-13 w-full rounded-2xl border border-ink/10 bg-canvas px-3.5 text-[16px] font-semibold text-ink-soft outline-none"
        />

        <p className="mt-3 text-[12px] font-semibold text-ink">{t('preferredLanguage')}</p>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {LANGUAGES.map((language) => {
            const active = settings.language === language.code
            return (
              <button
                key={language.code}
                type="button"
                onClick={() => changeLanguage(language.code)}
                aria-pressed={active}
                className={`min-h-12 rounded-2xl border text-[14px] font-bold transition ${
                  active ? 'border-brand bg-brand/10 text-brand' : 'border-ink/12 bg-white text-ink-soft'
                }`}
              >
                {language.label}
              </button>
            )
          })}
        </div>

        {error && (
          <p role="alert" className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-800">
            <AlertTriangle size={15} aria-hidden="true" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="kp-btn mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-[15px] font-bold text-white shadow-lg shadow-brand/20 disabled:opacity-70"
        >
          {savedAt ? (
            <>
              <Check size={17} aria-hidden="true" />
              {t('saved')}
            </>
          ) : (
            <>
              <ShieldCheck size={17} aria-hidden="true" />
              {saving ? t('saving') : t('save')}
            </>
          )}
        </button>
        {user?.createdAt && (
          <p className="mt-2 text-center text-[10.5px] text-ink-soft/70">
            {t('memberSince', { date: new Date(user.createdAt).toLocaleDateString() })}
          </p>
        )}
      </form>

      <section className="mt-4 rounded-3xl border border-ink/10 bg-white/85 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <MessageCircle size={17} className="text-brand" aria-hidden="true" />
          {t('weeklyTitle')}
        </h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{t('weeklyLead')}</p>

        {summary ? (
          <>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
              {t('weeklyPreview')}
            </p>
            <p className="mt-1 rounded-2xl rounded-tl-sm bg-parchment px-3 py-2.5 text-[12.5px] leading-snug text-ink">
              {summary.preview?.[settings.language] || summary.preview?.en}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-ink-soft">
                {t('weeklyCount', { count: summary.pausedCount })} ·{' '}
                {summary.primaryContact?.name || t('weeklyNoContact')}
              </p>
              <button
                type="button"
                onClick={sendSummary}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand px-3.5 text-[12px] font-bold text-white"
              >
                <ArrowRight size={14} aria-hidden="true" />
                {t('weeklySend')}
              </button>
            </div>
            {summaryNote && (
              <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] text-amber-900">{summaryNote}</p>
            )}
            <p className="mt-2 text-[10.5px] leading-snug text-ink-soft/70">{t('weeklyDemoNote')}</p>
          </>
        ) : (
          <p className="mt-2 text-[12px] text-ink-soft">{t('loading')}</p>
        )}
      </section>

      <section className="mt-4 rounded-3xl border border-rose-200 bg-rose-50/70 p-4 sm:p-5">
        <h2 className="text-[14px] font-bold text-rose-950">{t('dangerZone')}</h2>
        <p className="mt-1 text-[11.5px] leading-snug text-rose-900/80">{t('deleteDataHint')}</p>
        {confirmDelete ? (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <p className="flex-1 text-[12px] font-semibold text-rose-900">{t('deleteConfirm')}</p>
            <button
              type="button"
              onClick={removeData}
              className="min-h-11 rounded-2xl bg-rose-600 px-4 text-[12.5px] font-bold text-white"
            >
              {t('deleteData')}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-11 rounded-2xl border border-rose-300 px-4 text-[12.5px] font-semibold text-rose-800"
            >
              {t('cancel')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-rose-300 bg-white px-3.5 text-[12.5px] font-bold text-rose-700"
          >
            <Trash2 size={15} aria-hidden="true" />
            {t('deleteData')}
          </button>
        )}
      </section>
    </AppShell>
  )
}
