const API_BASE_URL = 'http://localhost:8000/api';

export const suggestionService = {
    /**
     * Récupère les suggestions intelligentes pour un objectif donné
     * @param {string} goal - L'objectif de l'utilisateur
     * @returns {Promise<Array>} - Liste des suggestions pertinentes
     */
    async getSuggestions(goal) {
        try {
            const response = await fetch(`${API_BASE_URL}/suggestions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ goal }),
            });

            if (!response.ok) {
                throw new Error('Erreur lors de la récupération des suggestions');
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Erreur suggestionService:', error);
            throw error;
        }
    },

    /**
     * Formate les suggestions pour l'affichage
     * @param {Array} suggestions - Suggestions brutes de l'API
     * @returns {Array} - Suggestions formatées
     */
    formatSuggestions(suggestions) {
        return suggestions.map(suggestion => ({
            id: suggestion.id,
            text: suggestion.suggestion_text,
            category: suggestion.category,
            difficulty: suggestion.difficulty,
            score: suggestion.score,
            keywords: suggestion.keywords.split(',').map(k => k.trim()),
        }));
    }
}; 