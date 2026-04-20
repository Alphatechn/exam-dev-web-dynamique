<?php

namespace App\Models;

use App\Models\Project;
use App\Models\Task;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasFactory, Notifiable, HasApiTokens, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'date_inscription' => 'datetime',
        'password' => 'hashed',
    ];

    /**
     * Projets créés par l'utilisateur
     */
    public function projetsCreated()
    {
        return $this->hasMany(Project::class, 'createur_id');
    }

    /**
     * Projets auxquels l'utilisateur participe (many-to-many)
     */
    public function projets()
    {
        return $this->belongsToMany(Project::class, 'project_user')
            ->withTimestamps()
            ->withPivot('joined_at');
    }

    /**
     * Tâches assignées à l'utilisateur
     */
    public function taches()
    {
        return $this->hasMany(Task::class, 'assigne_a');
    }

    /**
     * Vérifier si l'utilisateur est administrateur
     */
    public function isAdmin(): bool
    {
        return $this->hasRole('administrateur');
    }

    /**
     * Vérifier si l'utilisateur peut modifier un projet
     */
    public function canEditProject(Project $project): bool
    {
        return $this->hasRole('administrateur') || $this->id === $project->createur_id;
    }

    /**
     * Vérifier si l'utilisateur peut supprimer un projet
     */
    public function canDeleteProject(Project $project): bool
    {
        return $this->hasRole('administrateur') || $this->id === $project->createur_id;
    }

    public function canManageProjectMembers(Project $project): bool
    {
        return $this->canDeleteProject($project);
    }

    public function isMemberOfProject(Project $project): bool
    {
        if ($this->isAdmin() || $this->id === $project->createur_id) {
            return true;
        }

        return $project->membres()->where('users.id', $this->id)->exists();
    }
}
