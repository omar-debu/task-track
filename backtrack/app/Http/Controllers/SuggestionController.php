<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Suggestion;

class SuggestionController extends Controller
{
    /**
     * Retourne les suggestions pertinentes pour un objectif donné.
     */
    public function suggest(Request $request)
    {
        $goal = $request->input('goal');
        if (!$goal) {
            return response()->json(['error' => 'Aucun objectif fourni'], 400);
        }

        // Recherche intelligente : matching mots-clés et catégorie
        $query = Suggestion::query();

        // Recherche par mots-clés (simples)
        $keywords = preg_split('/\s+/', strtolower($goal));
        $query->where(function($q) use ($keywords) {
            foreach ($keywords as $word) {
                $q->orWhere('keywords', 'like', "%$word%")
                  ->orWhere('category', 'like', "%$word%")
                  ->orWhere('suggestion_text', 'like', "%$word%") ;
            }
        });

        // Classement par score descendant
        $suggestions = $query->orderByDesc('score')->limit(5)->get();

        return response()->json($suggestions);
    }
}
