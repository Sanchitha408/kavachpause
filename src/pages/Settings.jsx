import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Headphones,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
  Volume2,
} from 'lucide-react'
import AppShell from '../components/AppShell'
import { useApp } from '../context/AppContext'
import { contactsApi, profileApi } from '../lib/api'
import { LANGUAGES } from '../lib/i18n'
import { speakSmart } from '../lib/voiceio'

const TEXT_SIZES = ['normal', 'large', 'xlarge']
const SENSITIVITY = ['low', 'normal', 'high']

export default function Settings() {
  const { t, user, settings, updateSettings, changeLanguage, logout } = useApp()
  const navigate = useNavigate()
  const [contacts, setContacts] = useState([])
  const [assistantName, setAssistantName] = useState(settings.assistantName || 'Kavach')
  const [limitValue, setLimitValue] = useState(String(settings.dailyLimit ?? 5000))
  const [savingName, setSavingName] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [draft, setDraft] = useState({ name: '', relation: '', phone: '', isPrimary: contacts.length === 0 })
  const [editingId, setEditingId] = useState(null)
  const [contactBusy, setContactBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const contactsRef = useRef(null)

  const flash = (message) => {
    setToast(message)
    setTimeout(() => setToast(''), 2200)
  }

  const loadContacts = useCallback(async () => {
    try {
      const data = await contactsApi.list()
      setContacts(data.contacts || [])
    } catch {
      /* keep empty */
    }
  }, [])

  useEffect(() => {
    loadContacts()
    if (window.location.hash === '#contacts') {
      setTimeout(() => contactsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250)
    }
  }, [loadContacts])

  const patch = async (change) => {
    setError('')
    try {
      await updateSettings(change)
      flash(t('settingsSaved'))
    } catch (err) {
      setError(err?.message === 'invalid_limit' ? t('dailyLimitHint') : t('errorGeneric'))
    }
  }

  const saveName = async () => {
    if (assistantName.trim().length < 2) return
    setSavingName(true)
    try {
      await patch({ assistantName: assistantName.trim() })
    } finally {
      setSavingName(false)
    }
  }

  const saveLimit = async () => {
    const value = Number(limitValue)
    if (!Number.isFinite(value) || value < 100) return
    await patch({ dailyLimit: Math.round(value) })
  }

  const saveContact = async (event) => {
    event.preventDefault()
    setContactBusy(true)
    setError('')
    try {
      if (editingId) {
        const data = await contactsApi.update(editingId, draft)
        setContacts(data.contacts)
      } else {
        const data = await contactsApi.create(draft)
        setContacts(data.contacts)
      }
      setDraft({ name: '', relation: '', phone: '', isPrimary: false })
      setEditingId(null)
      flash(t('saved'))
    } catch (err) {
      if (err?.message === 'contact_limit') setError(t('contactLimit'))
      else if (err?.message === 'invalid_phone') setError(t('invalidPhone'))
      else setError(t('errorGeneric'))
    } finally {
      setContactBusy(false)
    }
  }

  const editContact = (contact) => {
    setEditingId(contact.id)
    setDraft({
      name: contact.name,
      relation: contact.relation || '',
      phone: contact.phone,
      isPrimary: Boolean(contact.isPrimary),
    })
    contactsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const deleteContact = async (id) => {
    try {
      const data = await contactsApi.remove(id)
      setContacts(data.contacts)
      if (editingId === id) {
        setEditingId(null)
        setDraft({ name: '', relation: '', phone: '', isPrimary: false })
      }
    } catch {
      setError(t('errorGeneric'))
    }
  }

  const makePrimary = async (id) => {
    try {
      const data = await contactsApi.update(id, { isPrimary: true })
      setContacts(data.contacts)
    } catch {
      setError(t('errorGeneric'))
    }
  }

  const removeData = async () => {
    try {
      await profileApi.remove()
    } catch {
      /* account already gone */
    }
    await logout()
    navigate('/')
  }

  return (
    <AppShell>
      <div className="flex items-start gap-3 pt-2">
        <Link
          to="/profile"
          aria-label={t('back')}
          className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white text-ink-soft"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink sm:text-[30px]">
            {t('settingsTitle')}
          </h1>
          <p className="mt-1 text-[13px] text-ink-soft">{t('settingsLead')}</p>
        </div>
      </div>

      {toast && (
        <p
          role="status"
          className="animate-pop mt-3 flex items-center gap-2 rounded-2xl bg-emerald-600 px-3.5 py-2.5 text-[13px] font-semibold text-white"
        >
          <Check size={16} aria-hidden="true" />
          {toast}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 flex items-center gap-2 rounded-2xl bg-rose-50 px-3.5 py-2.5 text-[13px] text-rose-800">
          <AlertTriangle size={16} aria-hidden="true" />
          {error}
        </p>
      )}

      {/* Assistant */}
      <Section Icon={Headphones} title={t('assistantSection')}>
        <label htmlFor="assistant-name" className="block text-[12px] font-semibold text-ink">
          {t('assistantNameLabel')}
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="assistant-name"
            value={assistantName}
            onChange={(event) => setAssistantName(event.target.value.slice(0, 20))}
            className="h-13 min-h-13 w-full rounded-2xl border border-ink/15 bg-parchment px-3.5 text-[16px] font-semibold text-ink outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={saveName}
            disabled={savingName || assistantName.trim().length < 2}
            className="inline-flex min-h-13 shrink-0 items-center gap-1.5 rounded-2xl bg-brand px-4 text-[13px] font-bold text-white disabled:opacity-50"
          >
            <Save size={15} aria-hidden="true" />
            {t('save')}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-ink-soft">{t('assistantNameHint')}</p>

        <div className="mt-4 rounded-2xl border border-ink/10 bg-parchment/70 p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-bold text-ink">{t('wakeWordLabel')}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink-soft">{t('wakeWordHint')}</p>
            </div>
            <Switch
              checked={Number(settings.wakeWord) === 1}
              onChange={(value) => patch({ wakeWord: value })}
              label={t('wakeWordLabel')}
            />
          </div>
          <p className="mt-2 rounded-xl bg-amber-50 px-2.5 py-2 text-[11px] leading-snug text-amber-900">
            {t('wakeWordHonest')}
          </p>
          <button
            type="button"
            onClick={() => speakSmart(t('wakeGreeting', { name: settings.assistantName }), settings.language, settings)}
            className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-brand/25 bg-white px-3 text-[11.5px] font-bold text-brand"
          >
            <Volume2 size={14} aria-hidden="true" />
            {t('testWake')}
          </button>
        </div>
      </Section>

      {/* Contacts */}
      <div ref={contactsRef} id="contacts">
        <Section Icon={UserPlus} title={t('contactsSection')}>
          <p className="text-[11.5px] leading-snug text-ink-soft">{t('contactsLead')}</p>

          {contacts.length ? (
            <ul className="mt-3 space-y-2">
              {contacts.map((contact) => (
                <li
                  key={contact.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-ink/8 bg-parchment/60 p-2.5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-200 text-[14px] font-bold text-amber-950">
                    {contact.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[13px] font-bold text-ink">
                      {contact.name}
                      {contact.isPrimary ? (
                        <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-brand">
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
                    className="grid h-10 w-10 place-items-center rounded-full bg-brand/10 text-brand"
                  >
                    <Phone size={15} aria-hidden="true" />
                  </a>
                  {!contact.isPrimary && (
                    <button
                      type="button"
                      onClick={() => makePrimary(contact.id)}
                      aria-label={t('makePrimary')}
                      title={t('makePrimary')}
                      className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-white"
                    >
                      <ShieldCheck size={16} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => editContact(contact)}
                    aria-label={t('edit')}
                    className="grid h-10 min-w-10 place-items-center rounded-full px-2 text-[11px] font-semibold text-ink-soft hover:bg-white"
                  >
                    {t('edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteContact(contact.id)}
                    aria-label={t('delete')}
                    className="grid h-10 w-10 place-items-center rounded-full text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 rounded-xl bg-parchment px-3 py-2 text-[12px] text-ink-soft">{t('noContacts')}</p>
          )}

          {(contacts.length < 5 || editingId) && (
            <form onSubmit={saveContact} className="mt-3 space-y-2 rounded-2xl border border-ink/10 bg-white p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label={t('contactName')}>
                  <input
                    value={draft.name}
                    onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                    className="h-12 w-full rounded-xl border border-ink/15 bg-parchment px-3 text-[14px] font-semibold text-ink outline-none focus:border-brand"
                  />
                </Field>
                <Field label={t('contactRelation')}>
                  <input
                    value={draft.relation}
                    onChange={(event) => setDraft((current) => ({ ...current, relation: event.target.value }))}
                    className="h-12 w-full rounded-xl border border-ink/15 bg-parchment px-3 text-[14px] text-ink outline-none focus:border-brand"
                  />
                </Field>
              </div>
              <Field label={t('contactPhone')}>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={draft.phone}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, phone: event.target.value.replace(/[^\d+]/g, '').slice(0, 13) }))
                  }
                  className="h-12 w-full rounded-xl border border-ink/15 bg-parchment px-3 text-[14px] font-semibold text-ink outline-none focus:border-brand"
                />
              </Field>
              <label className="flex min-h-11 items-center gap-2 text-[12.5px] font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(draft.isPrimary)}
                  onChange={(event) => setDraft((current) => ({ ...current, isPrimary: event.target.checked }))}
                  className="h-5 w-5 accent-[#0d6b58]"
                />
                {t('makePrimary')}
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={contactBusy}
                  className="flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 text-[13px] font-bold text-white disabled:opacity-60"
                >
                  <Plus size={15} aria-hidden="true" />
                  {editingId ? t('saveContact') : t('addContact')}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null)
                      setDraft({ name: '', relation: '', phone: '', isPrimary: false })
                    }}
                    className="min-h-12 rounded-xl border border-ink/15 px-3 text-[12.5px] font-semibold text-ink-soft"
                  >
                    {t('cancel')}
                  </button>
                )}
              </div>
            </form>
          )}
          {contacts.length >= 5 && <p className="mt-2 text-[11px] text-ink-soft">{t('contactLimit')}</p>}
        </Section>
      </div>

      {/* Language */}
      <Section Icon={MessageCircle} title={t('languageSection')}>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGES.map((language) => (
            <Pill
              key={language.code}
              active={settings.language === language.code}
              onClick={() => changeLanguage(language.code)}
            >
              {language.label}
            </Pill>
          ))}
        </div>
      </Section>

      {/* Voice */}
      <Section Icon={Volume2} title={t('voiceSection')}>
        <p className="text-[12px] font-semibold text-ink">{t('voiceSpeedLabel')}</p>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <Pill active={settings.voiceSpeed === 'slow'} onClick={() => patch({ voiceSpeed: 'slow' })}>
            {t('speedSlow')}
          </Pill>
          <Pill active={settings.voiceSpeed === 'normal'} onClick={() => patch({ voiceSpeed: 'normal' })}>
            {t('speedNormal')}
          </Pill>
        </div>

        <p className="mt-3 text-[12px] font-semibold text-ink">{t('voiceTypeLabel')}</p>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {[
            ['auto', 'voiceAuto'],
            ['female', 'voiceFemale'],
            ['male', 'voiceMale'],
          ].map(([value, key]) => (
            <Pill key={value} active={settings.voiceType === value} onClick={() => patch({ voiceType: value })}>
              {t(key)}
            </Pill>
          ))}
        </div>
        <p className="mt-2 text-[10.5px] leading-snug text-ink-soft/80">{t('micNote')}</p>
      </Section>

      {/* Accessibility */}
      <Section Icon={Check} title={t('accessibilitySection')}>
        <p className="text-[12px] font-semibold text-ink">{t('textSizeLabel')}</p>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {TEXT_SIZES.map((size) => (
            <Pill key={size} active={settings.textSize === size} onClick={() => patch({ textSize: size })}>
              {t(size === 'normal' ? 'textNormal' : size === 'large' ? 'textLarge' : 'textXLarge')}
            </Pill>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-parchment/70 p-3">
          <div>
            <p className="text-[13px] font-bold text-ink">{t('highContrastLabel')}</p>
            <p className="text-[11px] text-ink-soft">{t('highContrastHint')}</p>
          </div>
          <Switch
            checked={Boolean(settings.highContrast)}
            onChange={(value) => patch({ highContrast: value })}
            label={t('highContrastLabel')}
          />
        </div>
      </Section>

      {/* Safety */}
      <Section Icon={ShieldCheck} title={t('safetySection')}>
        <p className="text-[12px] font-semibold text-ink">{t('sensitivityLabel')}</p>
        <div className="mt-1.5 grid grid-cols-3 gap-2">
          {SENSITIVITY.map((value) => (
            <Pill key={value} active={settings.sensitivity === value} onClick={() => patch({ sensitivity: value })}>
              {t(value === 'low' ? 'sensitivityLow' : value === 'high' ? 'sensitivityHigh' : 'sensitivityNormal')}
            </Pill>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-ink-soft">{t('sensitivityHint')}</p>

        <label htmlFor="daily-limit" className="mt-3 block text-[12px] font-semibold text-ink">
          {t('dailyLimitLabel')}
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="daily-limit"
            type="number"
            min="100"
            step="100"
            value={limitValue}
            onChange={(event) => setLimitValue(event.target.value)}
            className="h-13 min-h-13 w-full rounded-2xl border border-ink/15 bg-parchment px-3.5 text-[16px] font-semibold text-ink outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={saveLimit}
            className="inline-flex min-h-13 shrink-0 items-center gap-1.5 rounded-2xl bg-brand px-4 text-[13px] font-bold text-white"
          >
            <Save size={15} aria-hidden="true" />
            {t('save')}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-ink-soft">{t('dailyLimitHint')}</p>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-parchment/70 p-3">
          <div>
            <p className="text-[13px] font-bold text-ink">{t('weeklySummaryLabel')}</p>
            <p className="text-[11px] text-ink-soft">{t('weeklySummaryHint')}</p>
          </div>
          <Switch
            checked={Boolean(settings.weeklySummary)}
            onChange={(value) => patch({ weeklySummary: value })}
            label={t('weeklySummaryLabel')}
          />
        </div>
      </Section>

      {/* Account */}
      <Section Icon={LogOut} title={t('accountSection')}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={async () => {
              await logout()
              navigate('/')
            }}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-ink/15 bg-white px-3 text-[13px] font-bold text-ink"
          >
            <LogOut size={15} aria-hidden="true" />
            {t('logoutBtn')}
          </button>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-rose-300 bg-rose-50 px-3 text-[13px] font-bold text-rose-700"
            >
              <Trash2 size={15} aria-hidden="true" />
              {t('deleteData')}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={removeData}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-rose-600 px-3 text-[13px] font-bold text-white"
              >
                {t('deleteData')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-ink/15 px-3 text-[12.5px] font-semibold text-ink-soft"
              >
                {t('cancel')}
              </button>
            </>
          )}
        </div>
        <p className="mt-2 text-[10.5px] leading-snug text-ink-soft/70">{t('deleteDataHint')}</p>
        <p className="mt-1 text-[10.5px] text-ink-soft/70">{user?.phone}</p>
      </Section>
    </AppShell>
  )
}

function Section({ Icon, title, children }) {
  return (
    <section className="mt-3 rounded-3xl border border-ink/10 bg-white/85 p-4 shadow-sm sm:p-5">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
        <Icon size={17} className="text-brand" aria-hidden="true" />
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold text-ink-soft">{label}</span>
      {children}
    </label>
  )
}

function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-12 rounded-2xl border px-2 text-[12.5px] font-bold transition ${
        active
          ? 'border-brand bg-brand/12 text-brand shadow-sm'
          : 'border-ink/12 bg-white text-ink-soft hover:border-brand/30'
      }`}
    >
      {children}
    </button>
  )
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition ${
        checked ? 'bg-brand' : 'bg-ink/20'
      }`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
          checked ? 'left-7' : 'left-1'
        }`}
      />
    </button>
  )
}
