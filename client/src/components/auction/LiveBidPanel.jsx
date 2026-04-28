import { useMemo, useState } from 'react'

function LiveBidPanel({
  state,
  currentTeam,
  isManager,
  onPlaceBid,
  highlightBid,
}) {
  const [bidAmount, setBidAmount] = useState('')

  const nextBid = useMemo(() => {
    if (!state?.currentPlayer) {
      return 0
    }

    return state.highestBid > 0 ? state.highestBid + 10 : state.currentPlayer.basePrice
  }, [state])

  const remainingBudget = currentTeam?.remainingBudget ?? 0
  const isDisabled = !isManager || !state?.currentPlayer || nextBid > remainingBudget

  const submitBid = (event) => {
    event.preventDefault()
    const amount = Number(bidAmount || nextBid)
    onPlaceBid(amount)
    setBidAmount('')
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="text-xs uppercase tracking-[0.35em] text-slate-400">Live Bid Panel</div>
      <div className="mt-2 text-sm text-slate-300">
        Auctioning: <span className="font-semibold text-white">{state?.currentPlayer?.name || 'No active player'}</span>
      </div>

      <div className={`mt-4 rounded-3xl border p-5 ${highlightBid ? 'bid-pulse border-amber-300 bg-amber-300/10' : 'border-white/10 bg-slate-900/60'}`}>
        <div className="text-sm text-slate-400">Current Highest Bid</div>
        <div className="mt-2 text-5xl font-black text-white">{state?.highestBid || state?.currentPlayer?.basePrice || 0}</div>
        <div className="mt-2 text-sm text-slate-300">
          {state?.highestBidderTeam?.name
            ? `Leading team: ${state.highestBidderTeam.name}`
            : 'No bids yet. Opening at base price.'}
        </div>
      </div>

      <form onSubmit={submitBid} className="mt-5 space-y-4">
        <div>
          <label className="mb-2 block text-sm text-slate-300">Bid Amount</label>
          <input
            type="number"
            min={nextBid || 0}
            step="10"
            value={bidAmount}
            onChange={(event) => setBidAmount(event.target.value)}
            placeholder={String(nextBid || 0)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center justify-between text-sm text-slate-400">
          <span>Minimum valid bid: {nextBid || 0}</span>
          <span>Your budget left: {remainingBudget}</span>
        </div>

        <button
          type="submit"
          disabled={isDisabled}
          className="w-full rounded-2xl bg-emerald-400 px-4 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {nextBid > remainingBudget ? 'Insufficient Budget' : 'Place Bid'}
        </button>
      </form>
    </div>
  )
}

export default LiveBidPanel
