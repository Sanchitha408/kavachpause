import { NavLink, useNavigate } from 'react-router-dom'
import { Home, LogOut, Settings, ShieldCheck, User } from 'lucide-react'
import { BrandLockup } from './Brand'
import LanguagePills from './LanguagePills'
import { useApp } from '../context/AppContext'
import WakeWordListener from './WakeWordListener'

const NAV = [
  { to: '/dashboard', key: 'navDashboard', Icon: Home },
  { to: '/practice', key: 'navPractice', Icon: ShieldCheck },
  { to: '/profile', key: 'navProfile', Icon: User },
  { to: '/settings', key: 'navSettings', Icon: Settings },
]

export default function AppShell({ children, wide = false }) {
  const { t, user, settings, logout } = useApp()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-svh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-3 focus:py-2 focus:text-white"
      >
        {t('skipToContent')}
      </a>

      <header className="sticky top-0 z-30 border-b border-ink/5 bg-canvas/90 backdrop-blur-md">
        <div
          className={`mx-auto flex items-center gap-2 px-3 py-2.5 sm:px-6 ${
            wide ? 'max-w-5xl' : 'max-w-3xl'
          }`}
        >
          <BrandLockup compact subtitle={t('tagline2')} />
          <div className="ml-auto flex items-center gap-2">
            <LanguagePills />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3 text-[12px] font-semibold text-ink-soft transition hover:border-brand/30 hover:text-ink"
            >
              <LogOut size={15} aria-hidden="true" />
              <span className="hidden sm:inline">{t('navLogout')}</span>
            </button>
          </div>
        </div>

        <nav className="mx-auto hidden max-w-3xl gap-1 px-4 pb-2 sm:flex" aria-label={t('navDashboard')}>
          {NAV.map(({ to, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group relative inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition ${
                  isActive ? 'bg-brand/10 text-brand' : 'text-ink-soft hover:bg-white/70 hover:text-ink'
                }`
              }
            >
              <Icon size={15} aria-hidden="true" />
              {t(key)}
            </NavLink>
          ))}
        </nav>
      </header>

      {user ? <WakeWordListener name={settings.assistantName || 'Kavach'} /> : null}

      <main id="main" className={`mx-auto w-full px-3 pb-28 pt-3 sm:px-6 sm:pb-12 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
        aria-label={t('navDashboard')}
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map(({ to, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold transition ${
                  isActive ? 'text-brand' : 'text-ink-soft'
                }`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {t(key)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
