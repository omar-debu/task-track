<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Suggestion;

class SuggestionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $suggestions = [
            [
                'category' => 'santé',
                'keywords' => 'sport,forme,cardio',
                'suggestion_text' => 'Faire 30 min de marche rapide',
                'difficulty' => 'facile',
                'score' => 10,
            ],
            [
                'category' => 'productivité',
                'keywords' => 'organisation,planning',
                'suggestion_text' => 'Planifier la journée la veille',
                'difficulty' => 'moyen',
                'score' => 8,
            ],
            [
                'category' => 'apprentissage',
                'keywords' => 'lecture,livre',
                'suggestion_text' => "Lire 10 pages d'un livre chaque soir",
                'difficulty' => 'facile',
                'score' => 12,
            ],
            [
                'category' => 'santé',
                'keywords' => 'hydratation,eau',
                'suggestion_text' => "Boire 1,5L d'eau par jour",
                'difficulty' => 'facile',
                'score' => 9,
            ],
            [
                'category' => 'productivité',
                'keywords' => 'email,communication',
                'suggestion_text' => 'Vider sa boîte mail chaque matin',
                'difficulty' => 'moyen',
                'score' => 7,
            ],
            [
                'category' => 'apprentissage',
                'keywords' => 'langue,anglais',
                'suggestion_text' => "Apprendre 5 nouveaux mots d'anglais par jour",
                'difficulty' => 'moyen',
                'score' => 11
            ],
        ];
        foreach ($suggestions as $suggestion) {
            Suggestion::create($suggestion);
        }
    }
}
