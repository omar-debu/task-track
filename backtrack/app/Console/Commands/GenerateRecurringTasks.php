<?php

namespace App\Console\Commands;

use App\Services\RecurringTaskService;
use Illuminate\Console\Command;

class GenerateRecurringTasks extends Command
{
    protected $signature = 'tasks:generate-recurring';
    protected $description = 'Generate recurring tasks for today';

    public function handle(RecurringTaskService $recurringTaskService)
    {
        $this->info('Generating recurring tasks...');
        
        $createdTasks = $recurringTaskService->generateRecurringTasks();
        
        $this->info("Created {$createdTasks->count()} recurring tasks.");
        
        return Command::SUCCESS;
    }
}

