import { useState, useRef, useEffect } from 'react'
import { UserCircleIcon, Cog6ToothIcon, ArrowRightOnRectangleIcon, BellIcon } from '@heroicons/react/24/outline'
import { useNavigate } from 'react-router-dom'
import authService from '@/services/authService'
import DarkModeToggle from './DarkModeToggle'

export default function Header({ user, notifications = [] }) {
  const [open, setOpen] = useState(false)
  const [showNotif, setShowNotif] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await authService.logout()
    navigate('/login')
  }

  return (
    <header className="fixed left-64 top-0 right-0 h-20 bg-eco-bg dark:bg-eco-bg-dark flex items-center px-10 border-b border-eco-leaf/10 dark:border-eco-leaf-dark/10 z-30 shadow-sm">
      <div className="flex-1 text-xl font-display font-semibold text-eco-leaf dark:text-eco-leaf-dark">
        {user && user.name ? (
          <>Bonjour, {user.name} !</>
        ) : user ? (
          <>Bonjour, Utilisateur !</>
        ) : (
          <span className="inline-block w-32 h-6 bg-eco-surface dark:bg-eco-surface-dark rounded animate-pulse" />
        )}
      </div>
      {/* Dark mode toggle centré */}
      <div className="flex-0 flex justify-center items-center w-40">
        <DarkModeToggle />
      </div>
      <div className="flex items-center gap-4">
        {/* Notification Icon */}
        <div className="relative">
          <button className="relative p-2 rounded-full hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition" title="Notifications" onClick={() => setShowNotif(v => !v)}>
            <BellIcon className="h-7 w-7 text-eco-leaf dark:text-eco-leaf-dark" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 font-bold shadow-lg animate-pulse">
                {notifications.length}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 mt-2 w-80 max-w-xs bg-white dark:bg-eco-surface-dark rounded-xl shadow-lg border border-eco-leaf/10 dark:border-eco-leaf-dark/10 py-2 z-50">
              {notifications.length === 0 ? (
                <div className="px-5 py-4 text-eco-muted dark:text-eco-muted-dark text-sm text-center">Aucune notification</div>
              ) : (
                <ul className="divide-y divide-eco-leaf/10 dark:divide-eco-leaf-dark/10">
                  {notifications.map((notif, i) => (
                    <li key={i} className="px-5 py-3 text-eco-leaf dark:text-eco-leaf-dark text-sm flex items-center gap-2">
                      {notif.type === 'due' && <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-2" />}
                      {notif.type === 'progress' && <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 mr-2" />}
                      {notif.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        {/* User Menu */}
        <div className="relative" ref={menuRef}>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-eco-surface dark:bg-eco-surface-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition"
            onClick={() => setOpen((v) => !v)}
          >
            <UserCircleIcon className="h-8 w-8 text-eco-leaf dark:text-eco-leaf-dark" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-eco-surface dark:bg-eco-surface-dark rounded-xl shadow-lg border border-eco-leaf/10 dark:border-eco-leaf-dark/10 py-2 z-50">
              <button
                className="w-full flex items-center gap-3 px-5 py-3 text-left text-eco-leaf dark:text-eco-leaf-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition"
                onClick={() => { setOpen(false); navigate('/update') }}
              >
                <Cog6ToothIcon className="h-5 w-5" /> Paramètres
              </button>
              <button
                className="w-full flex items-center gap-3 px-5 py-3 text-left text-eco-earth dark:text-eco-earth-dark hover:bg-eco-earth/10 dark:hover:bg-eco-earth-dark/10 transition"
                onClick={handleLogout}
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" /> Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
} 