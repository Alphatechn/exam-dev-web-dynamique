<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'titre',
        'description',
        'createur_id',
        'statut',
    ];

    protected $casts = [
        'date_creation' => 'datetime',
    ];

    /**
     * Créateur du projet
     */
    public function createur()
    {
        return $this->belongsTo(User::class, 'createur_id');
    }

    /**
     * Membres du projet (many-to-many)
     */
    public function membres()
    {
        return $this->belongsToMany(User::class, 'project_user')
            ->withTimestamps()
            ->withPivot('joined_at');
    }

    /**
     * Tâches du projet
     */
    public function taches()
    {
        return $this->hasMany(Task::class, 'projet_id');
    }

    /**
     * Statistiques du projet
     */
    public function getStatistiquesAttribute()
    {
        return [
            'total_taches' => $this->taches()->count(),
            'taches_terminees' => $this->taches()->where('statut', 'termine')->count(),
            'taches_en_cours' => $this->taches()->where('statut', 'en_cours')->count(),
            'taches_a_faire' => $this->taches()->where('statut', 'a_faire')->count(),
            'total_membres' => $this->membres()->count(),
        ];
    }

    /**
     * Scope pour filtrer par créateur
     */
    public function scopeParCreateur($query, $userId)
    {
        return $query->where('createur_id', $userId);
    }

    /**
     * Scope pour filtrer par statut
     */
    public function scopeParStatut($query, $statut)
    {
        return $query->where('statut', $statut);
    }

    /**
     * Scope pour recherche
     */
    public function scopeRecherche($query, $terme)
    {
        return $query->where('titre', 'like', "%{$terme}%")
            ->orWhere('description', 'like', "%{$terme}%");
    }

    public function scopeAccessibleBy($query, User $user)
    {
        if ($user->isAdmin()) {
            return $query;
        }

        return $query->where(function ($query) use ($user) {
            $query->where('createur_id', $user->id)
                ->orWhereHas('membres', function ($query) use ($user) {
                    $query->where('users.id', $user->id);
                });
        });
    }

    public function hasMember(int $userId): bool
    {
        return $this->membres()->where('users.id', $userId)->exists();
    }
}
