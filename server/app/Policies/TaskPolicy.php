<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    public function before(User $user, string $ability)
    {
        if ($user->isAdmin()) {
            return true;
        }

        return null;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Task $task): bool
    {
        return $user->isMemberOfProject($task->projet) || $task->assigne_a === $user->id;
    }

    public function create(User $user, Project $project): bool
    {
        return $user->isMemberOfProject($project);
    }

    public function update(User $user, Task $task): bool
    {
        return $user->id === $task->assigne_a || $user->id === $task->projet->createur_id;
    }

    public function delete(User $user, Task $task): bool
    {
        return $user->id === $task->assigne_a || $user->id === $task->projet->createur_id;
    }

    public function updateStatus(User $user, Task $task): bool
    {
        return $user->id === $task->assigne_a || $user->id === $task->projet->createur_id;
    }

    public function assign(User $user, Task $task): bool
    {
        return $user->isMemberOfProject($task->projet);
    }
}
