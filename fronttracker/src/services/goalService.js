import authService from './authService'

const API_BASE_URL = 'http://localhost:8000/api'

const goalService = {
  async getGoals() {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      headers: authService.getAuthHeaders(),
    })
    if (!response.ok) throw new Error('Erreur lors du chargement des objectifs')
    return await response.json()
  },

  async getGoal(id) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
      headers: authService.getAuthHeaders(),
    })
    if (!response.ok) throw new Error('Erreur lors du chargement de l\'objectif')
    return await response.json()
  },

  async addGoal(goal) {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(goal),
    })
    if (!response.ok) throw new Error('Erreur lors de l\'ajout de l\'objectif')
    const result = await response.json()
    return result
  },

  async updateGoal(id, goal) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
      method: 'PUT',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify(goal),
    })
    if (!response.ok) throw new Error('Erreur lors de la mise à jour de l\'objectif')
    const result = await response.json()
    return result
  },

  async deleteGoal(id) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
      method: 'DELETE',
      headers: authService.getAuthHeaders(),
    })
    if (!response.ok) throw new Error('Erreur lors de la suppression de l\'objectif')
    return await response.json()
  },

  async attachTask(goalId, taskId) {
    const response = await fetch(`${API_BASE_URL}/goals/${goalId}/attach-task`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify({ task_id: taskId }),
    })
    if (!response.ok) throw new Error('Erreur lors de l\'attachement de la tâche')
    return await response.json()
  },

  async detachTask(goalId, taskId) {
    const response = await fetch(`${API_BASE_URL}/goals/${goalId}/detach-task`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify({ task_id: taskId }),
    })
    if (!response.ok) throw new Error('Erreur lors du détachement de la tâche')
    return await response.json()
  },

  async suggestTasks(objective) {
    const response = await fetch(`${API_BASE_URL}/goals/suggest-tasks`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify({ objective }),
    })
    if (!response.ok) throw new Error('Erreur lors de la génération de suggestions')
    return await response.json()
  }
}

export default goalService