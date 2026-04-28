import { useEffect } from 'react'
import { useAuctionStore } from '../store/auctionStore'
import { useAuthStore } from '../store/authStore'

function TeamDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { teams, hydrate, connectListeners } = useAuctionStore()

  useEffect(() => {
    hydrate()
    connectListeners()
  }, [hydrate, connectListeners])

  const currentTeamId = user?.team?._id || user?.team?.id
  const currentTeam = teams.find((team) => String(team.id) === String(currentTeamId))

  if (!currentTeam) {
    return (
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 text-slate-300">
        No team is linked to this account.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
        <div className="text-sm uppercase tracking-[0.35em] text-slate-400">Team Dashboard</div>
        <h1 className="mt-3 text-4xl font-black text-white">{currentTeam.name}</h1>
        <p className="mt-2 text-slate-300">Track your remaining purse and the evolving squad in real time.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-400">Total Budget</div>
          <div className="mt-2 text-3xl font-black text-white">{currentTeam.budget}</div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm text-slate-400">Total Spent</div>
          <div className="mt-2 text-3xl font-black text-white">{currentTeam.spent}</div>
        </div>
        <div className="rounded-3xl border border-amber-400/30 bg-amber-400/10 p-5">
          <div className="text-sm text-amber-100">Remaining Budget</div>
          <div className="mt-2 text-3xl font-black text-white">{currentTeam.remainingBudget}</div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xl font-semibold text-white">Squad Summary</div>
          <div className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-300">
            Players bought: {currentTeam.squadCount}
          </div>
        </div>

        <div className="mt-6">
          {currentTeam.players?.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {currentTeam.players.map((player) => (
                <div key={player._id || player.id} className="rounded-3xl border border-white/10 bg-slate-950/70 p-4">
                  <div className="text-lg font-semibold text-white">{player.name || 'Player'}</div>
                  <div className="mt-1 text-sm capitalize text-slate-400">{player.skill}</div>
                  <div className="mt-4 text-sm text-amber-300">Winning price: {player.finalPrice}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-slate-400">
              No players purchased yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TeamDashboardPage
