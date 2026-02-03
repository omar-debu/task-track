import { useState, useEffect } from 'react'
import goalService from '@/services/goalService'
import taskService from '@/services/taskService'
import Layout from '@/components/Layout'
import { PlusCircleIcon, LightBulbIcon, ArrowRightIcon, CalendarIcon, PlusIcon, CheckIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import authService from '@/services/authService'
import { Link } from 'react-router-dom'
import { Dialog, Transition } from '@headlessui/react'
import { Fragment } from 'react'

export default function ObjectivesPage() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [newGoal, setNewGoal] = useState({ name: '', target_date: '', description: '' })
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Moyenne',
    frequency: 'once',
    goal_id: null
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const goalsRes = await goalService.getGoals()
        setGoals(goalsRes)
      } catch (e) {
        setError('Erreur lors du chargement des objectifs')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await authService.getCurrentUser()
        setUser(response?.data?.user || response.user || response)
      } catch (e) {
        setUser(null)
      }
    }
    fetchUser()
  }, [])

  // Calcul du % d'avancement d'un objectif
  const getProgress = (goal) => {
    const total = goal.tasks?.length || 0
    if (total === 0) return 0
    const done = goal.tasks?.filter(t => t.completed).length || 0
    return Math.round((done / total) * 100)
  }

  // Ajout d'un objectif
  const handleAddGoal = async () => {
    if (!newGoal.name || !newGoal.target_date) {
      toast.error('Nom et date cible requis')
      return
    }
    
    try {
      const res = await goalService.addGoal(newGoal)
      setGoals(g => [...g, { ...res, tasks: [] }])
      setIsAddOpen(false)
      setNewGoal({ name: '', target_date: '', description: '' })
      toast.success('Objectif ajouté !')
    } catch {
      toast.error('Erreur lors de la création')
    }
  }

  // Suppression d'un objectif
  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Supprimer cet objectif ?')) return
    
    try {
      await goalService.deleteGoal(id)
      setGoals(g => g.filter(goal => goal.id !== id))
      toast.success('Objectif supprimé')
    } catch {
      toast.error('Erreur lors de la suppression')
    }
  }

  // Formatage de la date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  // Statut de l'objectif
  const getStatus = (goal) => {
    const progress = getProgress(goal)
    const today = new Date()
    const target = new Date(goal.target_date)
    
    if (progress === 100) return { label: 'Terminé', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' }
    if (today > target && progress < 100) return { label: 'En retard', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' }
    if (progress >= 60) return { label: 'À jour', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' }
    return { label: 'En avance', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' }
  }

  // Ouvrir le modal d'ajout de tâche pour un objectif
  const openAddTaskModal = (goal) => {
    setSelectedGoal(goal)
    setNewTask({
      title: '',
      description: '',
      priority: 'Moyenne',
      frequency: 'once',
      goal_id: goal.id
    })
    setIsAddTaskOpen(true)
  }

  // Ajouter une tâche à un objectif
  const handleAddTaskToGoal = async () => {
    if (!newTask.title.trim()) {
      toast.error('Veuillez saisir un titre')
      return
    }

    try {
      // Créer la tâche
      const taskRes = await taskService.addTask(newTask)
      
      // Lier la tâche à l'objectif
      await goalService.attachTask(selectedGoal.id, taskRes.id)
      
      // Recharger les objectifs
      const goalsRes = await goalService.getGoals()
      setGoals(goalsRes)
      
      setIsAddTaskOpen(false)
      setNewTask({
        title: '',
        description: '',
        priority: 'Moyenne',
        frequency: 'once',
        goal_id: null
      })
      toast.success('Tâche ajoutée à l\'objectif !')
    } catch (error) {
      console.error('Erreur ajout tâche:', error)
      toast.error('Erreur lors de l\'ajout de la tâche')
    }
  }

  if (loading) {
    return (
      <Layout user={user}>
        <div className="py-32 text-center text-eco-muted dark:text-eco-muted-dark animate-pulse text-xl">
          Chargement…
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout user={user}>
        <div className="py-32 text-center text-red-500">{error}</div>
      </Layout>
    )
  }

  return (
    <Layout user={user}>
      <div className="max-w-6xl mx-auto py-8 px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark flex items-center gap-3 mb-2">
              <LightBulbIcon className="h-8 w-8 text-eco-sun dark:text-eco-sun-dark" />
              Mes Objectifs
            </h1>
            <p className="text-lg text-eco-muted dark:text-eco-muted-dark">
              Gérez vos objectifs et suivez vos progrès
            </p>
          </div>
          <button 
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-eco-leaf to-eco-sun hover:from-eco-leaf/90 hover:to-eco-sun/90 text-white font-medium rounded-lg transition-all duration-300 shadow-lg"
          >
            <PlusCircleIcon className="h-5 w-5" />
            Nouvel objectif
          </button>
        </div>

        {/* Liste des objectifs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                Aucun objectif créé
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Créez votre premier objectif pour commencer à progresser !
              </p>
              <button 
                onClick={() => setIsAddOpen(true)}
                className="px-6 py-3 bg-gradient-to-r from-eco-leaf to-eco-sun text-white font-medium rounded-lg transition-all duration-300"
              >
                Créer un objectif
              </button>
            </div>
          ) : (
            goals.map((goal) => {
              const progress = getProgress(goal)
              const status = getStatus(goal)
              
              return (
                <div key={goal.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300">
                  {/* Header de l'objectif */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {goal.name}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <CalendarIcon className="h-4 w-4" />
                        <span>{formatDate(goal.target_date)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors ml-2"
                    >
                      ×
                    </button>
                  </div>

                  {/* Description */}
                  {goal.description && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                      {goal.description}
                    </p>
                  )}

                  {/* Barre de progrès */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Progrès
                      </span>
                      <span className="text-sm font-bold text-eco-leaf dark:text-eco-leaf-dark">
                        {progress}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-eco-leaf to-eco-sun h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-3">
                    {/* Statut */}
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${status.color}`}>
                        {status.label}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {goal.tasks?.length || 0} tâche(s)
                      </span>
                    </div>
                    
                    {/* Boutons d'action */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => openAddTaskModal(goal)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-eco-leaf/10 hover:bg-eco-leaf/20 text-eco-leaf dark:text-eco-leaf-dark font-medium text-sm rounded-lg transition-colors"
                      >
                        <PlusIcon className="h-4 w-4" />
                        Ajouter tâche
                      </button>
                      <Link
                        to={`/objectives/${goal.id}/progress`}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-eco-sun/10 hover:bg-eco-sun/20 text-eco-sun dark:text-eco-sun-dark font-medium text-sm rounded-lg transition-colors"
                      >
                        <ArrowRightIcon className="h-4 w-4" />
                        Progrès
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Modal d'ajout d'objectif */}
        {isAddOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Nouvel objectif
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nom de l'objectif
                  </label>
                  <input
                    type="text"
                    value={newGoal.name}
                    onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Ex: Apprendre l'anglais"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date cible
                  </label>
                  <input
                    type="date"
                    value={newGoal.target_date}
                    onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description (optionnel)
                  </label>
                  <textarea
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Décrivez votre objectif..."
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddGoal}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-eco-leaf to-eco-sun text-white rounded-lg hover:from-eco-leaf/90 hover:to-eco-sun/90 transition-colors"
                >
                  Créer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal d'ajout de tâche à un objectif */}
        <Transition appear show={isAddTaskOpen} as={Fragment}>
          <Dialog as="div" className="relative z-50" onClose={setIsAddTaskOpen}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-25" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all">
                    <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4">
                      Ajouter une tâche à "{selectedGoal?.name}"
                    </Dialog.Title>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Titre *
                        </label>
                        <input
                          type="text"
                          value={newTask.title}
                          onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent dark:bg-gray-700 dark:text-white"
                          placeholder="Titre de la tâche"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Description
                        </label>
                        <textarea
                          value={newTask.description}
                          onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent dark:bg-gray-700 dark:text-white"
                          rows="3"
                          placeholder="Description de la tâche"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Priorité
                          </label>
                          <select
                            value={newTask.priority}
                            onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent dark:bg-gray-700 dark:text-white"
                          >
                            <option value="Basse">Basse</option>
                            <option value="Moyenne">Moyenne</option>
                            <option value="Haute">Haute</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Fréquence
                          </label>
                          <select
                            value={newTask.frequency}
                            onChange={(e) => setNewTask({...newTask, frequency: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent dark:bg-gray-700 dark:text-white"
                          >
                            <option value="once">Unique</option>
                            <option value="daily">Quotidienne</option>
                            <option value="weekly">Hebdomadaire</option>
                            <option value="monthly">Mensuelle</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                      <button
                        type="button"
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                        onClick={() => setIsAddTaskOpen(false)}
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        className="px-4 py-2 text-sm font-medium text-white bg-eco-leaf hover:bg-eco-leaf-dark rounded-lg transition-colors"
                        onClick={handleAddTaskToGoal}
                      >
                        Ajouter
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      </div>
    </Layout>
  )
} 