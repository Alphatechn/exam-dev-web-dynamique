<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'projet_id',
        'titre',
        'description',
        'assigne_a',
        'statut',
        'echeance',
        'priorite',
    ];

    protected $casts = [
        'echeance' => 'date',
    ];

    /**
     * Projet auquel appartient la tâche
     */
    public function projet()
    {
        return $this->belongsTo(Project::class, 'projet_id');
    }

    /**
     * Utilisateur assigné à la tâche
     */
    public function assigneA()
    {
        return $this->belongsTo(User::class, 'assigne_a');
    }

    /**
     * Commentaires sur la tâche
     */
    public function comments()
    {
        return $this->hasMany(Comment::class, 'task_id');
    }

    /**
     * Attachements de la tâche
     */
    public function attachments()
    {
        return $this->hasMany(Attachment::class, 'task_id');
    }

    /**
     * Scope pour filtrer par statut
     */
    public function scopeParStatut($query, $statut)
    {
        return $query->where('statut', $statut);
    }

    /**
     * Scope pour filtrer par assignation
     */
    public function scopeParAssignation($query, $userId)
    {
        return $query->where('assigne_a', $userId);
    }

    /**
     * Scope pour filtrer par priorité
     */
    public function scopeParPriorite($query, $priorite)
    {
        return $query->where('priorite', $priorite);
    }

    /**
     * Scope pour les tâches en retard
     */
    public function scopeEnRetard($query)
    {
        return $query->where('echeance', '<', now())
            ->where('statut', '!=', 'termine');
    }

    /**
     * Scope pour tri
     */
    public function scopeTrierPar($query, $champ, $ordre = 'asc')
    {
        return $query->orderBy($champ, $ordre);
    }

    /**
     * Vérifier si la tâche est en retard
     */
    public function getEstEnRetardAttribute(): bool
    {
        return $this->echeance &&
            $this->echeance->isPast() &&
            $this->statut !== 'termine';
    }

    /**
     * Obtenir le libellé de priorité
     */
    public function getPrioriteLibelleAttribute(): string
    {
        return match ($this->priorite) {
            1 => 'Haute',
            2 => 'Moyenne',
            3 => 'Basse',
            default => 'Moyenne',
        };
    }
}
