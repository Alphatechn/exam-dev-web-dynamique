<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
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

    public function view(User $user, Project $project): bool
    {
        return $user->isMemberOfProject($project);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Project $project): bool
    {
        return $user->id === $project->createur_id;
    }

    public function delete(User $user, Project $project): bool
    {
        return $user->id === $project->createur_id;
    }

    public function manageMembers(User $user, Project $project): bool
    {
        return $user->id === $project->createur_id;
    }
}
