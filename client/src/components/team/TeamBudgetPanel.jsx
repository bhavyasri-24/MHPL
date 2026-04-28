function TeamBudgetPanel({ teams, currentTeamId }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {teams.map((team) => {
        const isCurrent = currentTeamId && String(currentTeamId) === String(team.id)

        return (
          <div
            key={team.id}
            className={`rounded-3xl border p-5 ${
              isCurrent ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-white/10 bg-white/5'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-lg font-semibold text-white">{team.name}</div>
              {isCurrent ? (
                <span className="rounded-full bg-emerald-400 px-2 py-1 text-xs font-semibold text-slate-950">
                  Your Team
                </span>
              ) : null}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div>
                <div className="text-slate-400">Budget</div>
                <div className="mt-1 text-white">{team.budget}</div>
              </div>
              <div>
                <div className="text-slate-400">Spent</div>
                <div className="mt-1 text-white">{team.spent}</div>
              </div>
              <div>
                <div className="text-slate-400">Left</div>
                <div className="mt-1 text-amber-300">{team.remainingBudget}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default TeamBudgetPanel
