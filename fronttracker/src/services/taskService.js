import authService from './authService'

const API_BASE_URL = 'http://localhost:8000/api'

const taskService = {
  async getTasks(params = {}) {
    const queryString = new URLSearchParams(params).toString()
    const url = queryString ? `${API_BASE_URL}/tasks?${queryString}` : `${API_BASE_URL}/tasks`
    
    const response = await fetch(url, {
      headers: authService.getAuthHeaders(),
    })
    if (!response.ok) throw new Error('Erreur lors du chargement des tâches')
    const data = await response.json()
    console.log('Tasks loaded:', data) // Debug
    return data
  },
  async addTask(task) {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(task),
    })
    if (!response.ok) throw new Error('Erreur lors de l\'ajout de la tâche')
    const result = await response.json()
    return result.data || result
  },
  async updateTask(id, updates) {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(updates),
    })
    if (!response.ok) throw new Error('Erreur lors de la mise à jour de la tâche')
    const result = await response.json()
    return result.data || result
  },
  async deleteTask(id) {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: authService.getAuthHeaders(),
    })
    if (!response.ok) throw new Error('Erreur lors de la suppression de la tâche')
    return await response.json()
  },
  async reorderTasks(ids) {
    const response = await fetch(`${API_BASE_URL}/tasks/reorder`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify({ ids }),
    })
    if (!response.ok) throw new Error('Erreur lors de la sauvegarde de l\'ordre')
    return await response.json()
  },
  async completeTask(id) {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}/complete`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
    })
    if (!response.ok) throw new Error('Erreur lors de la completion de la tâche')
    return await response.json()
  },
}

export default taskService 