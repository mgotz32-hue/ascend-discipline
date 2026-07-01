import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const CATS = [
  { key: 'gym', label: 'Gym', color: '#34D399' },
  { key: 'kampfsport', label: 'Kampfsport', color: '#F87171' },
  { key: 'ausdauer', label: 'Ausdauer', color: '#60A5FA' },
  { key: 'sprint', label: 'Sprint', color: '#FBBF24' },
  { key: 'active_recovery', label: 'Active Recovery', color: '#34D9C7' },
  { key: 'sonstiges', label: 'Sonstiges', color: '#9CA3AF' },
]

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const MONTHS = [
  'Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'
]

function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1)
  const startDay = (first.getDay() + 6) % 7 // Monday=0
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < startDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  return cells
}

export default function TrainingCalendar() {
  const { user } = useAuth()
  const today = new Date()
  const [view, setView] = useState('month')
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [events, setEvents] = useState([])
  const [selectedDate, setSelectedDate] = useState(today)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ category: 'gym', title: '', notes: '' })

  const year = cursor.getFullYear()
  const month = cursor.getMonth()

  useEffect(() => {
    if (!user) return
    loadEvents()
  }, [user, year, month])

  async function loadEvents() {
    const start = new Date(year, month, 1).toISOString().slice(0, 10)
    const end = new Date(year, month + 1, 0).toISOString().slice(0, 10)
    const { data } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', start)
      .lte('date', end)
    setEvents(data || [])
  }

  async function addEvent() {
    const iso = selectedDate.toISOString().slice(0, 10)
    await supabase.from('calendar_events').insert({
      user_id: user.id,
      date: iso,
      category: form.category,
      title: form.title || CATS.find((c) => c.key === form.category)?.label,
      notes: form.notes,
    })
    setShowForm(false)
    setForm({ category: 'gym', title: '', notes: '' })
    loadEvents()
  }

  const cells = buildMonthGrid(year, month)
  const isToday = (d) =>
    d &&
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === d
  const isSelected = (d) =>
    d &&
    selectedDate.getFullYear() === year &&
    selectedDate.getMonth() === month &&
    selectedDate.getDate() === d

  const eventsForDay = (d) => {
    if (!d) return []
    const iso = new Date(year, month, d).toISOString().slice(0, 10)
    return events.filter((e) => e.date === iso)
  }

  const selectedEvents = events.filter(
    (e) => e.date === selectedDate.toISOString().slice(0, 10)
  )

  return (
    <PageLayout title="TrainingCalendar">
      <div className="flex bg-card rounded-lg p-1 mb-4 text-xs border border-border">
        {['Monat', 'Woche', 'Tag'].map((v) => (
          <button
            key={v}
            onClick={() => setView(v.toLowerCase())}
            className={`flex-1 py-1.5 rounded-md ${
              view === v.toLowerCase() ? 'bg-violet text-white' : 'text-muted'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-card border border-border"
        >
          <ChevronLeft size={14} />
        </button>
        <p className="font-semibold text-sm">{MONTHS[month]} {year}</p>
        <button
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-card border border-border"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <button
        onClick={() => {
          setCursor(new Date(today.getFullYear(), today.getMonth(), 1))
          setSelectedDate(today)
        }}
        className="text-xs bg-card border border-border rounded-md px-2.5 py-1 mb-3"
      >
        Heute
      </button>

      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3">
        {CATS.map((c) => (
          <div key={c.key} className="flex items-center gap-1 text-[10px] text-muted">
            <span className="w-2 h-2 rounded-full" style={{ background: c.color }} />
            {c.label}
          </div>
        ))}
      </div>

      <div className="bg-card rounded-xl border border-border p-3 mb-5">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted mb-2">
          {WEEKDAYS.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, idx) => {
            const dayEvents = eventsForDay(d)
            return (
              <button
                key={idx}
                disabled={!d}
                onClick={() => setSelectedDate(new Date(year, month, d))}
                className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs relative ${
                  !d
                    ? ''
                    : isSelected(d)
                    ? 'bg-violet text-white font-semibold'
                    : isToday(d)
                    ? 'border border-violet text-violetLight'
                    : 'text-gray-300 hover:bg-card2'
                }`}
              >
                {d}
                {dayEvents.length > 0 && (
                  <span className="flex gap-0.5 mt-0.5">
                    {dayEvents.slice(0, 3).map((e, i) => (
                      <span
                        key={i}
                        className="w-1 h-1 rounded-full"
                        style={{ background: CATS.find((c) => c.key === e.category)?.color }}
                      />
                    ))}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium">
          {selectedDate.toLocaleDateString('de-DE', { day: '2-digit', month: 'long' })}
        </p>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs bg-violet text-white rounded-lg px-3 py-1.5 font-medium"
        >
          + Eintrag
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-3 mb-3 space-y-2">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
          >
            {CATS.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
          <input
            placeholder="Titel (optional)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Notizen (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full bg-card2 border border-border rounded-lg px-3 py-2 text-sm"
            rows={2}
          />
          <button onClick={addEvent} className="w-full bg-violet text-white rounded-lg py-2 text-sm font-medium">
            Speichern
          </button>
        </div>
      )}

      <div className="space-y-2">
        {selectedEvents.length === 0 && (
          <p className="text-xs text-muted text-center py-4">Keine Einträge an diesem Tag</p>
        )}
        {selectedEvents.map((e) => (
          <div key={e.id} className="bg-card rounded-xl border border-border p-3 flex items-center gap-3">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: CATS.find((c) => c.key === e.category)?.color }}
            />
            <div>
              <p className="text-sm font-medium">{e.title}</p>
              {e.notes && <p className="text-xs text-muted">{e.notes}</p>}
            </div>
          </div>
        ))}
      </div>
    </PageLayout>
  )
}
