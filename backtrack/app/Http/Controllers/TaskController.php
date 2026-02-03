<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Services\RecurringTaskService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            $userId = $request->user()->id;
            
            $tasks = Task::where('user_id', $userId)
                ->orderBy('order')
                ->orderBy('due_date')
                ->get();
                
            return response()->json($tasks);
        } catch (\Exception $e) {
            \Log::error('Erreur TaskController index: ' . $e->getMessage());
            return response()->json(['error' => 'Erreur serveur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'due_date' => 'nullable|date',
                'priority' => 'nullable|in:Haute,Moyenne,Basse',
                'type' => 'nullable|in:tache,evenement',
                'goal_id' => 'nullable|exists:goals,id',
            ]);
            
            if ($validator->fails()) {
                return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
            }
            
            $task = Task::create([
                'user_id' => $request->user()->id,
                'title' => $request->title,
                'description' => $request->description,
                'due_date' => $request->due_date ?? now()->addDay(),
                'priority' => $request->priority ?? 'Moyenne',
                'completed' => $request->completed ?? false,
                'type' => $request->type ?? 'tache',
                'goal_id' => $request->goal_id,
            ]);
        } catch (\Exception $e) {
            \Log::error('Erreur TaskController store: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'Erreur lors de l\'ajout de la tâche'], 500);
        }
        return response()->json(['success' => true, 'data' => $task], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, $id)
    {
        $task = Task::where('user_id', $request->user()->id)->findOrFail($id);
        return response()->json($task);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $task = Task::where('user_id', $request->user()->id)->findOrFail($id);
        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'due_date' => 'nullable|date',
            'priority' => 'sometimes|required|in:Haute,Moyenne,Basse',
            'completed' => 'sometimes|boolean',
            'type' => 'sometimes|in:tache,evenement',
            'target_repetitions' => 'sometimes|integer|min:1',
            'completed_repetitions' => 'sometimes|integer|min:0',
            'goal_id' => 'nullable|exists:goals,id',
        ]);
        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }
        $task->update($request->all());
        return response()->json(['success' => true, 'data' => $task]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, $id)
    {
        $task = Task::where('user_id', $request->user()->id)->findOrFail($id);
        $task->delete();
        return response()->json(['success' => true]);
    }

    // Marquer une tâche comme terminée
    public function complete(Request $request, $id, RecurringTaskService $recurringTaskService)
    {
        $task = Task::where('user_id', $request->user()->id)->findOrFail($id);
        $recurringTaskService->completeTask($task);
        return response()->json(['success' => true, 'data' => $task]);
    }

    // Optionnel : drag & drop (ordre)
    public function reorder(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer|exists:tasks,id',
        ]);
        $userId = $request->user()->id;
        foreach ($request->ids as $index => $id) {
            Task::where('id', $id)->where('user_id', $userId)->update(['order' => $index]);
        }
        return response()->json(['success' => true]);
    }
}
