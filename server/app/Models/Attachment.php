<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attachment extends Model
{
    use HasFactory;

    protected $fillable = [
        'task_id',
        'user_id',
        'nom_fichier',
        'chemin_stockage',
        'type_mime',
        'taille',
    ];

    protected $casts = [
        'taille' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Tâche associée au fichier
     */
    public function task()
    {
        return $this->belongsTo(Task::class, 'task_id');
    }

    /**
     * Utilisateur qui a uploadé le fichier
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Scope pour récupérer les attachements d'une tâche
     */
    public function scopeForTask($query, $taskId)
    {
        return $query->where('task_id', $taskId)->orderBy('created_at', 'desc');
    }

    /**
     * Obtenir l'URL de téléchargement du fichier
     */
    public function getUrlAttribute()
    {
        return route('attachments.download', $this->id);
    }
}
