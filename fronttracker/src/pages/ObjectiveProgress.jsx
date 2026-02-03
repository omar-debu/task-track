import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import taskService from '@/services/taskService'
import goalService from '@/services/goalService'
import Layout from '@/components/Layout'
import { PlusCircleIcon, CheckCircleIcon, XMarkIcon, MinusIcon, ArrowLeftIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import authService from '@/services/authService'

export default function ObjectiveProgress() {
  const { goalId } = useParams()
  const [goal, setGoal] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [newTaskName, setNewTaskName] = useState('')
  const [isAddingTask, setIsAddingTask] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Charger l'objectif avec ses tâches liées
        const goalRes = await goalService.getGoal(goalId)
        console.log('Goal loaded:', goalRes) // Debug
        setGoal(goalRes)
        
        // Utiliser les tâches déjà liées à l'objectif
        const goalTasks = (goalRes.tasks || []).filter(task => !task.completed)
        console.log('Goal tasks:', goalTasks) // Debug
        setTasks(goalTasks)
      } catch (e) {
        console.error('Erreur fetchData:', e)
        setError('Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [goalId])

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

  // Calcul du progrès basé sur les répétitions
  const calculateProgress = () => {
    if (tasks.length === 0) return 0
    
    const totalRepetitions = tasks.reduce((sum, task) => sum + (task.target_repetitions || 1), 0)
    const completedRepetitions = tasks.reduce((sum, task) => sum + (task.completed_repetitions || 0), 0)
    
    return totalRepetitions > 0 ? Math.round((completedRepetitions / totalRepetitions) * 100) : 0
  }

  // Ajouter une nouvelle tâche à cet objectif
  const handleAddTask = async () => {
    if (!newTaskName.trim()) {
      toast.error('Veuillez saisir un nom de tâche')
      return
    }

    setIsAddingTask(true)
    try {
      // Créer d'abord la tâche
      const newTask = {
        title: newTaskName.trim(),
        completed: false,
        target_repetitions: 1,
        completed_repetitions: 0
      }
      
      const taskRes = await taskService.addTask(newTask)
      console.log('Task created:', taskRes) // Debug
      
      // Lier la tâche à l'objectif
      await goalService.attachTask(goalId, taskRes.id)
      
      // Recharger l'objectif avec ses tâches mises à jour
      const updatedGoal = await goalService.getGoal(goalId)
      setGoal(updatedGoal)
      const updatedTasks = (updatedGoal.tasks || []).filter(task => !task.completed)
      setTasks(updatedTasks)
      
      setNewTaskName('')
      toast.success('Tâche ajoutée !')
    } catch (error) {
      console.error('Erreur ajout tâche:', error)
      toast.error('Erreur lors de l\'ajout de la tâche')
    } finally {
      setIsAddingTask(false)
    }
  }

  // Mettre à jour les répétitions d'une tâche
  const updateTaskRepetitions = async (taskId, field, value) => {
    try {
      const task = tasks.find(t => t.id === taskId)
      if (!task) return

      const updatedTask = { ...task, [field]: Math.max(0, value) }
      await taskService.updateTask(taskId, updatedTask)
      
      setTasks(prev => prev.map(t => 
        t.id === taskId ? updatedTask : t
      ))
      
      toast.success('Tâche mise à jour !')
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // Marquer une répétition comme terminée
  const toggleRepetition = async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId)
      if (!task) return

      const newCompletedRepetitions = task.completed_repetitions + 1
      const updatedTask = { 
        ...task, 
        completed_repetitions: newCompletedRepetitions,
        completed: newCompletedRepetitions >= task.target_repetitions
      }

      await taskService.updateTask(taskId, updatedTask)
      
      if (updatedTask.completed) {
        // Retirer la tâche de la liste si elle est terminée
        setTasks(prev => prev.filter(t => t.id !== taskId))
        toast.success('Tâche terminée ! 🎉')
      } else {
        setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t))
        toast.success('Répétition terminée !')
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // Supprimer une tâche
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Supprimer cette tâche ?')) return
    
    try {
      await taskService.deleteTask(taskId)
      setTasks(prev => prev.filter(t => t.id !== taskId))
      toast.success('Tâche supprimée')
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const progress = calculateProgress()

  if (loading) {
    return (
      <Layout user={user}>
        <div className="py-32 text-center text-eco-muted dark:text-eco-muted-dark animate-pulse text-xl">
          Chargement…
        </div>
      </Layout>
    )
  }

  if (error || !goal) {
    return (
      <Layout user={user}>
        <div className="py-32 text-center text-red-500">
          {error || 'Objectif non trouvé'}
        </div>
      </Layout>
    )
  }

  return (
    <Layout user={user}>
      <div className="max-w-4xl mx-auto py-8 px-6">
        {/* Header avec retour */}
        <div className="mb-8">
          <Link
            to="/objectives"
            className="inline-flex items-center gap-2 text-eco-leaf dark:text-eco-leaf-dark hover:text-eco-sun dark:hover:text-eco-sun-dark font-medium mb-4 transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Retour aux objectifs
          </Link>
          
          <div className="text-center">
            <h1 className="text-3xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-2">
              {goal.name}
            </h1>
            <p className="text-lg text-eco-muted dark:text-eco-muted-dark">
              Suivez vos progrès et accomplissez cet objectif étape par étape
            </p>
            {goal.description && (
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {goal.description}
              </p>
            )}
          </div>
        </div>

        {/* Barre de progrès de l'objectif */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Progrès de l'objectif
            </h2>
            <span className="text-2xl font-bold text-eco-leaf dark:text-eco-leaf-dark">
              {progress}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div 
              className="bg-gradient-to-r from-eco-leaf to-eco-sun h-4 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {tasks.length} tâche{tasks.length > 1 ? 's' : ''} en cours
          </p>
        </div>

        {/* Ajout de nouvelle tâche */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Ajouter une nouvelle tâche
          </h3>
          <div className="flex gap-4">
            <input
              type="text"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
              placeholder="Nom de la tâche..."
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <button
              onClick={handleAddTask}
              disabled={isAddingTask || !newTaskName.trim()}
              className="px-6 py-3 bg-gradient-to-r from-eco-leaf to-eco-sun hover:from-eco-leaf/90 hover:to-eco-sun/90 text-white font-medium rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isAddingTask ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Ajout...</span>
                </>
              ) : (
                <>
                  <PlusCircleIcon className="h-5 w-5" />
                  <span>Ajouter</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Liste des tâches */}
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                Aucune tâche en cours
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Ajoutez votre première tâche pour commencer à progresser vers cet objectif !
              </p>
            </div>
          ) : (
            tasks.map((task) => {
              const taskProgress = task.target_repetitions > 0 
                ? Math.round((task.completed_repetitions / task.target_repetitions) * 100) 
                : 0
              
              return (
                <div key={task.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {task.title}
                    </h3>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Compteurs de répétitions */}
                  <div className="flex items-center gap-6 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Objectif:
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateTaskRepetitions(task.id, 'target_repetitions', (task.target_repetitions || 1) - 1)}
                          className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
                        >
                          <MinusIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                        <span className="w-12 text-center font-bold text-lg text-gray-900 dark:text-white">
                          {task.target_repetitions || 1}
                        </span>
                        <button
                          onClick={() => updateTaskRepetitions(task.id, 'target_repetitions', (task.target_repetitions || 1) + 1)}
                          className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
                        >
                          <PlusCircleIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Terminées:
                      </span>
                      <span className="font-bold text-lg text-eco-leaf dark:text-eco-leaf-dark">
                        {task.completed_repetitions || 0}
                      </span>
                    </div>
                  </div>

                  {/* Barre de progrès de la tâche */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Progrès: {taskProgress}%
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {task.completed_repetitions || 0} / {task.target_repetitions || 1}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-eco-leaf to-eco-sun h-3 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${taskProgress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Bouton pour marquer une répétition */}
                  <button
                    onClick={() => toggleRepetition(task.id)}
                    disabled={(task.completed_repetitions || 0) >= (task.target_repetitions || 1)}
                    className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <CheckCircleIcon className="h-5 w-5" />
                    {(task.completed_repetitions || 0) >= (task.target_repetitions || 1) 
                      ? 'Tâche terminée !' 
                      : 'Marquer une répétition terminée'
                    }
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </Layout>
  )
} 