import { useState, useEffect } from 'react'

export default function DarkModeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    // Default to light mode, only use dark if explicitly set in localStorage
    const isDarkMode = localStorage.getItem('theme') === 'dark'
    setDark(isDarkMode)
    document.documentElement.classList.toggle('dark', isDarkMode)
  }, [])

  const toggle = () => {
    const newDarkState = !dark
    setDark(newDarkState)
    localStorage.setItem('theme', newDarkState ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', newDarkState)
  }

  return (
    <button
      onClick={toggle}
      className="p-3 rounded-full bg-eco-surface dark:bg-eco-surface-dark shadow-lg hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/20 transition border border-eco-leaf/30 dark:border-eco-leaf-dark/30"
      aria-label="Basculer le mode sombre"
    >
      {dark ? (
        <svg className="w-5 h-5 text-eco-leaf-dark" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" /></svg>
      ) : (
        <svg className="w-5 h-5 text-eco-leaf" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /><path d="M12 1v2m0 18v2m11-11h-2M3 12H1m16.95 6.95l-1.41-1.41M6.34 6.34L4.93 4.93m12.02 0l-1.41 1.41M6.34 17.66l-1.41 1.41" /></svg>
      )}
    </button>
  )
} 