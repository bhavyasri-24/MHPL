import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import AuctionRoomPage from './pages/AuctionRoomPage'
import TeamDashboardPage from './pages/TeamDashboardPage'
import { useAuthStore } from './store/authStore'

function App() {
  const restoreSession = useAuthStore((state) => state.restoreSession)
  const token = useAuthStore((state) => state.token)
  const [checkingSession, setCheckingSession] = useState(Boolean(token))

  useEffect(() => {
    let mounted = true

    restoreSession().finally(() => {
      if (mounted) {
        setCheckingSession(false)
      }
    })

    return () => {
      mounted = false
    }
  }, [restoreSession])

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading auction room...
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<AuctionRoomPage />} />
            <Route path="/dashboard" element={<TeamDashboardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
