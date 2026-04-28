function PlayerCard({ player, isActive, onStart, isAuctioneer, disabled }) {
  return (
    <div
      className={`rounded-3xl border p-5 transition ${
        isActive
          ? 'border-amber-400 bg-amber-400/10 shadow-[0_0_30px_rgba(251,191,36,0.18)]'
          : 'border-white/10 bg-white/5'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-lg font-semibold text-white">{player.name}</div>
          <div className="mt-1 text-sm capitalize text-slate-300">{player.skill}</div>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
          Base Price {player.basePrice}
        </span>
      </div>

      {player.isSold ? (
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-emerald-200">
          <span className="text-base font-semibold">{player.soldTo?.name || 'Team Name'}</span>
          <span className="text-2xl font-extrabold text-emerald-100">{player.finalPrice}</span>
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-sm text-slate-400">{isActive ? 'Live now' : 'Available for auction'}</span>
          {isAuctioneer && !player.isSold && !isActive ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onStart(player._id)}
              className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start Auction
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}

export default PlayerCard
