import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import authService from '@/services/authService'
import logo from '@/images/Design sans titre (2).png'

function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="pt-24 min-h-screen flex flex-col items-center justify-center bg-eco-bg dark:bg-eco-bg-dark text-eco-leaf dark:text-eco-leaf-dark p-4 relative overflow-hidden">
      {/* Decorative eco SVG background */}
      <svg className="absolute -top-32 -left-32 w-[400px] h-[400px] opacity-30" viewBox="0 0 400 400" fill="none"><ellipse cx="200" cy="200" rx="200" ry="200" fill="#2E7D32" fillOpacity="0.08"/><ellipse cx="300" cy="100" rx="80" ry="80" fill="#F9A825" fillOpacity="0.07"/></svg>
      <svg className="absolute bottom-0 right-0 w-[300px] h-[300px] opacity-20" viewBox="0 0 300 300" fill="none"><ellipse cx="150" cy="150" rx="150" ry="150" fill="#D84315" fillOpacity="0.07"/></svg>
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <img className="h-12 w-auto mx-auto mb-4" src={logo} alt="OrderlyLife Logo" />
          <h2 className="text-3xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark">{title}</h2>
          <p className="text-eco-muted dark:text-eco-muted-dark mt-1">{subtitle}</p>
        </div>
        <div className="bg-eco-surface/80 dark:bg-eco-surface-dark/80 p-8 rounded-2xl shadow-2xl border border-eco-leaf/20 dark:border-eco-leaf-dark/20 backdrop-blur-md">
          {children}
        </div>
      </div>
    </div>
  )
}

export function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})
    setMessage('')

    try {
      const response = await authService.register(formData)
      
      if (response.success) {
        setMessage('Inscription réussie ! Redirection vers la connexion...')
        setTimeout(() => {
          navigate('/login') // Redirect to login after successful registration
        }, 1500)
      }
    } catch (error) {
      if (error.message.includes('validation')) {
        // Handle validation errors
        const validationErrors = {}
        Object.keys(error.errors || {}).forEach(key => {
          validationErrors[key] = error.errors[key][0]
        })
        setErrors(validationErrors)
      } else {
        setMessage(error.message || 'Une erreur est survenue')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Rejoignez la communauté OrderlyLife."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {message && (
          <div className={`p-3 rounded-md text-sm ${message.includes('réussie') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}
        
        <div className="relative">
          <label className="text-sm font-medium text-eco-muted dark:text-eco-muted-dark" htmlFor="name">Nom complet</label>
          <span className="absolute left-3 top-9 text-eco-leaf/70 dark:text-eco-leaf-dark/70">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
          </span>
          <input 
            id="name" 
            name="name"
            type="text" 
            placeholder="John Doe" 
            value={formData.name}
            onChange={handleChange}
            className={`mt-1 block w-full pl-10 pr-4 py-2 rounded-md bg-eco-bg dark:bg-eco-bg-dark border transition-all ${
              errors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-eco-leaf/30 dark:border-eco-leaf-dark/30 focus:ring-2 focus:ring-eco-sun dark:focus:ring-eco-sun-dark focus:border-eco-sun dark:focus:border-eco-sun-dark'
            }`}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        <div className="relative">
          <label className="text-sm font-medium text-eco-muted dark:text-eco-muted-dark" htmlFor="email">Email</label>
          <span className="absolute left-3 top-9 text-eco-leaf/70 dark:text-eco-leaf-dark/70">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15A2.25 2.25 0 002.25 6.75m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.2 4.32a2.25 2.25 0 01-2.36 0l-7.2-4.32A2.25 2.25 0 012.25 6.993V6.75" /></svg>
          </span>
          <input 
            id="email" 
            name="email"
            type="email" 
            placeholder="john.doe@example.com" 
            value={formData.email}
            onChange={handleChange}
            className={`mt-1 block w-full pl-10 pr-4 py-2 rounded-md bg-eco-bg dark:bg-eco-bg-dark border transition-all ${
              errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-eco-leaf/30 dark:border-eco-leaf-dark/30 focus:ring-2 focus:ring-eco-sun dark:focus:ring-eco-sun-dark focus:border-eco-sun dark:focus:border-eco-sun-dark'
            }`}
          />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
        </div>

        <div className="relative">
          <label className="text-sm font-medium text-eco-muted dark:text-eco-muted-dark" htmlFor="password">Mot de passe</label>
          <span className="absolute left-3 top-9 text-eco-leaf/70 dark:text-eco-leaf-dark/70">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.125A4.125 4.125 0 008.25 7.125V10.5m-2.25 0h10.5a2.25 2.25 0 012.25 2.25v5.25a2.25 2.25 0 01-2.25 2.25H6.75a2.25 2.25 0 01-2.25-2.25v-5.25a2.25 2.25 0 012.25-2.25z" /></svg>
          </span>
          <input 
            id="password" 
            name="password"
            type="password" 
            placeholder="********" 
            value={formData.password}
            onChange={handleChange}
            className={`mt-1 block w-full pl-10 pr-4 py-2 rounded-md bg-eco-bg dark:bg-eco-bg-dark border transition-all ${
              errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-eco-leaf/30 dark:border-eco-leaf-dark/30 focus:ring-2 focus:ring-eco-sun dark:focus:ring-eco-sun-dark focus:border-eco-sun dark:focus:border-eco-sun-dark'
            }`}
          />
          {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
        </div>

        <div className="relative">
          <label className="text-sm font-medium text-eco-muted dark:text-eco-muted-dark" htmlFor="password_confirmation">Confirmer le mot de passe</label>
          <span className="absolute left-3 top-9 text-eco-leaf/70 dark:text-eco-leaf-dark/70">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.125A4.125 4.125 0 008.25 7.125V10.5m-2.25 0h10.5a2.25 2.25 0 012.25 2.25v5.25a2.25 2.25 0 01-2.25 2.25H6.75a2.25 2.25 0 01-2.25-2.25v-5.25a2.25 2.25 0 012.25-2.25z" /></svg>
          </span>
          <input 
            id="password_confirmation" 
            name="password_confirmation"
            type="password" 
            placeholder="********" 
            value={formData.password_confirmation}
            onChange={handleChange}
            className={`mt-1 block w-full pl-10 pr-4 py-2 rounded-md bg-eco-bg dark:bg-eco-bg-dark border transition-all ${
              errors.password_confirmation ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-eco-leaf/30 dark:border-eco-leaf-dark/30 focus:ring-2 focus:ring-eco-sun dark:focus:ring-eco-sun-dark focus:border-eco-sun dark:focus:border-eco-sun-dark'
            }`}
          />
          {errors.password_confirmation && <p className="mt-1 text-sm text-red-600">{errors.password_confirmation}</p>}
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          className="w-full mt-4 px-5 py-3 text-sm font-bold rounded-md bg-gradient-to-r from-eco-leaf to-eco-sun dark:from-eco-leaf-dark dark:to-eco-sun-dark text-white shadow-lg hover:scale-105 hover:shadow-eco-shadow/60 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Inscription en cours...' : 'S\'inscrire'}
        </button>
        
        <p className="text-center text-sm text-eco-muted dark:text-eco-muted-dark">
          Déjà un compte ? <Link to="/login" className="font-medium text-eco-sun dark:text-eco-sun-dark hover:underline">Se connecter</Link>
        </p>
      </form>
    </AuthLayout>
  )
} 