import { useEffect, useMemo, useState } from 'react'

function Timer({ endsAt, className = '' }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [])

  const secondsLeft = useMemo(() => {
    if (!endsAt) {
      return 0
    }

    const diff = Math.max(new Date(endsAt).getTime() - now, 0)
    return Math.ceil(diff / 1000)
  }, [endsAt, now])

  return (
    <div className={`rounded-3xl border border-amber-400/30 bg-amber-400/10 p-6 text-center ${className}`}>
      <div className="text-xs uppercase tracking-[0.35em] text-amber-200">Bid Timer</div>
      <div className={`mt-3 text-5xl font-bold ${secondsLeft <= 3 ? 'text-rose-300' : 'text-white'}`}>
        {secondsLeft}s
      </div>
      <div className="mt-3 text-sm text-slate-300">Every valid bid resets the countdown.</div>
    </div>
  )
}

export default Timer
