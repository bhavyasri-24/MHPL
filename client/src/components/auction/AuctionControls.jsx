function AuctionControls({ canControl, hasBid, onAccept, onReject }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="text-xs uppercase tracking-[0.35em] text-slate-400">Auction Controls</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={!canControl || !hasBid}
          onClick={onAccept}
          className="rounded-2xl bg-emerald-400 px-4 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Accept Bid
        </button>
        <button
          type="button"
          disabled={!canControl}
          onClick={onReject}
          className="rounded-2xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 font-semibold text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reject Auction
        </button>
      </div>
      <div className="mt-3 text-sm text-slate-400">
        Only the auctioneer can finalize or cancel the current auction.
      </div>
    </div>
  )
}

export default AuctionControls
