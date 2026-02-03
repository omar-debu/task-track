import React, { useState, useEffect } from 'react';
import { suggestionService } from '../services/suggestionService';
import SuggestionCard from './SuggestionCard';

const SmartSuggestions = ({ onSuggestionSelect }) => {
    const [goal, setGoal] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasSearched, setHasSearched] = useState(false);

    const handleGoalChange = (e) => {
        setGoal(e.target.value);
        setError(null);
    };

    const handleSearch = async () => {
        if (!goal.trim()) {
            setError('Veuillez saisir un objectif');
            return;
        }

        setIsLoading(true);
        setError(null);
        setHasSearched(true);

        try {
            const rawSuggestions = await suggestionService.getSuggestions(goal.trim());
            const formattedSuggestions = suggestionService.formatSuggestions(rawSuggestions);
            setSuggestions(formattedSuggestions);
        } catch (err) {
            setError('Erreur lors de la récupération des suggestions. Veuillez réessayer.');
            console.error('Erreur suggestions:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const handleSuggestionSelect = (suggestion) => {
        if (onSuggestionSelect) {
            onSuggestionSelect(suggestion);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                    Suggestions Intelligentes
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                    Décrivez votre objectif et obtenez des suggestions personnalisées
                </p>
            </div>

            {/* Search Input */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-8">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label htmlFor="goal" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Votre objectif
                        </label>
                        <input
                            type="text"
                            id="goal"
                            value={goal}
                            onChange={handleGoalChange}
                            onKeyPress={handleKeyPress}
                            placeholder="Ex: Mieux dormir, Apprendre l'anglais, Être plus productif..."
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={handleSearch}
                            disabled={isLoading}
                            className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Recherche...</span>
                                </>
                            ) : (
                                <>
                                    <span>🔍</span>
                                    <span>Rechercher</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
                
                {error && (
                    <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}
            </div>

            {/* Suggestions Results */}
            {hasSearched && (
                <div>
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map((i) => (
                                <SuggestionCard key={i} isLoading={true} />
                            ))}
                        </div>
                    ) : suggestions.length > 0 ? (
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                                Suggestions trouvées ({suggestions.length})
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {suggestions.map((suggestion) => (
                                    <SuggestionCard
                                        key={suggestion.id}
                                        suggestion={suggestion}
                                        onSelect={handleSuggestionSelect}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">🤔</div>
                            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                                Aucune suggestion trouvée
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Essayez de reformuler votre objectif ou d'utiliser des mots-clés différents.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Tips */}
            {!hasSearched && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
                    <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
                        💡 Conseils pour de meilleures suggestions
                    </h3>
                    <ul className="space-y-2 text-blue-800 dark:text-blue-200">
                        <li>• Soyez spécifique : "Apprendre l'anglais" plutôt que "Étudier"</li>
                        <li>• Mentionnez votre domaine : "Sport", "Productivité", "Santé"</li>
                        <li>• Décrivez votre objectif en quelques mots clés</li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default SmartSuggestions; 