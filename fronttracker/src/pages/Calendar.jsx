import { useState, useEffect, Fragment } from 'react'
import Layout from '@/components/Layout'
import authService from '@/services/authService'
import taskService from '@/services/taskService'
import { motion } from 'framer-motion'
import { Dialog, Transition } from '@headlessui/react'
import { CheckCircleIcon, PencilSquareIcon, TrashIcon, PlusCircleIcon, CalendarIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
]

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function formatDate(date) {
  // yyyy-mm-dd
  return date.toISOString().slice(0, 10)
}

export default function CalendarPage() {
  const today = new Date()
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [addType, setAddType] = useState('tache')
  const [newItem, setNewItem] = useState({ title: '', description: '', dueDate: '', priority: 'Moyenne', type: 'tache' })
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const fetchUserAndTasks = async () => {
      try {
        const response = await authService.getCurrentUser()
        setUser(response)
        const tasksRes = await taskService.getTasks()
        setTasks(Array.isArray(tasksRes) ? tasksRes : tasksRes.data || [])
      } catch (e) {
        setError('Impossible de charger vos tâches/calendrier.')
      } finally {
        setLoading(false)
      }
    }
    fetchUserAndTasks()
  }, [])

  useEffect(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const notifs = []
    tasks.forEach(item => {
      if (!item.completed && item.due_date) {
        const dueDate = new Date(item.due_date)
        dueDate.setHours(0, 0, 0, 0)
        if (dueDate.getTime() === today.getTime()) {
          notifs.push({
            type: item.type,
            message: item.type === 'evenement'
              ? `Événement aujourd'hui : "${item.title}"`
              : `Tâche à faire aujourd'hui : "${item.title}"`,
            id: item.id
          })
        }
      }
    })
    setNotifications(notifs)
  }, [tasks])

  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay() // 0=dimanche
  const days = []
  for (let i = 0; i < firstDayOfWeek; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)

  // Regrouper les tâches par date (yyyy-mm-dd)
  const tasksByDate = {}
  tasks.forEach(task => {
    const date = task.due_date || task.dueDate
    if (!date) return
    if (!tasksByDate[date]) tasksByDate[date] = []
    tasksByDate[date].push(task)
  })

  const goToPrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(y => y - 1)
    } else {
      setCurrentMonth(m => m - 1)
    }
  }
  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(y => y + 1)
    } else {
      setCurrentMonth(m => m + 1)
    }
  }

  // Actions rapides
  const handleMarkDone = async (id) => {
    try {
      await taskService.updateTask(id, { completed: true })
      setTasks(tasks => tasks.map(t => t.id === id ? { ...t, completed: true } : t))
      toast.success('Tâche marquée comme terminée !')
    } catch (e) {
      toast.error('Erreur lors de la mise à jour')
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
  // Ajout rapide
  const handleAddItem = async () => {
    if (!newItem.title || !selectedDate) return
    try {
      const payload = {
        ...newItem,
        due_date: selectedDate,
        type: addType,
      }
      const res = await taskService.addTask(payload)
      const item = res.data || res
      setTasks(tasks => [...tasks, item])
      setIsAddOpen(false)
      setNewItem({ title: '', description: '', dueDate: '', priority: 'Moyenne', type: 'tache' })
      setAddType('tache')
      toast.success(addType === 'evenement' ? 'Événement ajouté !' : 'Tâche ajoutée !')
    } catch (e) {
      toast.error('Erreur lors de l\'ajout')
    }
  }

  // Edition
  const openEditModal = (item) => {
    setEditItem({
      ...item,
      dueDate: item.due_date || item.dueDate || selectedDate,
      type: item.type || 'tache',
    })
    setIsEditOpen(true)
  }
  const handleEditItem = async () => {
    if (!editItem.title || !editItem.dueDate) return
    try {
      const payload = {
        ...editItem,
        due_date: editItem.dueDate,
      }
      delete payload.dueDate
      const res = await taskService.updateTask(editItem.id, payload)
      const updated = res.data || res
      setTasks(tasks => tasks.map(t => t.id === updated.id ? { ...t, ...updated } : t))
      setIsEditOpen(false)
      setEditItem(null)
      toast.success(editItem.type === 'evenement' ? 'Événement modifié !' : 'Tâche modifiée !')
    } catch (e) {
      toast.error('Erreur lors de la modification')
    }
  }

  if (loading) {
    return (
      <Layout user={user}>
        <div className="flex flex-col items-center justify-center py-32">
          <motion.span
            initial={{ rotate: 0 }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
            className="inline-block h-20 w-20 rounded-full border-4 border-eco-leaf/80 border-t-eco-earth/80 dark:border-eco-leaf-dark/60 dark:border-t-eco-earth-dark/80 shadow-lg mb-6"
            style={{ borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent' }}
          />
          <div className="text-eco-muted dark:text-eco-muted-dark text-lg font-semibold tracking-wide animate-pulse">Chargement du calendrier…</div>
        </div>
      </Layout>
    )
  }
  if (error) {
    return <Layout user={user}><div className="text-center py-20 text-red-500">{error}</div></Layout>
  }

  return (
    <Layout user={user} notifications={notifications}>
      <div className="max-w-4xl mx-auto py-8">
        <div className="flex items-center justify-between mb-8">
          <button onClick={goToPrevMonth} className="px-4 py-2 rounded-lg bg-eco-leaf/10 dark:bg-eco-leaf-dark/10 text-eco-leaf dark:text-eco-leaf-dark font-bold">&lt;</button>
          <h1 className="text-3xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark">
            {MONTHS[currentMonth]} {currentYear}
          </h1>
          <button onClick={goToNextMonth} className="px-4 py-2 rounded-lg bg-eco-leaf/10 dark:bg-eco-leaf-dark/10 text-eco-leaf dark:text-eco-leaf-dark font-bold">&gt;</button>
        </div>
        <div className="grid grid-cols-7 gap-2 bg-eco-surface dark:bg-eco-surface-dark rounded-2xl p-4 shadow-lg">
          {["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"].map(day => (
            <div key={day} className="text-center font-bold text-eco-muted dark:text-eco-muted-dark mb-2">{day}</div>
          ))}
          {days.map((d, i) => {
            if (!d) return <div key={i} className="bg-transparent" />
            const dateStr = formatDate(new Date(currentYear, currentMonth, d))
            const dayItems = (tasksByDate[dateStr] || []).filter(item => !item.completed)
            return (
              <div
                key={i}
                className={`aspect-square flex flex-col items-center justify-center rounded-xl transition-all duration-200
                  bg-white dark:bg-eco-bg-dark text-eco-leaf dark:text-eco-leaf-dark font-semibold shadow-sm hover:ring-2 hover:ring-eco-leaf/40 cursor-pointer relative`}
                onClick={() => { setSelectedDate(dateStr); setIsModalOpen(true); }}
              >
                <span>{d}</span>
                {dayItems.length > 0 && (
                  <span className="absolute top-2 right-2 bg-eco-leaf dark:bg-eco-leaf-dark text-white text-xs rounded-full px-2 py-0.5 font-bold shadow">
                    {dayItems.length}
                  </span>
                )}
                {/* Ajout rapide */}
                <button
                  className="absolute bottom-2 left-2 p-1 rounded-full bg-eco-leaf/10 dark:bg-eco-leaf-dark/10 hover:bg-eco-leaf/20 dark:hover:bg-eco-leaf-dark/20 text-eco-leaf dark:text-eco-leaf-dark"
                  title="Ajouter une tâche ou un événement à cette date"
                  onClick={e => { e.stopPropagation(); setSelectedDate(dateStr); setIsAddOpen(true); }}
                >
                  <PlusCircleIcon className="h-5 w-5" />
                </button>
              </div>
            )
          })}
        </div>
      </div>
      {/* Modal premium pour la liste des tâches/événements du jour */}
      <Transition appear show={isModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[100]" onClose={() => setIsModalOpen(false)}>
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
                <Dialog.Title className="text-2xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-6 drop-shadow">
                  {selectedDate ? `Tâches & événements du ${selectedDate}` : 'Détail du jour'}
                </Dialog.Title>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                  {(tasksByDate[selectedDate] || []).length === 0 ? (
                    <div className="text-eco-muted dark:text-eco-muted-dark text-center py-8">Aucune tâche ou événement pour ce jour.</div>
                  ) : (
                    tasksByDate[selectedDate].map(item => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        layout
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        className={`flex items-center gap-4 bg-eco-surface dark:bg-eco-surface-dark rounded-xl shadow border-l-4 p-4 group
                          ${item.type === 'evenement' ? 'border-blue-400' : item.completed ? 'border-eco-leaf/80 opacity-60' : item.priority === 'Haute' ? 'border-red-400' : item.priority === 'Moyenne' ? 'border-yellow-400' : 'border-eco-leaf'}`}
                      >
                        <span className="flex-shrink-0">
                          {item.type === 'evenement' ? (
                            <span className="flex-shrink-0 flex items-center gap-1">
                              <CalendarIcon className="h-7 w-7 text-blue-400" title="Événement" />
                              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold border bg-blue-100 text-blue-700 border-blue-400">Événement</span>
                            </span>
                          ) : (
                            <button
                              className={`h-7 w-7 rounded-full border-2 flex items-center justify-center transition-all duration-200
                                ${item.completed ? 'bg-eco-leaf border-eco-leaf' : 'bg-white border-eco-leaf dark:bg-eco-surface-dark dark:border-eco-leaf-dark hover:bg-eco-leaf/10'}`}
                              title={item.completed ? 'Tâche complétée' : 'Marquer comme complétée'}
                              onClick={() => !item.completed && handleMarkDone(item.id)}
                            >
                              {item.completed ? (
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
                              {item.title}
                            </span>
                            {item.type === 'tache' && (
                              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold border ${item.priority === 'Haute' ? 'bg-red-500/10 text-red-600 border-red-400' : item.priority === 'Moyenne' ? 'bg-yellow-400/10 text-yellow-700 border-yellow-400' : 'bg-eco-leaf/10 text-eco-leaf border-eco-leaf'}`}>{item.priority}</span>
                            )}
                            {item.type === 'evenement' && (
                              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold border bg-blue-100 text-blue-700 border-blue-400">Événement</span>
                            )}
                          </div>
                          <div className="text-sm text-eco-muted dark:text-eco-muted-dark flex items-center gap-2">
                            <span>Échéance :</span>
                            <span className="font-medium">{item.due_date || item.dueDate}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.type === 'tache' && !item.completed && (
                            <button
                              className="p-2 rounded-lg hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition"
                              title="Marquer comme terminé"
                              onClick={() => handleMarkDone(item.id)}
                            >
                              <CheckCircleIcon className="h-5 w-5 text-eco-leaf dark:text-eco-leaf-dark" />
                            </button>
                          )}
                          <button className="p-2 rounded-lg hover:bg-eco-leaf/10 dark:hover:bg-eco-leaf-dark/10 transition" title="Modifier" onClick={() => openEditModal(item)}>
                            <PencilSquareIcon className="h-5 w-5 text-eco-leaf dark:text-eco-leaf-dark" />
                          </button>
                          <button className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition" title="Supprimer" onClick={() => handleDeleteTask(item.id)}>
                            <TrashIcon className="h-5 w-5 text-red-500" />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
                <div className="mt-8 flex justify-end">
                  <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-eco-earth dark:bg-eco-earth-dark text-white font-bold shadow-lg hover:bg-eco-earth/90 dark:hover:bg-eco-earth-dark/90 transition text-lg" onClick={() => setIsAddOpen(true)}>
                    <PlusCircleIcon className="h-6 w-6" /> Ajouter une tâche ou un événement
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
      {/* Modal ajout rapide */}
      <Transition appear show={isAddOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[101]" onClose={setIsAddOpen}>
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
              <Dialog.Panel className="relative z-[101] bg-white dark:bg-[#181f1b] rounded-3xl shadow-2xl max-w-md w-full p-8 border border-eco-leaf/30 dark:border-eco-leaf-dark/60">
                <Dialog.Title className="text-2xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-6 drop-shadow">Ajouter un {addType === 'evenement' ? 'événement' : 'tâche'}</Dialog.Title>
                <form onSubmit={e => { e.preventDefault(); handleAddItem() }} className="space-y-4">
                  <div className="flex gap-4 mb-2">
                    <button type="button" onClick={() => setAddType('tache')} className={`flex-1 px-4 py-2 rounded-lg font-bold border ${addType === 'tache' ? 'bg-eco-leaf text-white dark:bg-eco-leaf-dark' : 'bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark border-eco-leaf/30 dark:border-eco-leaf-dark/30'} transition`}>Tâche</button>
                    <button type="button" onClick={() => setAddType('evenement')} className={`flex-1 px-4 py-2 rounded-lg font-bold border ${addType === 'evenement' ? 'bg-eco-leaf text-white dark:bg-eco-leaf-dark' : 'bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark border-eco-leaf/30 dark:border-eco-leaf-dark/30'} transition`}>Événement</button>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Titre *</label>
                    <input type="text" className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newItem.title} onChange={e => setNewItem(t => ({ ...t, title: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Description</label>
                    <textarea className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newItem.description} onChange={e => setNewItem(t => ({ ...t, description: e.target.value }))} />
                  </div>
                  {addType === 'tache' && (
                    <div>
                      <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Priorité</label>
                      <select className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={newItem.priority} onChange={e => setNewItem(t => ({ ...t, priority: e.target.value }))}>
                        <option value="Haute">Haute</option>
                        <option value="Moyenne">Moyenne</option>
                        <option value="Basse">Basse</option>
                      </select>
                    </div>
                  )}
                  <div className="mt-6 flex justify-end">
                    <button type="submit" className="px-6 py-2 rounded-lg bg-eco-leaf dark:bg-eco-leaf-dark text-white font-bold shadow hover:bg-eco-leaf/90 dark:hover:bg-eco-leaf-dark/90 transition">Ajouter</button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>
      {/* Modal édition premium */}
      <Transition appear show={isEditOpen} as={Fragment}>
        <Dialog as="div" className="relative z-[102]" onClose={setIsEditOpen}>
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
              <Dialog.Panel className="relative z-[102] bg-white dark:bg-[#181f1b] rounded-3xl shadow-2xl max-w-md w-full p-8 border border-eco-leaf/30 dark:border-eco-leaf-dark/60">
                <Dialog.Title className="text-2xl font-bold font-display text-eco-leaf dark:text-eco-leaf-dark mb-6 drop-shadow">Modifier {editItem?.type === 'evenement' ? 'l\'événement' : 'la tâche'}</Dialog.Title>
                <form onSubmit={e => { e.preventDefault(); handleEditItem() }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Titre *</label>
                    <input type="text" className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editItem?.title || ''} onChange={e => setEditItem(t => ({ ...t, title: e.target.value }))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Description</label>
                    <textarea className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editItem?.description || ''} onChange={e => setEditItem(t => ({ ...t, description: e.target.value }))} />
                  </div>
                  {editItem?.type === 'tache' && (
                    <div>
                      <label className="block text-sm font-semibold mb-1 text-eco-leaf dark:text-eco-leaf-dark/90">Priorité</label>
                      <select className="w-full rounded-xl border border-eco-leaf/30 dark:border-eco-leaf-dark/40 px-3 py-2 bg-white dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark focus:outline-none focus:ring-2 focus:ring-eco-leaf dark:focus:ring-eco-leaf-dark transition" value={editItem?.priority || 'Moyenne'} onChange={e => setEditItem(t => ({ ...t, priority: e.target.value }))}>
                        <option value="Haute">Haute</option>
                        <option value="Moyenne">Moyenne</option>
                        <option value="Basse">Basse</option>
                      </select>
                    </div>
                  )}
                  <div className="mt-6 flex justify-end gap-2">
                    <button type="button" className="px-6 py-2 rounded-lg bg-eco-muted/20 dark:bg-[#232b25] text-eco-leaf dark:text-eco-leaf-dark font-medium hover:bg-eco-muted/40 dark:hover:bg-eco-leaf-dark/10 border border-transparent" onClick={() => setIsEditOpen(false)}>Annuler</button>
                    <button type="submit" className="px-6 py-2 rounded-lg bg-eco-leaf dark:bg-eco-leaf-dark text-white font-bold shadow hover:bg-eco-leaf/90 dark:hover:bg-eco-leaf-dark/90 transition">Enregistrer</button>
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