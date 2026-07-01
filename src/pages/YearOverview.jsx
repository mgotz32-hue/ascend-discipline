import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, ResponsiveContainer, Legend } from 'recharts'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const MONTH_SHORT = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez']

function lastNMonths(n) {
  const months = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({ year: d.getFullYear(), month: d.getMonth() })
  }
  return months
}

export default function YearOverview() {
  const { user } = useAuth()
  const [chartData, setChartData] = useState([])
  const [items, setItems] = useState([])
  const [bestProgress, setBestProgress] = useState(null)
  const [bestFocus, setBestFocus] = useState(null)
  const [yearScore, setYearScore] = useState(0)
  const [yearFocus, setYearFocus] = useState(0)

  useEffect(() => {
    if (!user) return
    load()
  }, [user])

  async function load() {
    const { data: itemsData } = await supabase
      .from('checklist_items')
      .select('id')
      .eq('user_id', user.id)
    setItems(itemsData || [])
    const totalItems = (itemsData || []).length || 1

    const months = lastNMonths(12)
    const rangeStart = new Date(months[0].year, months[0].month, 1).toISOString().slice(0, 10)

    const { data: entries } = await supabase
      .from('checklist_entries')
      .select('date, completed')
      .eq('user_id', user.id)
      .eq('completed', true)
      .gte('date', rangeStart)

    const { data: focus } = await supabase
      .from('focus_sessions')
      .select('date, duration_minutes')
      .eq('user_id', user.id)
      .gte('date', rangeStart)

    const data = months.map(({ year, month }) => {
      const monthEntries = (entries || []).filter((e) => {
        const d = new Date(e.date)
        return d.getFullYear() === year && d.getMonth() === month
      })
      const daysInMonth = new Date(year, month + 1, 0).getDate()
      const possibleTotal = totalItems * daysInMonth
      const pct = possibleTotal ? Math.round((monthEntries.length / possibleTotal) * 100) : 0

      const monthFocus = (focus || [])
        .filter((f) => {
          const d = new Date(f.date)
          return d.getFullYear() === year && d.getMonth() === month
        })
        .reduce((s, f) => s + f.duration_minutes, 0)

      return {
        label: MONTH_SHORT[month],
        year,
        month,
        pct,
        focusMin: monthFocus,
      }
    })

    setChartData(data)

    const best = [...data].sort((a, b) => b.pct - a.pct)[0]
    const bestF = [...data].sort((a, b) => b.focusMin - a.focusMin)[0]
    setBestProgress(best)
    setBestFocus(bestF)

    const currentMonth = data[data.length - 1]
    const prevMonth = data[data.length - 2]
    setYearScore(currentMonth?.pct || 0)
    setYearFocus(data.reduce((s, m) => s + m.focusMin, 0))

    window.__prevMonthPct = prevMonth?.pct || 0
  }

  const currentMonth = chartData[chartData.length - 1]
  const prevMonth = chartData[chartData.length - 2]
  const diffPct = currentMonth && prevMonth ? currentMonth.pct - prevMonth.pct : 0
  const diffFocus = currentMonth && prevMonth ? currentMonth.focusMin - prevMonth.focusMin : 0

  return (
    <PageLayout>
      <h1 className="text-xl font-bold mb-1">Jahresübersicht</h1>
      <p className="text-muted text-sm mb-6">Letzte 12 Monate im Vergleich</p>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] text-muted tracking-wide">FORTSCHRITT Ø</p>
          <p className="text-xl font-bold text-violetLight mt-1">{currentMonth?.pct || 0}%</p>
          <p className={`text-[10px] mt-0.5 ${diffPct >= 0 ? 'text-green' : 'text-red-400'}`}>
            {diffPct >= 0 ? '+' : ''}{diffPct}% vs. letzter Monat
          </p>
        </div>
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] text-muted tracking-wide">FOKUS MIN</p>
          <p className="text-xl font-bold text-green mt-1">{currentMonth?.focusMin || 0}</p>
          <p className="text-[10px] text-muted mt-0.5">
            {diffFocus >= 0 ? '+' : ''}{diffFocus} Min vs. letzter Monat
          </p>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-4 mb-5">
        <p className="text-sm font-medium mb-3">Monatlicher Verlauf</p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={chartData}>
            <XAxis dataKey="label" stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line type="monotone" dataKey="pct" name="Fortschritt %" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="focusMin" name="Fokus Min" stroke="#34D399" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] text-muted tracking-wide">JAHRES-Ø SCORE</p>
          <p className="text-xl font-bold mt-1">
            {chartData.length ? Math.round(chartData.reduce((s, m) => s + m.pct, 0) / chartData.length) : 0}%
          </p>
        </div>
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] text-muted tracking-wide">JAHRES-FOKUS</p>
          <p className="text-xl font-bold mt-1">{yearFocus} Min</p>
        </div>
      </div>

      <p className="text-sm font-medium mb-2">Beste Monate</p>
      <div className="space-y-2">
        {bestProgress && (
          <div className="bg-card rounded-xl border border-border px-4 py-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-violet" />
              Bester Fortschritt
            </span>
            <span className="text-violetLight font-semibold text-sm">
              {bestProgress.label} · {bestProgress.pct}%
            </span>
          </div>
        )}
        {bestFocus && (
          <div className="bg-card rounded-xl border border-border px-4 py-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-green" />
              Meiste Fokus-Minuten
            </span>
            <span className="text-green font-semibold text-sm">
              {bestFocus.label} · {bestFocus.focusMin} Min
            </span>
          </div>
        )}
      </div>
    </PageLayout>
  )
}
