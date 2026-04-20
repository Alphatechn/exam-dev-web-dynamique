<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class ProjectTaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_project_with_selected_members(): void
    {
        Permission::create(['name' => 'create projects']);

        $owner = User::factory()->create();
        $owner->givePermissionTo('create projects');

        $memberA = User::factory()->create();
        $memberB = User::factory()->create();

        Sanctum::actingAs($owner);

        $response = $this->postJson('/api/projects', [
            'titre' => 'Projet de test',
            'description' => 'Description pour le test',
            'statut' => 'actif',
            'members' => [$memberA->id, $memberB->id],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('project.titre', 'Projet de test')
            ->assertJsonCount(3, 'project.membres');

        $projectId = $response->json('project.id');

        $this->assertDatabaseHas('projects', [
            'id' => $projectId,
            'titre' => 'Projet de test',
        ]);

        $this->assertDatabaseHas('project_user', [
            'project_id' => $projectId,
            'user_id' => $owner->id,
        ]);

        $this->assertDatabaseHas('project_user', [
            'project_id' => $projectId,
            'user_id' => $memberA->id,
        ]);

        $this->assertDatabaseHas('project_user', [
            'project_id' => $projectId,
            'user_id' => $memberB->id,
        ]);
    }

    public function test_user_without_project_membership_cannot_create_task(): void
    {
        Permission::create(['name' => 'create tasks']);

        $creator = User::factory()->create();
        $project = Project::create([
            'titre' => 'Projet restreint',
            'description' => 'Projet réservé à certains membres',
            'createur_id' => $creator->id,
            'statut' => 'actif',
        ]);
        $project->membres()->attach($creator->id);

        $otherUser = User::factory()->create();
        $otherUser->givePermissionTo('create tasks');

        Sanctum::actingAs($otherUser);

        $response = $this->postJson("/api/projects/{$project->id}/tasks", [
            'titre' => 'Tâche non autorisée',
        ]);

        $response->assertStatus(403);
    }
}
