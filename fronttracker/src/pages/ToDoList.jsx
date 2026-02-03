import { useState, useEffect } from 'react'
import Layout from '@/components/Layout'
import authService from '@/services/authService'
import taskService from '@/services/taskService'
import { toast } from 'react-hot-toast'
import { 
  PlusIcon, 
  CheckIcon, 
  PencilIcon, 
  TrashIcon,
  CalendarIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
  ListBulletIcon,
  SunIcon,
  CalendarDaysIcon,
  ClockIcon as ClockIconSolid
} from '@heroicons/react/24/outline'
import { Dialog, Transition } from '@headlessui/react'
import { Fragment } from 'react'

const FREQUENCY_FILTERS = [
  { key: 'all', label: 'Toutes les tâches', icon: FunnelIcon },
  { key: 'unassigned', label: 'À faire', icon: ListBulletIcon },
  { key: 'daily', label: 'Quotidiennes', icon: SunIcon },
  { key: 'weekly', label: 'Hebdomadaires', icon: CalendarDaysIcon },
  { key: 'monthly', label: 'Mensuelles', icon: ClockIconSolid },
]

const PRIORITY_COLORS = {
  'Haute': 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20',
  'Moyenne': 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20',
  'Basse': 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20',
}

const FREQUENCY_COLORS = {
  'daily': 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20',
  'weekly': 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/20',
  'monthly': 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/20',
  'once': 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/20',
}

const FREQUENCY_LABELS = {
  'daily': 'Quotidienne',
  'weekly': 'Hebdomadaire',
  'monthly': 'Mensuelle',
  'once': 'Unique',
}

export default function ToDoList() {
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Moyenne',
    type: 'tache',
    goal_id: null
  })

  useEffect(() => {
    fetchUserAndTasks()
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [activeFilter])

  const fetchUserAndTasks = async () => {
    try {
      const response = await authService.getCurrentUser()
      setUser(response?.data?.user || response.user || response)
    } catch (error) {
      console.error('Erreur fetch user:', error)
    }
  }

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const params = activeFilter !== 'all' ? { frequency: activeFilter } : {}
      const response = await taskService.getTasks(params)
      const tasksData = Array.isArray(response) ? response : response.data || []
      setTasks(tasksData)
    } catch (error) {
      console.error('Erreur fetch tasks:', error)
      toast.error('Erreur lors du chargement des tâches')
    } finally {
      setLoading(false)
    }
  }

  const handleAddTask = async () => {
    if (!newTask.title.trim()) {
      toast.error('Veuillez saisir un titre')
      return
    }

    try {
      const response = await taskService.addTask(newTask)
      setTasks(prev => [...prev, response.data || response])
      setNewTask({
        title: '',
        description: '',
        priority: 'Moyenne',
        type: 'tache',
        goal_id: null
      })
      setIsAddModalOpen(false)
      toast.success('Tâche ajoutée !')
    } catch (error) {
      console.error('Erreur ajout tâche:', error)
      toast.error('Erreur lors de l\'ajout de la tâche')
    }
  }

  const handleCompleteTask = async (taskId) => {
    try {
      await taskService.completeTask(taskId)
      setTasks(prev => prev.filter(task => task.id !== taskId))
      toast.success('Tâche terminée ! 🎉')
    } catch (error) {
      console.error('Erreur completion tâche:', error)
      toast.error('Erreur lors de la completion')
    }
  }

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Supprimer cette tâche ?')) return
    
    try {
      await taskService.deleteTask(taskId)
      setTasks(prev => prev.filter(task => task.id !== taskId))
      toast.success('Tâche supprimée')
    } catch (error) {
      console.error('Erreur suppression tâche:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Aucune date'
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getTaskIcon = (task) => {
    if (task.type === 'evenement') {
      return <CalendarIcon className="h-5 w-5 text-blue-500" />
    }
    return <CheckIcon className="h-5 w-5 text-green-500" />
  }

  if (loading) {
    return (
      <Layout user={user}>
        <div className="py-32 text-center text-eco-muted dark:text-eco-muted-dark animate-pulse text-xl">
          Chargement de vos tâches...
        </div>
      </Layout>
    )
  }

  return (
    <Layout user={user}>
      <div className="max-w-6xl mx-auto py-8 px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-2">
            To Do List
          </h1>
          <p className="text-lg text-eco-muted dark:text-eco-muted-dark">
            Gérez toutes vos tâches et suivez vos progrès
          </p>
        </div>

        {/* Filtres */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {FREQUENCY_FILTERS.map((filter) => {
              const Icon = filter.icon
              return (
                <button
                  key={filter.key}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    activeFilter === filter.key
                      ? 'bg-eco-leaf text-white dark:bg-eco-leaf-dark'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {filter.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Bouton Ajouter */}
        <div className="mb-6">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 bg-eco-leaf hover:bg-eco-leaf-dark text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            Ajouter une tâche
          </button>
        </div>

        {/* Liste des tâches */}
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <ListBulletIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Aucune tâche trouvée
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {activeFilter === 'all' 
                  ? 'Commencez par ajouter votre première tâche !'
                  : `Aucune tâche ${FREQUENCY_FILTERS.find(f => f.key === activeFilter)?.label.toLowerCase()}`
                }
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {getTaskIcon(task)}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {task.title}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${PRIORITY_COLORS[task.priority]}`}>
                          {task.priority}
                        </span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${FREQUENCY_COLORS[task.frequency]}`}>
                          {FREQUENCY_LABELS[task.frequency]}
                        </span>
                        {task.goal && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-eco-leaf/10 text-eco-leaf dark:bg-eco-leaf-dark/10 dark:text-eco-leaf-dark">
                            {task.goal.name}
                          </span>
                        )}
                      </div>
                      
                      {task.description && (
                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                          {task.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="h-4 w-4" />
                          {formatDate(task.due_date)}
                        </div>
                        {task.frequency !== 'once' && (
                          <div className="flex items-center gap-1">
                            <ClockIcon className="h-4 w-4" />
                            Prochaine: {formatDate(task.next_recurrence)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCompleteTask(task.id)}
                      className="p-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      title="Marquer comme terminé"
                    >
                      <CheckIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setEditingTask(task)}
                      className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      title="Modifier"
                    >
                      <PencilIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Ajouter Tâche */}
        <Transition appear show={isAddModalOpen} as={Fragment}>
          <Dialog as="div" className="relative z-50" onClose={setIsAddModalOpen}>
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
                      Ajouter une tâche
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
                            Type
                          </label>
                          <select
                            value={newTask.type}
                            onChange={(e) => setNewTask({...newTask, type: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eco-leaf focus:border-transparent dark:bg-gray-700 dark:text-white"
                          >
                            <option value="tache">Tâche</option>
                            <option value="evenement">Événement</option>
                          </select>
                        </div>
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

                    <div className="mt-6 flex justify-end gap-3">
                      <button
                        type="button"
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                        onClick={() => setIsAddModalOpen(false)}
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        className="px-4 py-2 text-sm font-medium text-white bg-eco-leaf hover:bg-eco-leaf-dark rounded-lg transition-colors"
                        onClick={handleAddTask}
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
