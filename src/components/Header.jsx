import { ShieldCheck } from 'lucide-react'
import { LANGUAGES } from '../lib/i18n'

export default function Header({ lang, onLangChange, t }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/25">
          <ShieldCheck size={22} strokeWidth={2.2} aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold leading-tight tracking-tight">
            Kavach<span className="text-brand">Pause</span>
          </p>
          <p className="truncate text-[11px] leading-tight text-ink-soft">{t('tagline')}</p>
        </div>

        <div className="ml-auto flex items-center gap-1 rounded-full border border-ink/10 bg-white/80 p-1 shadow-sm">
          <span className="sr-only">Language</span>
          {LANGUAGES.map((language) => {
            const active = lang === language.code
            return (
              <button
                key={language.code}
                type="button"
                onClick={() => onLangChange(language.code)}
                aria-pressed={active}
                aria-label={language.label}
                className={`min-h-8 rounded-full px-2.5 text-[12px] font-semibold transition sm:px-3 ${
                  active
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-ink-soft hover:bg-canvas hover:text-ink'
                }`}
              >
                {language.short}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
