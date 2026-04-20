<?php

namespace App\Http\Requests;

use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'titre' => 'required|string|max:255',
            'description' => 'required|string',
            'statut' => 'sometimes|in:actif,archive,termine',
            'members' => 'sometimes|array',
            'members.*' => 'integer|exists:users,id',
        ];
    }
}
