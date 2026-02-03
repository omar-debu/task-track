import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logo from '@/images/Design sans titre (2).png'
import authService from '@/services/authService'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    setIsAuthenticated(authService.isAuthenticated())
  }, [])

  const handleLogout = async () => {
    try {
      await authService.logout()
      setIsAuthenticated(false)
      window.location.href = '/'
    } catch (error) {
      console.error('Logout error:', error)
      authService.removeToken()
      setIsAuthenticated(false)
      window.location.href = '/'
    }
  }

  return (
    <header
      className={`
        fixed top-0 left-0 w-full z-50 transition-all duration-300
        ${scrolled ? 'bg-eco-surface dark:bg-eco-surface-dark shadow-md' : 'bg-transparent dark:bg-transparent'}
        border-b
        ${scrolled ? 'border-eco-leaf/20 dark:border-eco-leaf-dark/20' : 'border-transparent'}
      `}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? 'h-16' : 'h-24'}`}>
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-3 group">
              <img className="h-9 w-auto transform group-hover:scale-110 transition-transform duration-300" src={logo} alt="OrderlyLife Logo" />
              <span className="font-display text-2xl font-bold text-eco-leaf dark:text-eco-leaf-dark tracking-wide group-hover:text-eco-earth dark:group-hover:text-eco-earth-dark transition-colors duration-300">
                OrderlyLife
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/daily-tasks" className="px-5 py-2 text-sm font-medium rounded-md text-eco-leaf dark:text-eco-leaf-dark border border-eco-leaf dark:border-eco-leaf-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition-all duration-300 transform hover:-translate-y-px">
                  Mes Tâches
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-5 py-2 text-sm font-bold rounded-md bg-eco-earth dark:bg-eco-earth-dark text-white hover:bg-eco-earth/90 dark:hover:bg-eco-earth-dark/90 transition-all duration-300 shadow-sm hover:shadow-lg transform hover:-translate-y-px"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-5 py-2 text-sm font-medium rounded-md text-eco-leaf dark:text-eco-leaf-dark border border-eco-leaf dark:border-eco-leaf-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition-all duration-300 transform hover:-translate-y-px">
                  Se connecter
                </Link>
                <Link to="/register" className="px-5 py-2 text-sm font-bold rounded-md bg-eco-leaf text-white dark:bg-eco-leaf-dark dark:text-eco-bg-dark hover:bg-eco-leaf/90 dark:hover:bg-eco-leaf-dark/90 transition-all duration-300 shadow-sm hover:shadow-lg transform hover:-translate-y-px">
                  S'inscrire
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-eco-leaf dark:text-eco-leaf-dark hover:text-eco-earth focus:outline-none"
              aria-label="Ouvrir le menu principal"
            >
              <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-eco-surface dark:bg-eco-surface-dark">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {isAuthenticated ? (
              <>
                <Link to="/daily-tasks" onClick={() => setIsMenuOpen(false)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-eco-muted dark:text-eco-leaf-dark hover:text-eco-leaf dark:hover:text-eco-surface-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/20">
                  Mes Tâches
                </Link>
                <button
                  onClick={() => {
                    setIsMenuOpen(false)
                    handleLogout()
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-eco-muted dark:text-eco-leaf-dark hover:text-eco-leaf dark:hover:text-eco-surface-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/20"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-eco-muted dark:text-eco-leaf-dark hover:text-eco-leaf dark:hover:text-eco-surface-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/20">
                  Se connecter
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-eco-muted dark:text-eco-leaf-dark hover:text-eco-leaf dark:hover:text-eco-surface-dark hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/20">
                  S'inscrire
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
} 