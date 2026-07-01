import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const CATEGORIES = [
  { key: 'physisch', label: 'PHYSISCH', color: 'text-green' },
  { key: 'mental', label: 'MENTAL', color: 'text-blue' },
  { key: 'spirituell', label: 'SPIRITUELL', color: 'text-violetLight' },
]

function formatDate(date) {
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function Checklist() {
  const { user } = useAuth()
  const [date, setDate] = useState(new Date())
  const [items, setItems] = useState([])
  const [entries, setEntries] = useState({})

  const iso = date.toISOString().slice(0, 10)

  useEffect(() => {
    if (!user) return
    load()
  }, [user, iso])

  async function load() {
    const { data: itemsData } = await supabase
      .from('checklist_items')
      .select('*')
      .eq('user_id', user.id)
      .order('sort_order')
    setItems(itemsData || [])

    const { data: entryData } = await supabase
      .from('checklist_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', iso)

    const map = {}
    ;(entryData || []).forEach((e) => (map[e.item_id] = e))
    setEntries(map)
  }

  async function toggle(itemId) {
    const existing = entries[itemId]
    const newVal = !existing?.completed

    setEntries((prev) => ({ ...prev, [itemId]: { ...prev[itemId], completed: newVal } }))

    await supabase
      .from('checklist_entries')
      .upsert(
        { user_id: user.id, item_id: itemId, date: iso, completed: newVal },
        { onConflict: 'user_id,item_id,date' }
      )
  }

  const totalDone = items.filter((i) => entries[i.id]?.completed).length
  const pct = items.length ? Math.round((totalDone / items.length) * 100) : 0

  const isToday = iso === new Date().toISOString().slice(0, 10)

  return (
    <PageLayout title="Checklist">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setDate((d) => new Date(d.getTime() - 86400000))}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-border"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="text-center">
          <p className="font-semibold">{isToday ? 'Heute' : date.toLocaleDateString('de-DE', { weekday: 'long' })}</p>
          <p className="text-xs text-muted">{formatDate(date)}</p>
        </div>
        <button
          onClick={() => setDate((d) => new Date(d.getTime() + 86400000))}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-card border border-border"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="bg-card rounded-xl p-3 border border-border mb-5">
        <div className="flex justify-between text-xs mb-2">
          <span>{totalDone}/{items.length} erledigt</span>
          <span className="text-violetLight font-semibold">{pct}%</span>
        </div>
        <div className="h-1.5 bg-card2 rounded-full overflow-hidden">
          <div className="h-full bg-violet rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {CATEGORIES.map((cat) => {
        const catItems = items.filter((i) => i.category === cat.key)
        if (!catItems.length) return null
        return (
          <div key={cat.key} className="mb-5">
            <p className={`text-xs font-bold tracking-wider mb-2 ${cat.color}`}>{cat.label}</p>
            <div className="space-y-2">
              {catItems.map((item) => {
                const checked = !!entries[item.id]?.completed
                return (
                  <button
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition ${
                      checked
                        ? 'bg-violet/10 border-violet/40'
                        : 'bg-card border-border'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${
                        checked ? 'bg-violet border-violet' : 'border-gray-600'
                      }`}
                    >
                      {checked && <Check size={13} className="text-white" />}
                    </span>
                    <span className={`text-sm ${checked ? 'text-white' : 'text-gray-300'}`}>
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </PageLayout>
  )
}
