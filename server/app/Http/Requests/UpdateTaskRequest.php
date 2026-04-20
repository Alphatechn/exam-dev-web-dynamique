<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        $task = $this->route('task') ?? $this->route('id');

        return $task && ($this->user()?->id === $task->assigne_a || $this->user()?->id === $task->projet->createur_id);
    }

    public function rules(): array
    {
        return [
            'titre' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'assigne_a' => 'nullable|exists:users,id',
            'statut' => 'sometimes|in:a_faire,en_cours,termine',
            'echeance' => 'nullable|date',
            'priorite' => 'sometimes|integer|min:1|max:3',
        ];
    }
}
