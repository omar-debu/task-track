import React, { useState } from 'react';
import SmartSuggestions from '../components/SmartSuggestions';
import Layout from '../components/Layout';

const Suggestions = () => {
    const [selectedSuggestion, setSelectedSuggestion] = useState(null);

    const handleSuggestionSelect = (suggestion) => {
        setSelectedSuggestion(suggestion);
        // Ici on pourrait rediriger vers la page de création d'objectif
        // ou ouvrir un modal pour confirmer la création
        console.log('Suggestion sélectionnée:', suggestion);
        
        // Exemple d'utilisation : redirection vers la page des objectifs
        // navigate('/objectives', { state: { suggestion } });
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <SmartSuggestions onSuggestionSelect={handleSuggestionSelect} />
                
                {/* Modal de confirmation (optionnel) */}
                {selectedSuggestion && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                                Suggestion sélectionnée
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                {selectedSuggestion.text}
                            </p>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setSelectedSuggestion(null)}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={() => {
                                        // Logique pour créer l'objectif
                                        setSelectedSuggestion(null);
                                    }}
                                    className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                                >
                                    Créer l'objectif
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Suggestions; 