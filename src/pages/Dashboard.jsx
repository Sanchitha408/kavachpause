import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  IndianRupee,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Users,
  Volume2,
} from 'lucide-react'
import AppShell from '../components/AppShell'
import Flow from '../components/Flow'
import InstallPrompt from '../components/InstallPrompt'
import { useApp } from '../context/AppContext'
import { authApi } from '../lib/api'
import { formatINR } from '../lib/scamDetector'
import { OFFICIAL_NUMBERS } from '../lib/officialNumbers'
import { speakSmart } from '../lib/voiceio'

const LEVEL_TONE = {
  high: 'bg-rose-100 text-rose-800',
  caution: 'bg-amber-100 text-amber-800',
  safe: 'bg-emerald-100 text-emerald-800',
}

const LEVEL_KEY = { high: 'recentHigh', caution: 'recentCaution', safe: 'recentSafe' }

function greetingKey(hour) {
  if (hour < 12) return 'greetingMorning'
  if (hour < 17) return 'greetingAfternoon'
  return 'greetingEvening'
}

export default function Dashboard() {
  const { t, user, settings, lang } = useApp()
  const [activity, setActivity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedCaller, setSelectedCaller] = useState(OFFICIAL_NUMBERS[0].id)
  const reloadTimer = useRef(null)
  const verifyRef = useRef(null)

  const load = useCallback(async () => {
    try {
      const data = await authApi.bootstrap()
      setActivity(data)
    } catch {
      /* keep the last known snapshot */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    return () => clearTimeout(reloadTimer.current)
  }, [load])

  const reloadSoon = useCallback(() => {
    clearTimeout(reloadTimer.current)
    reloadTimer.current = setTimeout(load, 900)
  }, [load])

  const speakCaller = useCallback(
    (item) =>
      speakSmart(
        t('verifySpeakLine', {
          org: t(item.labelKey),
          number: item.display,
          note: t('verifyNote'),
        }),
        lang,
        settings,
      ),
    [lang, settings, t],
  )

  const handleClaimDetected = useCallback(
    (id) => {
      const item = OFFICIAL_NUMBERS.find((entry) => entry.id === id)
      if (!item) return
      setSelectedCaller(id)
      setTimeout(() => verifyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200)
      speakCaller(item)
    },
    [speakCaller],
  )

  const contacts = activity?.contacts || []
  const caller = OFFICIAL_NUMBERS.find((item) => item.id === selectedCaller) || OFFICIAL_NUMBERS[0]
  const [hour] = useState(() => new Date().getHours())
  const firstName = (user?.name || '').split(' ')[0] || t('hello')

  return (
    <AppShell>
      <div className="pt-2">
        <h1 className="text-[30px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">
          {t(greetingKey(hour))}, {firstName}
        </h1>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">{t('dashSub')}</p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <Stat
          Icon={ShieldAlert}
          value={activity?.paused ?? 0}
          label={t('statPaused')}
          tone="bg-rose-50 text-rose-600"
        />
        <Stat
          Icon={IndianRupee}
          value={formatINR(activity?.protectedAmount ?? 0)}
          label={t('statProtected')}
          tone="bg-emerald-50 text-emerald-700"
          compact
        />
        <Stat
          Icon={CheckCircle2}
          value={activity?.checksThisMonth ?? 0}
          label={t('statChecks')}
          tone="bg-brand/10 text-brand"
        />
      </div>

      <div className="mt-3">
        <InstallPrompt />
      </div>

      <div className="mt-3">
        <Flow
          contacts={contacts}
          onActivityChange={reloadSoon}
          onClaimDetected={handleClaimDetected}
          assistantName={settings.assistantName}
        />
      </div>

      <section className="mt-6 rounded-3xl border border-ink/10 bg-white/80 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold text-ink">{t('recentTitle')}</h2>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
            {loading ? t('loading') : `${activity?.recentChecks?.length || 0}/5`}
          </span>
        </div>
        {activity?.recentChecks?.length ? (
          <ul className="mt-3 divide-y divide-ink/5">
            {activity.recentChecks.map((check) => (
              <li key={check.id} className="flex items-start gap-3 py-2.5">
                <span
                  className={`mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    LEVEL_TONE[check.level] || LEVEL_TONE.safe
                  }`}
                >
                  {t(LEVEL_KEY[check.level] || 'recentSafe')}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{check.transcript}</p>
                  <p className="text-[10.5px] text-ink-soft">
                    {new Date(check.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                    {check.amount ? ` · ${formatINR(check.amount)}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 rounded-2xl bg-parchment px-3 py-3 text-[12.5px] text-ink-soft">{t('recentEmpty')}</p>
        )}
      </section>

      <section className="mt-4 rounded-3xl border border-ink/10 bg-white/80 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
            <Users size={17} className="text-brand" aria-hidden="true" />
            {t('emergencyTitle')}
          </h2>
          <Link
            to="/settings#contacts"
            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-brand/10 px-3 text-[11.5px] font-bold text-brand"
          >
            {t('addContacts')}
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>

        {contacts.length ? (
          <ul className="mt-3 space-y-2">
            {contacts.slice(0, 3).map((contact) => (
              <li
                key={contact.id}
                className="flex items-center gap-3 rounded-2xl border border-ink/8 bg-parchment/70 px-3 py-2.5"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-200 text-[14px] font-bold text-amber-950">
                  {contact.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-[13.5px] font-semibold text-ink">
                    {contact.name}
                    {contact.isPrimary ? (
                      <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand">
                        {t('primaryBadge')}
                      </span>
                    ) : null}
                  </p>
                  <p className="truncate text-[11px] text-ink-soft">
                    {contact.relation ? `${contact.relation} · ` : ''}
                    {contact.phone}
                  </p>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  aria-label={t('callPrimary', { name: contact.name })}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white"
                >
                  <PhoneCall size={17} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 rounded-2xl bg-amber-50 px-3 py-3 text-[12.5px] text-amber-900">
            {t('noPrimary')}{' '}
            <Link to="/settings#contacts" className="font-bold underline">
              {t('addContacts')}
            </Link>
          </p>
        )}
      </section>

      <section ref={verifyRef} className="mt-4 rounded-3xl border border-ink/10 bg-white/80 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
          <ShieldCheck size={17} className="text-brand" aria-hidden="true" />
          {t('verifyTitle')}
        </h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{t('verifyLead')}</p>

        <label htmlFor="caller" className="mt-3 block text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
          {t('verifyPick')}
        </label>
        <select
          id="caller"
          value={selectedCaller}
          onChange={(event) => setSelectedCaller(event.target.value)}
          className="mt-1 h-12 w-full rounded-2xl border border-ink/15 bg-parchment px-3 text-[14px] font-semibold text-ink outline-none focus:border-brand"
        >
          {OFFICIAL_NUMBERS.map((item) => (
            <option key={item.id} value={item.id}>
              {t(item.labelKey)}
            </option>
          ))}
        </select>

        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <a
            href={`tel:${caller.number}`}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand px-3 text-[14px] font-bold text-white"
          >
            <PhoneCall size={16} aria-hidden="true" />
            {caller.display}
          </a>
          <a
            href={caller.website}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-ink/15 bg-white px-3 text-[13px] font-semibold text-ink-soft"
          >
            <BadgeCheck size={15} aria-hidden="true" />
            {t('verifyCta')}
          </a>
        </div>
        <button
          type="button"
          onClick={() => speakCaller(caller)}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-brand/25 bg-brand/5 px-3 text-[12px] font-bold text-brand"
        >
          <Volume2 size={15} aria-hidden="true" />
          {t('verifyRead')}
        </button>
        <p className="mt-2 text-[10.5px] leading-snug text-ink-soft/80">⚠ {t('verifyNote')}</p>
      </section>

      <section className="mt-4 flex flex-col gap-3 rounded-3xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-rose-600 text-white">
          <Siren size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold text-rose-950">{t('helplineTitle')}</h2>
          <p className="text-[12px] leading-snug text-rose-900/80">{t('helplineLead')}</p>
        </div>
        <div className="flex gap-2">
          <a
            href="tel:1930"
            className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-rose-600 px-4 text-[14px] font-bold text-white sm:flex-none"
          >
            <PhoneCall size={15} aria-hidden="true" />
            {t('helplineCall')}
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 flex-1 items-center justify-center rounded-2xl border border-rose-300 bg-white px-3 text-[12.5px] font-bold text-rose-800 sm:flex-none"
          >
            {t('helplineReport')}
          </a>
        </div>
      </section>
    </AppShell>
  )
}

function Stat({ Icon, value, label, tone, compact = false }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white/85 p-2.5 text-center shadow-sm sm:p-3">
      <span className={`mx-auto grid h-8 w-8 place-items-center rounded-xl ${tone}`}>
        <Icon size={16} aria-hidden="true" />
      </span>
      <p
        className={`mt-1.5 font-bold leading-tight tracking-tight text-ink ${
          compact ? 'text-[14px] sm:text-[16px]' : 'text-[19px] sm:text-[22px]'
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[10px] font-semibold leading-tight text-ink-soft">{label}</p>
    </div>
  )
}
