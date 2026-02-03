import { NavLink } from 'react-router-dom'
import logo from '@/images/Design sans titre (2).png'
import { CalendarIcon, CheckCircleIcon, ChartBarIcon, Cog6ToothIcon, LightBulbIcon, SparklesIcon } from '@heroicons/react/24/outline'

const navLinks = [
  { to: '/daily-tasks', label: 'To Do List', icon: CheckCircleIcon },
  { to: '/calendar', label: 'Calendrier', icon: CalendarIcon },
  { to: '/tracker', label: 'Tracker', icon: ChartBarIcon },
  { to: '/objectives', label: 'Objectifs', icon: LightBulbIcon },
  { to: '/suggestions', label: 'Suggestions IA', icon: SparklesIcon },
]

export default function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 h-full w-64 bg-eco-surface dark:bg-eco-surface-dark shadow-lg z-40 flex flex-col border-r border-eco-leaf/10 dark:border-eco-leaf-dark/10">
      <div className="flex items-center gap-3 px-8 py-7">
        <img src={logo} alt="OrderlyLife Logo" className="h-10 w-10 rounded-xl shadow" />
        <span className="font-display text-2xl font-bold text-eco-leaf dark:text-eco-leaf-dark tracking-wide">OrderlyLife</span>
      </div>
      <nav className="flex-1 flex flex-col gap-2 mt-8 px-4">
        {navLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-4 px-5 py-3 rounded-lg font-medium text-lg transition-colors duration-200 group ` +
              (isActive
                ? 'bg-eco-leaf/10 dark:bg-eco-leaf-dark/10 text-eco-leaf dark:text-eco-leaf-dark shadow'
                : 'text-eco-muted dark:text-eco-muted-dark hover:bg-eco-leaf/5 dark:hover:bg-eco-leaf-dark/5 hover:text-eco-leaf dark:hover:text-eco-leaf-dark')
            }
          >
            <Icon className="h-6 w-6 mr-2" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="flex-0 px-8 py-6 text-xs text-eco-muted dark:text-eco-muted-dark opacity-60 select-none">
        © {new Date().getFullYear()} OrderlyLife
      </div>
    </aside>
  )
} 