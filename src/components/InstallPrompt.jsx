import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function InstallPrompt() {
  const { t } = useApp()
  const [event, setEvent] = useState(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const handler = (installEvent) => {
      installEvent.preventDefault()
      setEvent(installEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!event || dismissed) return null

  const install = async () => {
    try {
      event.prompt()
      await event.userChoice
    } catch {
      /* dismissed by the browser */
    }
    setDismissed(true)
    setEvent(null)
  }

  return (
    <div className="animate-rise flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-3.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white">
        <Download size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-bold text-ink">{t('installTitle')}</p>
        <p className="mt-0.5 text-[11.5px] leading-snug text-ink-soft">{t('installBody')}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={install}
            className="min-h-10 rounded-full bg-brand px-3.5 text-[12px] font-bold text-white"
          >
            {t('installBtn')}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="min-h-10 rounded-full px-3 text-[12px] font-semibold text-ink-soft"
          >
            {t('installLater')}
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={t('close')}
        className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-white"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  )
}
