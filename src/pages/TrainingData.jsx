import { useEffect, useState } from 'react'
import { Activity, BarChart3, ListChecks } from 'lucide-react'
import { BarChart, Bar, XAxis, ResponsiveContainer, Legend } from 'recharts'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function startOfWeek(d) {
  const date = new Date(d)
  const day = (date.getDay() + 6) % 7 // Monday = 0
  date.setDate(date.getDate() - day)
  date.setHours(0, 0, 0, 0)
  return date
}

const DISCIPLINES = [
  { key: 'schwimmen', label: 'Schwimmen', color: '#60A5FA', unit: 'm' },
  { key: 'laufen', label: 'Laufen', color: '#FBBF24', unit: 'km' },
  { key: 'rad', label: 'Rad', color: '#34D399', unit: 'km' },
]

export default function TrainingData() {
  const { user } = useAuth()
  const [dailyMetrics, setDailyMetrics] = useState([])
  const [sessions, setSessions] = useState([])
  const [allSessions, setAllSessions] = useState([])
  const [showDailyForm, setShowDailyForm] = useState(false)
  const [showSessionForm, setShowSessionForm] = useState(false)

  const [dailyForm, setDailyForm] = useState({
    date: todayISO(),
    resting_hr: '',
    sleep_hours: '',
    sleep_quality: 3,
    weight_kg: '',
  })

  const [sessionForm, setSessionForm] = useState({
    date: todayISO(),
    discipline: 'schwimmen',
    duration_minutes: '',
    distance: '',
    rpe: 5,
    notes: '',
  })

  useEffect(() => {
    if (!user) return
    loadAll()
  }, [user])

  async function loadAll() {
    const weekStart = startOfWeek(new Date()).toISOString().slice(0, 10)

    const { data: dm } = await supabase
      .from('daily_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(14)
    setDailyMetrics(dm || [])

    const { data: ts } = await supabase
      .from('training_sessions')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', weekStart)
      .order('date', { ascending: false })
    setSessions(ts || [])

    // last 6 weeks for chart
    const sixWeeksAgo = new Date()
    sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42)
    const { data: allTs } = await supabase
      .from('training_sessions')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', sixWeeksAgo.toISOString().slice(0, 10))
    setAllSessions(allTs || [])
  }

  async function saveDailyEntry() {
    await supabase.from('daily_metrics').upsert(
      {
        user_id: user.id,
        date: dailyForm.date,
        resting_hr: dailyForm.resting_hr ? Number(dailyForm.resting_hr) : null,
        sleep_hours: dailyForm.sleep_hours ? Number(dailyForm.sleep_hours) : null,
        sleep_quality: Number(dailyForm.sleep_quality),
        weight_kg: dailyForm.weight_kg ? Number(dailyForm.weight_kg) : null,
      },
      { onConflict: 'user_id,date' }
    )
    setShowDailyForm(false)
    setDailyForm({ date: todayISO(), resting_hr: '', sleep_hours: '', sleep_quality: 3, weight_kg: '' })
    loadAll()
  }

  async function saveSession() {
    const disc = DISCIPLINES.find((d) => d.key === sessionForm.discipline)
    await supabase.from('training_sessions').insert({
      user_id: user.id,
      date: sessionForm.date,
      discipline: sessionForm.discipline,
      duration_minutes: Number(sessionForm.duration_minutes),
      distance: sessionForm.distance ? Number(sessionForm.distance) : null,
      distance_unit: disc.unit,
      rpe: Number(sessionForm.rpe),
      notes: sessionForm.notes,
    })
    setShowSessionForm(false)
    setSessionForm({ date: todayISO(), discipline: 'schwimmen', duration_minutes: '', distance: '', rpe: 5, notes: '' })
    loadAll()
  }

  // ── Wöchentliche Berechnungen ──────────────────────────────
  const hoursByDiscipline = (list) => {
    const map = { schwimmen: 0, laufen: 0, rad: 0 }
    list.forEach((s) => {
      map[s.discipline] += s.duration_minutes / 60
    })
    return map
  }

  const thisWeekHours = hoursByDiscipline(sessions)
  const totalThisWeek = thisWeekHours.schwimmen + thisWeekHours.laufen + thisWeekHours.rad

  const longestSwim = sessions
    .filter((s) => s.discipline === 'schwimmen' && s.distance)
    .reduce((max, s) => Math.max(max, s.distance), 0)

  // last week comparison
  const lastWeekStart = new Date(startOfWeek(new Date()))
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = new Date(startOfWeek(new Date()))
  lastWeekEnd.setDate(lastWeekEnd.getDate() - 1)

  const lastWeekSessions = allSessions.filter((s) => {
    const d = new Date(s.date)
    return d >= lastWeekStart && d <= lastWeekEnd
  })
  const lastWeekHours = hoursByDiscipline(lastWeekSessions)
  const lastWeekTotal = lastWeekHours.schwimmen + lastWeekHours.laufen + lastWeekHours.rad

  const diffTotal = totalThisWeek - lastWeekTotal
  const diffSwim = thisWeekHours.schwimmen - lastWeekHours.schwimmen

  // 6-week chart data
  const weekBuckets = []
  for (let i = 5; i >= 0; i--) {
    const ws = new Date(startOfWeek(new Date()))
    ws.setDate(ws.getDate() - i * 7)
    const we = new Date(ws)
    we.setDate(we.getDate() + 6)
    const weekSessions = allSessions.filter((s) => {
      const d = new Date(s.date)
      return d >= ws && d <= we
    })
    const h = hoursByDiscipline(weekSessions)
    weekBuckets.push({
      label: i === 0 ? 'Diese Wo' : `Wo ${6 - i}`,
      Schwimmen: Number(h.schwimmen.toFixed(1)),
      Laufen: Number(h.laufen.toFixed(1)),
      Rad: Number(h.rad.toFixed(1)),
    })
  }

  const avgRestingHr =
    dailyMetrics.filter((d) => d.resting_hr).length > 0
      ? Math.round(
          dailyMetrics.filter((d) => d.resting_hr).reduce((s, d) => s + d.resting_hr, 0) /
            dailyMetrics.filter((d) => d.resting_hr).length
        )
      : null

  return (
    <PageLayout title="Trainingsdaten">
      {/* ── Tägliches Tracking ── */}
      <div className="flex items-center gap-2 mb-3">
        <Activity size={16} className="text-violetLight" />
        <p className="text-sm font-semibold">Tägliches Tracking</p>
      </div>
      <button
        onClick={() => setShowDailyForm(!showDailyForm)}
        className="w-full bg-card2 border border-border rounded-xl py-2.5 text-sm font-medium mb-3"
      >
        + Neuer Tageseintrag
      </button>

      {showDailyForm && (
        <div className="bg-card rounded-xl border border-border p-3 mb-3 space-y-2">
          <input
            type="date"
            value={dailyForm.date}
            onChange={(e) => setDailyForm({ ...dailyForm, date: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-muted">Ruhepuls (bpm)</label>
              <input
                type="number"
                value={dailyForm.resting_hr}
                onChange={(e) => setDailyForm({ ...dailyForm, resting_hr: e.target.value })}
                placeholder="z.B. 58"
                className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm mt-0.5"
              />
            </div>
            <div>
              <label className="text-[10px] text-muted">Gewicht (kg)</label>
              <input
                type="number"
                step="0.1"
                value={dailyForm.weight_kg}
                onChange={(e) => setDailyForm({ ...dailyForm, weight_kg: e.target.value })}
                placeholder="z.B. 70.5"
                className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm mt-0.5"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-muted">Schlafdauer (Std.)</label>
            <input
              type="number"
              step="0.5"
              value={dailyForm.sleep_hours}
              onChange={(e) => setDailyForm({ ...dailyForm, sleep_hours: e.target.value })}
              placeholder="z.B. 7.5"
              className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm mt-0.5"
            />
          </div>
          <div>
            <label className="text-[10px] text-muted">Schlafqualität (1-5)</label>
            <input
              type="range"
              min="1"
              max="5"
              value={dailyForm.sleep_quality}
              onChange={(e) => setDailyForm({ ...dailyForm, sleep_quality: e.target.value })}
              className="w-full mt-1"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>Schlecht</span>
              <span className="text-violetLight font-semibold">{dailyForm.sleep_quality}</span>
              <span>Top</span>
            </div>
          </div>
          <button onClick={saveDailyEntry} className="w-full bg-violet text-white rounded-lg py-2 text-sm font-medium">
            Speichern
          </button>
        </div>
      )}

      {dailyMetrics.length === 0 ? (
        <p className="text-xs text-muted text-center py-4">Noch keine Tagesdaten</p>
      ) : (
        <div className="space-y-1.5 mb-6">
          {dailyMetrics.slice(0, 5).map((d) => {
            const warn = avgRestingHr && d.resting_hr && d.resting_hr > avgRestingHr + 5
            return (
              <div
                key={d.id}
                className="bg-card rounded-lg border border-border px-3 py-2 flex items-center justify-between text-xs"
              >
                <span className="text-muted">
                  {new Date(d.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}
                </span>
                <span className={warn ? 'text-red-400 font-semibold' : ''}>
                  {d.resting_hr ? `${d.resting_hr} bpm` : '–'}
                </span>
                <span>{d.sleep_hours ? `${d.sleep_hours}h Schlaf` : '–'}</span>
                <span>{d.weight_kg ? `${d.weight_kg}kg` : '–'}</span>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Trainingseinheiten ── */}
      <div className="flex items-center gap-2 mb-3">
        <ListChecks size={16} className="text-violetLight" />
        <p className="text-sm font-semibold">Trainingseinheiten</p>
      </div>
      <button
        onClick={() => setShowSessionForm(!showSessionForm)}
        className="w-full bg-card2 border border-border rounded-xl py-2.5 text-sm font-medium mb-3"
      >
        + Neue Einheit
      </button>

      {showSessionForm && (
        <div className="bg-card rounded-xl border border-border p-3 mb-3 space-y-2">
          <input
            type="date"
            value={sessionForm.date}
            onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={sessionForm.discipline}
            onChange={(e) => setSessionForm({ ...sessionForm, discipline: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
          >
            {DISCIPLINES.map((d) => (
              <option key={d.key} value={d.key}>{d.label}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-muted">Dauer (Min)</label>
              <input
                type="number"
                value={sessionForm.duration_minutes}
                onChange={(e) => setSessionForm({ ...sessionForm, duration_minutes: e.target.value })}
                placeholder="z.B. 45"
                className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm mt-0.5"
              />
            </div>
            <div>
              <label className="text-[10px] text-muted">
                Distanz ({DISCIPLINES.find((d) => d.key === sessionForm.discipline)?.unit})
              </label>
              <input
                type="number"
                value={sessionForm.distance}
                onChange={(e) => setSessionForm({ ...sessionForm, distance: e.target.value })}
                placeholder="optional"
                className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm mt-0.5"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-muted">RPE - Anstrengung (1-10)</label>
            <input
              type="range"
              min="1"
              max="10"
              value={sessionForm.rpe}
              onChange={(e) => setSessionForm({ ...sessionForm, rpe: e.target.value })}
              className="w-full mt-1"
            />
            <div className="flex justify-between text-[10px] text-muted">
              <span>Locker</span>
              <span className="text-violetLight font-semibold">{sessionForm.rpe}</span>
              <span>Maximal</span>
            </div>
          </div>
          <input
            placeholder="Notizen (optional)"
            value={sessionForm.notes}
            onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
          />
          <button onClick={saveSession} className="w-full bg-violet text-white rounded-lg py-2 text-sm font-medium">
            Speichern
          </button>
        </div>
      )}

      {sessions.length === 0 ? (
        <p className="text-xs text-muted text-center py-4">Keine Einheiten diese Woche</p>
      ) : (
        <div className="space-y-1.5 mb-6">
          {sessions.map((s) => {
            const disc = DISCIPLINES.find((d) => d.key === s.discipline)
            return (
              <div
                key={s.id}
                className="bg-card rounded-lg border border-border px-3 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: disc.color }} />
                  {disc.label}
                </span>
                <span className="text-muted">{s.duration_minutes} Min</span>
                {s.distance && <span className="text-muted">{s.distance}{disc.unit}</span>}
                <span className="text-violetLight font-semibold">RPE {s.rpe}</span>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Wöchentliche Übersicht ── */}
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 size={16} className="text-violetLight" />
        <p className="text-sm font-semibold">Wöchentliche Übersicht</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] text-muted tracking-wide">GESAMT DIESE WOCHE</p>
          <p className="text-xl font-bold mt-1">{totalThisWeek.toFixed(1)}h</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] text-muted tracking-wide">LÄNGSTER SWIM</p>
          <p className="text-xl font-bold text-blue mt-1">{longestSwim}m</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        {DISCIPLINES.map((d) => (
          <div key={d.key} className="bg-card rounded-xl border border-border p-3 text-center">
            <p className="font-bold" style={{ color: d.color }}>
              {thisWeekHours[d.key].toFixed(1)}h
            </p>
            <p className="text-[10px] text-muted tracking-wide mt-1">{d.label.toUpperCase()}</p>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-xl border border-border p-3 mb-5">
        <p className="text-[10px] text-muted tracking-wide mb-2">VERGLEICH ZUR VORWOCHE</p>
        <div className="flex justify-between text-sm py-1">
          <span>Gesamtumfang</span>
          <span className={diffTotal >= 0 ? 'text-green' : 'text-red-400'}>
            {diffTotal >= 0 ? '+' : ''}{diffTotal.toFixed(1)}h
          </span>
        </div>
        <div className="flex justify-between text-sm py-1">
          <span>Schwimmen</span>
          <span className={diffSwim >= 0 ? 'text-green' : 'text-red-400'}>
            {diffSwim >= 0 ? '+' : ''}{diffSwim.toFixed(1)}h
          </span>
        </div>
      </div>

      <p className="text-sm font-medium mb-2">Stunden pro Woche (6 Wochen)</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={weekBuckets}>
          <XAxis dataKey="label" stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
          <Legend wrapperStyle={{ fontSize: 10 }} />
          <Bar dataKey="Schwimmen" fill="#60A5FA" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Laufen" fill="#FBBF24" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Rad" fill="#34D399" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </PageLayout>
  )
}
