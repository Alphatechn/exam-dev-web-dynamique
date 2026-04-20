<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTaskStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        $task = $this->route('task') ?? $this->route('id');

        return $task && ($this->user()?->id === $task->assigne_a || $this->user()?->id === $task->projet->createur_id);
    }

    public function rules(): array
    {
        return [
            'statut' => 'required|in:a_faire,en_cours,termine',
        ];
    }
}
