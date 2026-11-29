import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BrandMark } from './components/Brand'
import { useApp } from './context/AppContext'
const Landing = lazy(() => import('./pages/Landing'))
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import Practice from './pages/Practice'

function Splash() {
  return (
    <div className="grid min-h-svh place-items-center px-6">
      <div className="text-center">
        <BrandMark className="mx-auto h-20 w-20 animate-pulse rounded-[22%]" />
        <p className="mt-3 text-[13px] font-semibold text-ink-soft">KavachPause</p>
      </div>
    </div>
  )
}

function Protected({ children, allowOnboarding = false }) {
  const { user, loading } = useApp()
  const location = useLocation()

  if (loading) return <Splash />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!user.onboarded && !allowOnboarding) return <Navigate to="/onboarding" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Suspense fallback={<Splash />}>
            <Landing />
          </Suspense>
        }
      />
      <Route path="/login" element={<Login />} />
      <Route
        path="/onboarding"
        element={
          <Protected allowOnboarding>
            <Onboarding />
          </Protected>
        }
      />
      <Route
        path="/dashboard"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />
      <Route
        path="/profile"
        element={
          <Protected>
            <Profile />
          </Protected>
        }
      />
      <Route
        path="/settings"
        element={
          <Protected>
            <Settings />
          </Protected>
        }
      />
      <Route
        path="/practice"
        element={
          <Protected>
            <Practice />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
