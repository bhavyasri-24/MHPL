import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import Timer from '../components/auction/Timer'
import PlayerCard from '../components/auction/PlayerCard'
import LiveBidPanel from '../components/auction/LiveBidPanel'
import AuctionControls from '../components/auction/AuctionControls'
import TeamBudgetPanel from '../components/team/TeamBudgetPanel'
import { useAuctionStore } from '../store/auctionStore'
import { useAuthStore } from '../store/authStore'

function AuctionRoomPage() {
  const user = useAuthStore((state) => state.user)
  const {
    players,
    teams,
    state,
    error,
    highlightBid,
    recentSale,
    hydrate,
    connectListeners,
    startAuction,
    placeBid,
    acceptBid,
    rejectBid,
  } = useAuctionStore()
  const isAuctioneer = user?.role === 'AUCTIONEER'
  const currentTeamId = user?.team?._id || user?.team?.id
  const currentTeam = teams.find((team) => String(team.id) === String(currentTeamId))
  const currentPlayerId = state?.currentPlayer?._id
  const isWinningTeam =
    Boolean(currentTeamId) &&
    String(recentSale?.soldTeam?._id || '') === String(currentTeamId)
  const availablePlayers = players.filter((player) => !player.isSold)
  const soldPlayers = players.filter((player) => player.isSold)

  useEffect(() => {
    hydrate()
    connectListeners()
  }, [hydrate, connectListeners])

  useEffect(() => {
    if (!recentSale || !currentTeamId) {
      return
    }

    const isBuyer = String(recentSale.soldTeam?._id || '') === String(currentTeamId)
    if (!isBuyer) {
      return
    }

    const seenKey = `sale-seen:${user?.id || user?._id || 'user'}:${recentSale.eventKey}`
    if (sessionStorage.getItem(seenKey)) {
      return
    }

    sessionStorage.setItem(seenKey, '1')
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.35 },
    })
  }, [recentSale, currentTeamId, user])

  return (
    <div className="space-y-6">
      {recentSale ? (
        <div className="winner-glow rounded-[2rem] border border-emerald-400/40 bg-emerald-400/15 p-6">
          <div className="text-sm uppercase tracking-[0.35em] text-emerald-200">Recent Players Bid</div>
          <div className="mt-2 text-3xl font-black text-white">
            {recentSale.soldTeam?.name || 'Winning team'} won {recentSale.soldPlayer?.name || 'the latest player'}
          </div>
          <div className="mt-2 text-slate-100">
            Base Price: {recentSale.soldPlayer?.basePrice || 0} · Winning Bid: {recentSale.winningBid}
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1.4fr] xl:items-start">
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6">
            <div className="text-sm uppercase tracking-[0.35em] text-slate-400">Current Player Panel</div>
            <h2 className="mt-2 text-3xl font-black text-white">
              {state?.currentPlayer?.name || 'Waiting for auctioneer'}
            </h2>
            <p className="mt-2 text-slate-300">
              {state?.currentPlayer
                ? `Base Price ${state.currentPlayer.basePrice} · ${state.currentPlayer.skill}`
                : 'Select an available player to start the next auction round.'}
            </p>
            <p className="mt-2 text-sm text-amber-300">
              Player being auctioned: {state?.currentPlayer?.name || 'No active auction'}
            </p>
          </div>
          <Timer endsAt={state?.endsAt} className="xl:min-h-[215px] xl:flex xl:flex-col xl:items-center xl:justify-center" />
        </div>
        <LiveBidPanel
          state={state}
          currentTeam={currentTeam}
          isManager={user?.role === 'MANAGER'}
          onPlaceBid={placeBid}
          highlightBid={highlightBid}
        />
      </div>

      <TeamBudgetPanel teams={teams} currentTeamId={currentTeamId} />

      <div className="space-y-6">
        {isAuctioneer ? (
          <AuctionControls
            canControl={state?.status === 'ACTIVE'}
            hasBid={Boolean(state?.highestBid)}
            onAccept={acceptBid}
            onReject={rejectBid}
          />
        ) : null}

        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-white">Available Players</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {availablePlayers.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                isActive={String(player._id) === String(currentPlayerId)}
                isAuctioneer={isAuctioneer}
                disabled={Boolean(currentPlayerId)}
                onStart={startAuction}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-white">Sold Players</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {soldPlayers.map((player) => (
              <PlayerCard
                key={player._id}
                player={player}
                isActive={false}
                isAuctioneer={false}
                disabled
                onStart={startAuction}
              />
            ))}
            {soldPlayers.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-6 text-sm text-slate-400">
                No sold players yet.
              </div>
            ) : null}
          </div>
        </div>

      </div>
    </div>
  )
}

export default AuctionRoomPage
