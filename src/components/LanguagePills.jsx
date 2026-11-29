import { LANGUAGES } from '../lib/i18n'
import { useApp } from '../context/AppContext'

export default function LanguagePills({ className = '', size = 'sm' }) {
  const { lang, changeLanguage, t } = useApp()
  return (
    <div
      className={`flex items-center gap-1 rounded-full border border-ink/10 bg-white/80 p-1 shadow-sm ${className}`}
      role="group"
      aria-label={t('navLanguages')}
    >
      {LANGUAGES.map((language) => {
        const active = lang === language.code
        return (
          <button
            key={language.code}
            type="button"
            onClick={() => changeLanguage(language.code)}
            aria-pressed={active}
            aria-label={language.label}
            className={`min-h-9 rounded-full font-semibold transition ${
              size === 'sm' ? 'px-2.5 text-[12px]' : 'px-3.5 text-[14px]'
            } ${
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
  )
}
