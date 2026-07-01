import { NavLink } from 'react-router-dom'
import { LayoutGrid, CheckSquare, Calendar, Activity, Timer, TrendingUp } from 'lucide-react'

const navItems = [
  { to: '/', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/check', label: 'Check', icon: CheckSquare },
  { to: '/plan', label: 'Plan', icon: Calendar },
  { to: '/daten', label: 'Daten', icon: Activity },
  { to: '/fokus', label: 'Fokus', icon: Timer },
  { to: '/jahr', label: 'Jahr', icon: TrendingUp },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-border z-50">
      <div className="max-w-md mx-auto flex justify-between px-2 py-2">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-colors min-w-[48px] ${
                isActive ? 'text-violetLight' : 'text-muted'
              }`
            }
          >
            <Icon size={20} strokeWidth={2} />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
