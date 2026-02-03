import { useEffect, useState, Fragment } from 'react'
import { useNavigate } from 'react-router-dom'
import authService from '@/services/authService'
import Layout from '@/components/Layout'
import { ArrowPathIcon, PlusCircleIcon, PencilSquareIcon, TrashIcon, CheckCircleIcon, CalendarIcon } from '@heroicons/react/24/outline'
import { motion, AnimatePresence } from 'framer-motion'
import { Dialog, Transition } from '@headlessui/react'
import taskService from '@/services/taskService'
import { toast } from 'react-hot-toast'

const FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'todo', label: 'À faire' },
  { key: 'done', label: 'Terminées' },
]

// Exemples statiques de tâches
const STATIC_TASKS = [
  {
    id: 1,
    title: 'Préparer le rapport mensuel',
    dueDate: '2024-07-25',
    priority: 'Haute',
    completed: false,
  },
  {
    id: 2,
    title: 'Appeler le client X',
    dueDate: '2024-07-24',
    priority: 'Moyenne',
    completed: true,
  },
  {
    id: 3,
    title: 'Planifier la réunion d\'équipe',
    dueDate: '2024-07-28',
    priority: 'Basse',
    completed: false,
  },
]

const PRIORITY_COLORS = {
  Haute: 'bg-red-500/10 text-red-600 border-red-400',
  Moyenne: 'bg-yellow-400/10 text-yellow-700 border-yellow-400',
  Basse: 'bg-eco-leaf/10 text-eco-leaf border-eco-leaf',
}

