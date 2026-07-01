import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, Settings } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const DEFAULT_MINUTES = 25

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export default function FocusTimer() {
  const { user } = useAuth()
  const [duration, setDuration] = useState(DEFAULT_MINUTES * 60)
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MINUTES * 60)
  const [running, setRunning] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [customMinutes, setCustomMinutes] = useState(DEFAULT_MINUTES)
  const [todaySessions, setTodaySessions] = useState([])
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!user) return
    loadSessions()
  }, [user])

  async function loadSessions() {
    const { data } = await supabase
      .from('focus_sessions')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', todayISO())
      .order('created_at', { ascending: false })
    setTodaySessions(data || [])
  }

  useEffect(() => {
    if (running && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => s - 1)
      }, 1000)
    } else if (secondsLeft === 0 && running) {
      handleComplete()
    }
    return () => clearInterval(intervalRef.current)
  }, [running, secondsLeft])

  async function handleComplete() {
    setRunning(false)
    clearInterval(intervalRef.current)
    await supabase.from('focus_sessions').insert({
      user_id: user.id,
      date: todayISO(),
      duration_minutes: Math.round(duration / 60),
    })
    loadSessions()
    setSecondsLeft(duration)
  }

  function toggle() {
    setRunning((r) => !r)
  }

  function reset() {
    setRunning(false)
    setSecondsLeft(duration)
  }

  function applyCustomDuration() {
    const newDuration = customMinutes * 60
    setDuration(newDuration)
    setSecondsLeft(newDuration)
    setRunning(false)
    setShowSettings(false)
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  const progress = 1 - secondsLeft / duration
  const circumference = 2 * Math.PI * 90
  const dashoffset = circumference * (1 - progress)

  const totalMinutesToday = todaySessions.reduce((s, f) => s + f.duration_minutes, 0)

  return (
    <PageLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-lg font-semibold">Fokus</h1>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-card border border-border"
        >
          <Settings size={16} />
        </button>
      </div>

      {showSettings && (
        <div className="bg-card rounded-xl border border-border p-4 mb-6">
          <label className="text-xs text-muted block mb-2">Dauer (Minuten)</label>
          <input
            type="number"
            value={customMinutes}
            onChange={(e) => setCustomMinutes(Number(e.target.value))}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm mb-3"
          />
          <button
            onClick={applyCustomDuration}
            className="w-full bg-violet text-white rounded-lg py-2 text-sm font-medium"
          >
            Übernehmen
          </button>
        </div>
      )}

      <div className="flex flex-col items-center justify-center my-10">
        <div className="relative w-56 h-56">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#1f1f23" strokeWidth="6" />
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="#22C55E"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-green text-xs font-semibold tracking-widest mb-1">FLOW</p>
            <p className="text-4xl font-bold tabular-nums">{mm}:{ss}</p>
          </div>
        </div>

        <div className="flex items-center gap-5 mt-8">
          <button
            onClick={reset}
            className="w-11 h-11 flex items-center justify-center rounded-full bg-card border border-border"
          >
            <RotateCcw size={16} />
          </button>
          <button
            onClick={toggle}
            className="w-16 h-16 flex items-center justify-center rounded-full bg-green text-black"
          >
            {running ? <Pause size={24} fill="black" /> : <Play size={24} fill="black" className="ml-0.5" />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3 text-sm">
        <span className="text-blue">Heute</span>
        <span className="text-green font-semibold">{totalMinutesToday} Min</span>
      </div>

      {todaySessions.length === 0 ? (
        <p className="text-xs text-green/60 text-center py-4">Noch keine Sessions heute</p>
      ) : (
        <div className="space-y-1.5">
          {todaySessions.map((s) => (
            <div key={s.id} className="bg-card rounded-lg border border-border px-3 py-2 flex justify-between text-xs">
              <span className="text-muted">
                {new Date(s.created_at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span>{s.duration_minutes} Min</span>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  )
}
