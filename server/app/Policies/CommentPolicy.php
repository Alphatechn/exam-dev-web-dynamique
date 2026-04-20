<?php

namespace App\Policies;

use App\Models\Comment;
use App\Models\User;

class CommentPolicy
{
    public function before(User $user, string $ability)
    {
        if ($user->isAdmin()) {
            return true;
        }

        return null;
    }

    public function view(User $user, Comment $comment): bool
    {
        // Tout utilisateur qui peut voir la tâche peut voir les commentaires
        return $user->isMemberOfProject($comment->task->projet);
    }

    public function create(User $user, $task): bool
    {
        // Seuls les membres du projet peuvent commenter
        return $user->isMemberOfProject($task->projet);
    }

    public function delete(User $user, Comment $comment): bool
    {
        // Le créateur du commentaire ou le créateur du projet peut supprimer
        return $user->id === $comment->user_id || $user->id === $comment->task->projet->createur_id;
    }
}
