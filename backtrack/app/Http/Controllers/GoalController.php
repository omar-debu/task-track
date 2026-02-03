<?php

namespace App\Http\Controllers;

use App\Models\Goal;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class GoalController extends Controller
{
    // Liste des objectifs de l'utilisateur
    public function index(Request $request)
    {
        $goals = Goal::where('user_id', $request->user()->id)->with('tasks')->get();
        return response()->json($goals);
    }

    // Création d'un objectif
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'target_date' => 'required|date',
            'description' => 'nullable|string',
        ]);
        $goal = Goal::create([
            ...$data,
            'user_id' => $request->user()->id,
        ]);
        return response()->json($goal, 201);
    }

    // Affichage d'un objectif
    public function show(Request $request, $id)
    {
        $goal = Goal::where('user_id', $request->user()->id)->with('tasks')->findOrFail($id);
        return response()->json($goal);
    }

    // Mise à jour d'un objectif
    public function update(Request $request, $id)
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'target_date' => 'sometimes|required|date',
            'description' => 'nullable|string',
        ]);
        $goal->update($data);
        return response()->json($goal);
    }

    // Suppression d'un objectif
    public function destroy(Request $request, $id)
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $goal->delete();
        return response()->json(['success' => true]);
    }

    // Lier une tâche à un objectif
    public function attachTask(Request $request, $id)
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $taskId = $request->validate(['task_id' => 'required|integer|exists:tasks,id'])['task_id'];
        $goal->tasks()->attach($taskId);
        return response()->json(['success' => true]);
    }

    // Délier une tâche d'un objectif
    public function detachTask(Request $request, $id)
    {
        $goal = Goal::where('user_id', $request->user()->id)->findOrFail($id);
        $taskId = $request->validate(['task_id' => 'required|integer|exists:tasks,id'])['task_id'];
        $goal->tasks()->detach($taskId);
        return response()->json(['success' => true]);
    }

    // Suggestion IA de tâches (Système intelligent basé sur des règles)
    public function suggestTasks(Request $request)
    {
        $data = $request->validate([
            'objective' => 'required|string|max:255',
        ]);
        
        $objective = strtolower($data['objective']);
        $suggestions = $this->generateTaskSuggestions($objective);
        
        return response()->json([
            'success' => true, 
            'tasks' => $suggestions,
            'objective' => $data['objective']
        ]);
    }
    
    private function generateTaskSuggestions($objective)
    {
        $suggestions = [];
        
        // 1. Tâches de planification (toujours incluses)
        $suggestions[] = "Définir un plan d'action détaillé pour cet objectif";
        $suggestions[] = "Établir un calendrier et des échéances";
        $suggestions[] = "Identifier les ressources nécessaires";
        
        // 2. Analyse par mots-clés et catégories
        $categories = $this->categorizeObjective($objective);
        
        foreach ($categories as $category) {
            $suggestions = array_merge($suggestions, $this->getCategoryTasks($category));
        }
        
        // 3. Tâches de suivi et évaluation
        $suggestions[] = "Créer un système de suivi des progrès";
        $suggestions[] = "Planifier des points de contrôle réguliers";
        $suggestions[] = "Préparer un plan de révision si nécessaire";
        
        // 4. Tâches spécifiques basées sur la complexité
        if ($this->isComplexObjective($objective)) {
            $suggestions[] = "Diviser l'objectif en sous-objectifs plus petits";
            $suggestions[] = "Créer un tableau de bord de suivi";
            $suggestions[] = "Identifier les obstacles potentiels";
        }
        
        // 5. Tâches de motivation et engagement
        $suggestions[] = "Définir des récompenses pour les étapes importantes";
        $suggestions[] = "Trouver un partenaire de responsabilité";
        
        return array_unique($suggestions);
    }
    
    private function categorizeObjective($objective)
    {
        $categories = [];
        
        // Sport et fitness
        if (preg_match('/(sport|fitness|musculation|course|marche|yoga|gym|entraînement|perdre|prendre du poids|forme)/', $objective)) {
            $categories[] = 'fitness';
        }
        
        // Apprentissage et éducation
        if (preg_match('/(apprendre|étudier|formation|cours|diplôme|certification|compétence|langue|programmation|technologie)/', $objective)) {
            $categories[] = 'learning';
        }
        
        // Travail et carrière
        if (preg_match('/(travail|carrière|promotion|emploi|projet|business|entreprise|professionnel)/', $objective)) {
            $categories[] = 'career';
        }
        
        // Santé et bien-être
        if (preg_match('/(santé|bien-être|méditation|sommeil|alimentation|nutrition|équilibre|zen)/', $objective)) {
            $categories[] = 'health';
        }
        
        // Relations et social
        if (preg_match('/(relation|ami|famille|social|rencontrer|communiquer|réseau)/', $objective)) {
            $categories[] = 'social';
        }
        
        // Créativité et hobbies
        if (preg_match('/(créatif|art|musique|peinture|écriture|hobby|passion|projet créatif)/', $objective)) {
            $categories[] = 'creative';
        }
        
        // Finance et économie
        if (preg_match('/(argent|épargne|investissement|budget|économie|finances|économiser)/', $objective)) {
            $categories[] = 'finance';
        }
        
        // Organisation et productivité
        if (preg_match('/(organiser|productivité|efficacité|temps|planification|routine)/', $objective)) {
            $categories[] = 'productivity';
        }
        
        return $categories;
    }
    
    private function getCategoryTasks($category)
    {
        $tasks = [
            'fitness' => [
                "Créer un programme d'entraînement personnalisé",
                "Planifier les séances d'entraînement dans l'agenda",
                "Préparer une liste d'équipements nécessaires",
                "Définir des objectifs de performance mesurables",
                "Trouver un partenaire d'entraînement",
                "Planifier les repas et la nutrition",
                "Suivre les progrès avec des mesures régulières"
            ],
            'learning' => [
                "Rechercher les meilleures ressources d'apprentissage",
                "Créer un planning d'étude hebdomadaire",
                "Trouver un mentor ou un groupe d'étude",
                "Préparer un espace d'étude dédié",
                "Définir des objectifs d'apprentissage par semaine",
                "Planifier des sessions de révision",
                "Créer un système de notes et de révision"
            ],
            'career' => [
                "Mettre à jour le CV et le profil LinkedIn",
                "Rechercher des opportunités dans le domaine",
                "Développer un réseau professionnel",
                "Améliorer les compétences techniques requises",
                "Préparer des entretiens et des présentations",
                "Créer un plan de développement professionnel",
                "Identifier les mentors potentiels"
            ],
            'health' => [
                "Planifier une consultation médicale",
                "Créer un plan d'alimentation équilibré",
                "Établir une routine de sommeil",
                "Intégrer des exercices de relaxation",
                "Suivre les indicateurs de santé",
                "Planifier des activités de bien-être",
                "Créer un environnement propice à la santé"
            ],
            'social' => [
                "Identifier les personnes à contacter",
                "Planifier des activités sociales",
                "Améliorer les compétences de communication",
                "Rejoindre des groupes ou associations",
                "Organiser des événements ou rencontres",
                "Développer l'empathie et l'écoute active",
                "Créer des opportunités de rencontres"
            ],
            'creative' => [
                "Créer un espace de travail créatif",
                "Rechercher l'inspiration et les références",
                "Planifier des sessions de création régulières",
                "Partager le travail avec une communauté",
                "Expérimenter avec de nouvelles techniques",
                "Créer un portfolio ou une galerie",
                "Trouver des opportunités d'exposition"
            ],
            'finance' => [
                "Créer un budget détaillé",
                "Analyser les dépenses actuelles",
                "Rechercher des opportunités d'investissement",
                "Planifier l'épargne automatique",
                "Étudier les options d'investissement",
                "Créer un fonds d'urgence",
                "Suivre les progrès financiers"
            ],
            'productivity' => [
                "Analyser l'utilisation actuelle du temps",
                "Créer un système d'organisation",
                "Éliminer les distractions",
                "Optimiser l'environnement de travail",
                "Créer des routines et des habitudes",
                "Utiliser des outils de productivité",
                "Planifier des pauses et du repos"
            ]
        ];
        
        return $tasks[$category] ?? [];
    }
    
    private function isComplexObjective($objective)
    {
        // Objectifs complexes contiennent souvent plusieurs éléments
        $complexKeywords = ['projet', 'système', 'transformation', 'révolution', 'complète', 'totale', 'majeure'];
        $wordCount = str_word_count($objective);
        
        foreach ($complexKeywords as $keyword) {
            if (strpos($objective, $keyword) !== false) {
                return true;
            }
        }
        
        return $wordCount > 8; // Objectifs longs sont souvent complexes
    }
} 