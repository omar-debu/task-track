<?php

namespace App\Services;

use App\Models\Task;
use Carbon\Carbon;

class RecurringTaskService
{
    /**
     * Génère les nouvelles tâches récurrentes pour aujourd'hui
     */
    public function generateRecurringTasks()
    {
        try {
            $today = Carbon::today();
            
            // Trouver toutes les tâches récurrentes qui doivent être recréées aujourd'hui
            $tasksToRecur = Task::where('frequency', '!=', 'once')
                ->where('completed', true)
                ->where(function ($query) use ($today) {
                    $query->where('next_recurrence', '<=', $today)
                          ->orWhereNull('next_recurrence');
                })
                ->get();

            $createdTasks = [];

            foreach ($tasksToRecur as $task) {
                try {
                    $newTask = $this->createRecurringTask($task);
                    if ($newTask) {
                        $createdTasks[] = $newTask;
                    }
                } catch (\Exception $e) {
                    \Log::error('Erreur création tâche récurrente: ' . $e->getMessage());
                    continue;
                }
            }

            return $createdTasks;
        } catch (\Exception $e) {
            \Log::error('Erreur generateRecurringTasks: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Crée une nouvelle tâche basée sur une tâche récurrente
     */
    private function createRecurringTask(Task $originalTask)
    {
        $newTask = $originalTask->replicate([
            'completed',
            'completed_repetitions',
            'last_completed',
            'next_recurrence',
            'created_at',
            'updated_at'
        ]);

        $newTask->completed = false;
        $newTask->completed_repetitions = 0;
        $newTask->last_completed = null;
        $newTask->next_recurrence = $this->calculateNextRecurrence($originalTask->frequency);
        $newTask->due_date = $this->calculateDueDate($originalTask->frequency);

        $newTask->save();

        // Mettre à jour la tâche originale
        $originalTask->update([
            'last_completed' => Carbon::now(),
            'next_recurrence' => $newTask->next_recurrence
        ]);

        return $newTask;
    }

    /**
     * Calcule la prochaine date de récurrence
     */
    private function calculateNextRecurrence(string $frequency): Carbon
    {
        $now = Carbon::now();

        switch ($frequency) {
            case 'daily':
                return $now->addDay();
            case 'weekly':
                return $now->addWeek();
            case 'monthly':
                return $now->addMonth();
            default:
                return $now->addDay();
        }
    }

    /**
     * Calcule la date d'échéance pour la nouvelle tâche
     */
    private function calculateDueDate(string $frequency): Carbon
    {
        $now = Carbon::now();

        switch ($frequency) {
            case 'daily':
                return $now->endOfDay();
            case 'weekly':
                return $now->addWeek()->endOfDay();
            case 'monthly':
                return $now->addMonth()->endOfDay();
            default:
                return $now->endOfDay();
        }
    }

    /**
     * Marque une tâche comme terminée et gère la récurrence
     */
    public function completeTask(Task $task)
    {
        $task->update([
            'completed' => true,
            'completed_repetitions' => $task->completed_repetitions + 1,
            'last_completed' => Carbon::now()
        ]);

        // Si c'est une tâche récurrente, programmer la prochaine occurrence
        if ($task->frequency !== 'once') {
            $task->update([
                'next_recurrence' => $this->calculateNextRecurrence($task->frequency)
            ]);
        }
    }

    /**
     * Obtient les tâches à faire aujourd'hui (toutes les tâches non terminées)
     */
    public function getTodayTasks($userId)
    {
        return Task::where('user_id', $userId)
            ->where('completed', false)
            ->with('goal')
            ->orderBy('priority', 'desc')
            ->orderBy('created_at', 'asc')
            ->get();
    }

    /**
     * Obtient les tâches filtrées par fréquence
     */
    public function getTasksByFrequency($userId, $frequency = null)
    {
        $query = Task::where('user_id', $userId)
            ->where('completed', false)
            ->with('goal');

        if ($frequency) {
            $query->where('frequency', $frequency);
        }

        return $query->orderBy('priority', 'desc')
                    ->orderBy('created_at', 'asc')
                    ->get();
    }

    /**
     * Obtient les tâches non assignées à un objectif
     */
    public function getUnassignedTasks($userId)
    {
        return Task::where('user_id', $userId)
            ->where('completed', false)
            ->whereNull('goal_id')
            ->orderBy('priority', 'desc')
            ->orderBy('created_at', 'asc')
            ->get();
    }
}
