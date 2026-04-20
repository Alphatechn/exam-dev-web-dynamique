<?php

namespace App\Http\Requests;

use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        $project = $this->route('project');

        return $project && $this->user()?->isMemberOfProject($project);
    }

    public function rules(): array
    {
        return [
            'titre' => 'required|string|max:255',
            'description' => 'nullable|string',
            'assigne_a' => 'nullable|exists:users,id',
            'statut' => 'sometimes|in:a_faire,en_cours,termine',
            'echeance' => 'nullable|date',
            'priorite' => 'sometimes|integer|min:1|max:3',
        ];
    }
}
