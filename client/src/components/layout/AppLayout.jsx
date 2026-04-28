import { Link, NavLink, Outlet } from 'react-router-dom'
import { Shield, Gavel, Users } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

function AppLayout() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const handleLogout = () => {
    const shouldLogout = window.confirm('Are you sure you want to logout?')
    if (shouldLogout) {
      logout()
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-3 font-semibold tracking-wide text-amber-300">
            <Gavel className="h-5 w-5" />
            Cricket Player Auction System
          </Link>

          <nav className="flex items-center gap-2 text-sm text-slate-300">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 ${isActive ? 'bg-amber-400 text-slate-950' : 'hover:bg-white/10'}`
              }
            >
              Auction Room
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 ${isActive ? 'bg-amber-400 text-slate-950' : 'hover:bg-white/10'}`
              }
            >
              Team Dashboard
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm md:block">
              <div className="flex items-center gap-2 text-emerald-200">
                <Shield className="h-4 w-4" />
                {user?.username}
              </div>
              <div className="text-xs text-slate-300">
                {user?.role}
                {user?.team?.name ? ` · ${user.team.name}` : ''}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 px-4 py-4 text-center text-sm text-slate-400">
        <div className="flex items-center justify-center gap-2">
          <Users className="h-4 w-4" />
          Live auction room for one auctioneer and four team managers
        </div>
      </footer>
    </div>
  )
}

export default AppLayout