export default function DailyTasks() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [tasks, setTasks] = useState(STATIC_TASKS)
  const [error, setError] = useState(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '', priority: 'Moyenne' })
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [notifications, setNotifications] = useState([])

  const filteredTasks = tasks.filter(t =>
    filter === 'all' ? true : filter === 'done' ? t.completed : !t.completed
  )
  // Pagination premium + tri par priorité sur les tâches filtrées
  const TASKS_PER_PAGE = 3
  const [page, setPage] = useState(1)
  const priorityOrder = { 'Haute': 1, 'Moyenne': 2, 'Basse': 3 }
  const sortedTasks = [...filteredTasks].sort((a, b) => (priorityOrder[a.priority] || 4) - (priorityOrder[b.priority] || 4))
  const totalPages = Math.ceil(sortedTasks.length / TASKS_PER_PAGE)
  const paginatedTasks = sortedTasks.slice((page - 1) * TASKS_PER_PAGE, page * TASKS_PER_PAGE)
  const goToPage = (p) => setPage(Math.max(1, Math.min(totalPages, p)))

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login')
      return
    }
    const fetchUserAndTasks = async () => {
      try {
        const response = await authService.getCurrentUser()
        setUser(response)
        // Chargement dynamique des tâches
        const tasksRes = await taskService.getTasks()
        setTasks(Array.isArray(tasksRes) ? tasksRes : tasksRes.data || [])
      } catch (error) {
        setError('Impossible de charger vos informations ou vos tâches. Vérifiez votre connexion ou réessayez plus tard.')
      } finally {
        setLoading(false)
      }
    }
    fetchUserAndTasks()
  }, [navigate])

  useEffect(() => {
    // Générer les notifications
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const newNotifications = []
    tasks.forEach(task => {
      if (task.due_date) {
        const dueDate = new Date(task.due_date)
        dueDate.setHours(0, 0, 0, 0)
        
        if (dueDate <= tomorrow && !task.completed) {
          newNotifications.push({
            type: 'due',
            message: `La tâche "${task.title}" est à échéance !`,
            taskId: task.id
          })
        }
      }
      if (task.progress !== undefined && task.progress >= 90 && !task.completed) {
        newNotifications.push({
          type: 'progress',
          message: `L'objectif "${task.title}" a atteint ${task.progress}% !`,
          taskId: task.id
        })
      }
    })
    setNotifications(newNotifications)
  }, [tasks])

  const handleMarkDone = async (id) => {
    try {
      await taskService.updateTask(id, { completed: true })
      setTasks(tasks => tasks.map(t => t.id === id ? { ...t, completed: true } : t))
      toast.success('Tâche marquée comme terminée !')
    } catch (e) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const handleAddTask = async () => {
    if (!newTask.title || !newTask.dueDate) return
    try {
      const payload = {
        ...newTask,
        due_date: newTask.dueDate,
      }
      delete payload.dueDate
      const res = await taskService.addTask(payload)
      const task = res.data || res // selon la structure API
      setTasks(tasks => [...tasks, task])
      setIsAddOpen(false)
      setNewTask({ title: '', description: '', dueDate: '', priority: 'Moyenne' })
      toast.success('Tâche ajoutée !')
    } catch (e) {
      toast.error('Erreur lors de l\'ajout de la tâche')
    }
  }

  const handleDeleteTask = async (id) => {
    try {
      await taskService.deleteTask(id)
      setTasks(tasks => tasks.filter(t => t.id !== id))
      toast.success('Tâche supprimée !')
    } catch (e) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const openEditModal = (task) => {
    setEditTask({
      ...task,
      dueDate: task.due_date || task.dueDate || '',
    })
    setIsEditOpen(true)
  }

  const handleEditTask = async () => {
    if (!editTask.title || !editTask.dueDate) return
    try {
      const payload = {
        ...editTask,
        due_date: editTask.dueDate,
      }
      delete payload.dueDate
      const res = await taskService.updateTask(editTask.id, payload)
      const updated = res.data || res
      setTasks(tasks => tasks.map(t => t.id === updated.id ? { ...t, ...updated } : t))
      setIsEditOpen(false)
      setEditTask(null)
      toast.success('Tâche modifiée !')
    } catch (e) {
      toast.error('Erreur lors de la modification')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-eco-bg dark:bg-eco-bg-dark flex items-center justify-center">
        <span className="relative flex items-center justify-center h-20 w-20">
          <motion.span
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
            className="absolute inline-block h-20 w-20 rounded-full border-2 border-t-4 border-eco-leaf/80 border-t-eco-earth/80 dark:border-eco-leaf-dark/60 dark:border-t-eco-earth-dark/80 shadow-lg"
            style={{ borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent' }}
          />
          <motion.span
            initial={{ rotate: 360 }}
            animate={{ rotate: 0 }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
            className="absolute inline-block h-14 w-14 rounded-full border-2 border-b-4 border-eco-sky/80 border-b-eco-leaf/80 dark:border-eco-sky-dark/60 dark:border-b-eco-leaf-dark/80 shadow"
            style={{ borderTopColor: 'transparent', borderRightColor: 'transparent', borderLeftColor: 'transparent' }}
          />
        </span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-eco-bg dark:bg-eco-bg-dark flex flex-col items-center justify-center">
        <span className="relative flex items-center justify-center h-20 w-20 mb-8">
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.1, 1], opacity: 1 }}
            transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
            className="absolute inline-block h-20 w-20 rounded-full border-2 border-red-400/30 border-t-red-500/80 shadow-lg"
            style={{ borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent' }}
          />
          <svg className="h-10 w-10 text-red-500 z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" />
          </svg>
        </span>
        <div className="text-center">
          <div className="text-xl font-display font-semibold text-red-500 mb-2">Erreur de chargement</div>
          <div className="text-eco-muted dark:text-eco-muted-dark max-w-md mx-auto">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <Layout user={user} notifications={notifications}>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark">Tâches du jour</h1>
        <button className="flex items-center gap-2 px-5 py-2 rounded-lg bg-eco-leaf dark:bg-eco-leaf-dark text-white font-semibold shadow hover:bg-eco-leaf/90 dark:hover:bg-eco-leaf-dark/90 transition">
          <ArrowPathIcon className="h-5 w-5" /> Rafraîchir
        </button>
      </div>
      <div className="flex items-center gap-4 mb-6">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={`px-4 py-2 rounded-full font-medium transition border ${filter === f.key ? 'bg-eco-leaf text-white border-eco-leaf' : 'bg-transparent text-eco-leaf dark:text-eco-leaf-dark border-eco-leaf/30 dark:border-eco-leaf-dark/30 hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10'}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="space-y-6">
        {paginatedTasks.length === 0 && (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-eco-surface/80 dark:bg-eco-surface-dark/80 rounded-2xl shadow-lg border border-eco-leaf/20 dark:border-eco-leaf-dark/20 p-12 flex flex-col items-center justify-center"
          >
            <div className="text-6xl mb-4">📝</div>
            <p className="text-eco-muted dark:text-eco-muted-dark text-lg">
              Aucune tâche à afficher pour ce filtre.
            </p>
          </motion.div>
        )}
        {paginatedTasks.map((task) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            layout
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className={`relative flex items-center gap-6 bg-white dark:bg-eco-surface-dark rounded-2xl shadow-lg border-l-8 p-6 mb-4 transition-all duration-300 group
              ${task.type === 'evenement' ? 'border-blue-400' : task.completed ? 'border-eco-leaf/80 opacity-60' : task.priority === 'Haute' ? 'border-red-400' : task.priority === 'Moyenne' ? 'border-yellow-400' : 'border-eco-leaf'}`}
          >
            <span className="flex-shrink-0">
              {task.type === 'evenement' ? (
                <span className="flex items-center gap-1">
                  <CalendarIcon className="h-7 w-7 text-blue-400" title="Événement" />
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold border bg-blue-100 text-blue-700 border-blue-400">Événement</span>
                </span>
              ) : (
                <button
                  className={`h-7 w-7 rounded-full border-2 flex items-center justify-center transition-all duration-200
                    ${task.completed ? 'bg-eco-leaf border-eco-leaf' : 'bg-white border-eco-leaf dark:bg-eco-surface-dark dark:border-eco-leaf-dark hover:bg-eco-leaf/10'}`}
                  title={task.completed ? 'Tâche complétée' : 'Marquer comme complétée'}
                  onClick={() => !task.completed && handleMarkDone(task.id)}
                >
                  {task.completed ? (
                    <CheckCircleIcon className="h-6 w-6 text-eco-leaf" />
                  ) : (
                    <span className="block h-3 w-3 rounded-full bg-eco-leaf/40 group-hover:bg-eco-leaf" />
                  )}
                </button>
              )}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg font-semibold font-display truncate text-eco-leaf dark:text-eco-leaf-dark">
                  {task.title}
                </span>
                {task.type === 'tache' && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold border ${PRIORITY_COLORS[task.priority]}`}>{task.priority}</span>
                )}
                {task.type === 'evenement' && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold border bg-blue-100 text-blue-700 border-blue-400">Événement</span>
                )}
              </div>
              <div className="text-sm text-eco-muted dark:text-eco-muted-dark flex items-center gap-2">
                <span>Échéance :</span>
                <span className="font-medium">{task.due_date || task.dueDate}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {task.type === 'tache' && !task.completed && (
                <button
                  className="p-2 rounded-lg hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition"
                  title="Marquer comme terminé"
                  onClick={() => handleMarkDone(task.id)}
                >
                  <CheckCircleIcon className="h-5 w-5 text-eco-leaf dark:text-eco-leaf-dark" />
                </button>
              )}
              <button className="p-2 rounded-lg hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition" title="Modifier" onClick={() => openEditModal(task)}>
                <PencilSquareIcon className="h-5 w-5 text-eco-leaf dark:text-eco-leaf-dark" />
              </button>
              <button className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition" title="Supprimer" onClick={() => handleDeleteTask(task.id)}>
                <TrashIcon className="h-5 w-5 text-red-500" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      {/* Pagination premium */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8 select-none">
          <button onClick={() => goToPage(page - 1)} disabled={page === 1} className={`px-3 py-1 rounded-lg font-bold text-eco-leaf dark:text-eco-leaf-dark border border-eco-leaf/30 dark:border-eco-leaf-dark/30 bg-white dark:bg-eco-surface-dark shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed`}>&lt;</button>
          {[...Array(totalPages)].map((_, i) => (
            <button key={i} onClick={() => goToPage(i + 1)} className={`px-3 py-1 rounded-lg font-bold border ${page === i + 1 ? 'bg-eco-leaf text-white dark:bg-eco-leaf-dark' : 'bg-white dark:bg-eco-surface-dark text-eco-leaf dark:text-eco-leaf-dark border-eco-leaf/30 dark:border-eco-leaf-dark/30'} shadow-sm transition`}>{i + 1}</button>
          ))}
          <button onClick={() => goToPage(page + 1)} disabled={page === totalPages} className={`px-3 py-1 rounded-lg font-bold text-eco-leaf dark:text-eco-leaf-dark border border-eco-leaf/30 dark:border-eco-leaf-dark/30 bg-white dark:bg-eco-surface-dark shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed`}>&gt;</button>
        </div>
      )}
      <div className="fixed bottom-10 right-10 z-20">
        <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-eco-earth dark:bg-eco-earth-dark text-white font-bold shadow-lg hover:bg-eco-earth/90 dark:hover:bg-eco-earth-dark/90 transition text-lg" onClick={() => setIsAddOpen(true)}>
          <PlusCircleIcon className="h-6 w-6" /> Ajouter une tâche
        </button>
      </div>
      <Transition appear show={isAddOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[100]" onClose={setIsAddOpen}>
          <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="relative z-[100] bg-white dark:bg-[#181f1b] rounded-3xl shadow-2xl max-w-md w-full p-8 border border-eco-leaf/30 dark:border-eco-leaf-dark/60">
                <Dialog.Title className="text-2xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-6 drop-shadow">Nouvelle tâche</Dialog.Title>
                <form onSubmit={e => { e.preventDefault(); handleAddTask() }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Titre *</label>
                    <input type="text" className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newTask.title} onChange={e => setNewTask(t => ({ ...t, title: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Description</label>
                    <textarea className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newTask.description} onChange={e => setNewTask(t => ({ ...t, description: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Date limite *</label>
                    <input type="date" className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newTask.dueDate} onChange={e => setNewTask(t => ({ ...t, dueDate: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Priorité</label>
                    <select className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newTask.priority} onChange={e => setNewTask(t => ({ ...t, priority: e.target.value }))}>
                      <option value="Haute">Haute</option>
                      <option value="Moyenne">Moyenne</option>
                      <option value="Basse">Basse</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 mt-6">
                    <button type="button" className="px-4 py-2 rounded-xl bg-eco-muted/20 dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark font-medium hover:bg-eco-muted/40 dark:hover:bg-eco-leaf-dark/10 border border-transparent dark:border-eco-leaf-dark/20 transition" onClick={() => setIsAddOpen(false)}>Annuler</button>
                    <button type="submit" className="px-6 py-2 rounded-xl bg-eco-leaf dark:bg-eco-leaf-dark text-white font-bold shadow hover:bg-eco-leaf/90 dark:hover:bg-eco-leaf-dark/90 transition border border-eco-leaf/40 dark:border-eco-leaf-dark/40">Ajouter</button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
      <Transition appear show={isEditOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[100]" onClose={setIsEditOpen}>
          <div className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="relative z-[100] bg-white dark:bg-[#181f1b] rounded-3xl shadow-2xl max-w-md w-full p-8 border border-eco-leaf/30 dark:border-eco-leaf-dark/60">
                <Dialog.Title className="text-2xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-6 drop-shadow">Modifier la tâche</Dialog.Title>
                <form onSubmit={e => { e.preventDefault(); handleEditTask() }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Titre *</label>
                    <input type="text" className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editTask?.title || ''} onChange={e => setEditTask(t => ({ ...t, title: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Description</label>
                    <textarea className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editTask?.description || ''} onChange={e => setEditTask(t => ({ ...t, description: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Date limite *</label>
                    <input type="date" className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editTask?.dueDate || ''} onChange={e => setEditTask(t => ({ ...t, dueDate: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Priorité</label>
                    <select className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editTask?.priority || 'Moyenne'} onChange={e => setEditTask(t => ({ ...t, priority: e.target.value }))}>
                      <option value="Haute">Haute</option>
                      <option value="Moyenne">Moyenne</option>
                      <option value="Basse">Basse</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 mt-6">
                    <button type="button" className="px-4 py-2 rounded-xl bg-eco-muted/20 dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark font-medium hover:bg-eco-muted/40 dark:hover:bg-eco-leaf-dark/10 border border-transparent dark:border-eco-leaf-dark/20 transition" onClick={() => setIsEditOpen(false)}>Annuler</button>
                    <button type="submit" className="px-6 py-2 rounded-xl bg-eco-leaf dark:bg-eco-leaf-dark text-white font-bold shadow hover:bg-eco-leaf/90 dark:hover:bg-eco-leaf-dark/90 transition border border-eco-leaf/40 dark:border-eco-leaf-dark/40">Enregistrer</button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
    </Layout>
  )
} 