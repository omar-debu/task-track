import React from 'react';

const SuggestionCard = ({ suggestion, onSelect, isLoading = false }) => {
    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'facile': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'moyen': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'difficile': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        }
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'santé': return '🏃‍♂️';
            case 'productivité': return '⚡';
            case 'apprentissage': return '📚';
            default: return '🎯';
        }
    };

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 animate-pulse">
                <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
                </div>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 cursor-pointer group">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getCategoryIcon(suggestion.category)}</span>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400 capitalize">
                        {suggestion.category}
                    </span>
                </div>
                <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(suggestion.difficulty)}`}>
                        {suggestion.difficulty}
                    </span>
                    <div className="flex items-center space-x-1">
                        <span className="text-yellow-500">⭐</span>
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {suggestion.score}
                        </span>
                    </div>
                </div>
            </div>
            
            <p className="text-gray-800 dark:text-gray-200 text-lg font-medium mb-4 leading-relaxed">
                {suggestion.text}
            </p>
            
            <div className="flex flex-wrap gap-2 mb-4">
                {suggestion.keywords.slice(0, 3).map((keyword, index) => (
                    <span 
                        key={index}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full"
                    >
                        {keyword}
                    </span>
                ))}
            </div>
            
            <button
                onClick={() => onSelect(suggestion)}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform group-hover:scale-105"
            >
                Utiliser cette suggestion
            </button>
        </div>
    );
};

export default SuggestionCard; 