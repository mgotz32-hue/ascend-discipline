import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, ResponsiveContainer } from 'recharts'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const DAY_LABELS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function lastNDays(n) {
  const days = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

export default function Dashboard() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [entries, setEntries] = useState({})
  const [focusMinutesToday, setFocusMinutesToday] = useState(0)
  const [streak, setStreak] = useState(0)
  const [weekData, setWeekData] = useState([])
  const [range, setRange] = useState(7)

  useEffect(() => {
    if (!user) return
    load()
  }, [user, range])

  async function load() {
    const { data: itemsData } = await supabase
      .from('checklist_items')
      .select('*')
      .eq('user_id', user.id)
      .order('sort_order')
    setItems(itemsData || [])

    const today = todayISO()
    const { data: todayEntries } = await supabase
      .from('checklist_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)

    const entryMap = {}
    ;(todayEntries || []).forEach((e) => (entryMap[e.item_id] = e.completed))
    setEntries(entryMap)

    const { data: focusToday } = await supabase
      .from('focus_sessions')
      .select('duration_minutes')
      .eq('user_id', user.id)
      .eq('date', today)
    setFocusMinutesToday((focusToday || []).reduce((s, f) => s + f.duration_minutes, 0))

    // build week chart: % completed per day
    const days = lastNDays(range)
    const { data: rangeEntries } = await supabase
      .from('checklist_entries')
      .select('date, completed')
      .eq('user_id', user.id)
      .gte('date', days[0])
      .lte('date', days[days.length - 1])

    const total = (itemsData || []).length || 1
    const chart = days.map((d) => {
      const count = (rangeEntries || []).filter((e) => e.date === d && e.completed).length
      return {
        day: DAY_LABELS[new Date(d).getDay()],
        pct: Math.round((count / total) * 100),
      }
    })
    setWeekData(chart)

    // streak calc: consecutive days backward from today with >0 completed
    let s = 0
    for (let i = 0; i < 60; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const iso = d.toISOString().slice(0, 10)
      const dayEntries = (rangeEntries || []).filter((e) => e.date === iso && e.completed)
      if (i === 0) {
        // today counts even if 0 so far, don't break streak on today
        if (dayEntries.length > 0) s++
        continue
      }
      if (dayEntries.length > 0) s++
      else break
    }
    setStreak(s)
  }

  const byCategory = (cat) => items.filter((i) => i.category === cat)
  const doneCount = (cat) =>
    byCategory(cat).filter((i) => entries[i.id]).length

  const totalDone = items.filter((i) => entries[i.id]).length
  const overallPct = items.length ? Math.round((totalDone / items.length) * 100) : 0

  const firstName = user?.email?.split('@')[0] || 'Athlet'

  return (
    <PageLayout>
      <div className="mb-2">
        <p className="text-muted text-sm">Guten Tag,</p>
        <h1 className="text-2xl font-bold capitalize">{firstName}!</h1>
        <p className="text-muted text-sm">Let's get it done.</p>
      </div>

      <div className="flex items-center justify-center gap-8 my-7">
        <div className="text-center">
          <p className="text-xl font-bold flex items-center gap-1">
            {streak} <span className="text-amber text-base">⚡</span>
          </p>
          <p className="text-[10px] text-muted tracking-wider">STREAK</p>
        </div>
        <div className="w-20 h-20 rounded-full border-2 border-violet flex flex-col items-center justify-center">
          <p className="text-xl font-bold text-violetLight">{overallPct}</p>
          <p className="text-[8px] text-muted tracking-wider">OVERALL</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-green">{focusMinutesToday}</p>
          <p className="text-[10px] text-muted tracking-wider">FOKUS MIN</p>
        </div>
      </div>

      <div className="bg-card rounded-2xl p-4 mb-5 border border-border">
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm font-medium">Täglicher Fortschritt</p>
          <div className="flex bg-card2 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setRange(7)}
              className={`px-2.5 py-1 rounded-md ${range === 7 ? 'bg-violet text-white' : 'text-muted'}`}
            >
              7 Tage
            </button>
            <button
              onClick={() => setRange(30)}
              className={`px-2.5 py-1 rounded-md ${range === 30 ? 'bg-violet text-white' : 'text-muted'}`}
            >
              30 Tage
            </button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={weekData}>
            <XAxis dataKey="day" stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
            <Line type="monotone" dataKey="pct" stroke="#8B5CF6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card rounded-xl p-3 text-center border border-border">
          <p className="text-green font-bold">
            {doneCount('physisch')}/{byCategory('physisch').length}
          </p>
          <p className="text-[10px] text-muted tracking-wide mt-1">PHYSISCH</p>
        </div>
        <div className="bg-card rounded-xl p-3 text-center border border-border">
          <p className="text-blue font-bold">
            {doneCount('mental')}/{byCategory('mental').length}
          </p>
          <p className="text-[10px] text-muted tracking-wide mt-1">MENTAL</p>
        </div>
        <div className="bg-card rounded-xl p-3 text-center border border-border">
          <p className="text-violetLight font-bold">
            {doneCount('spirituell')}/{byCategory('spirituell').length}
          </p>
          <p className="text-[10px] text-muted tracking-wide mt-1">SPIRITUELL</p>
        </div>
      </div>
    </PageLayout>
  )
}
