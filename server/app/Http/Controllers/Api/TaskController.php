<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Requests\UpdateTaskStatusRequest;
use App\Models\Project;
use App\Models\Task;
use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Tâches', description: 'Endpoints pour la gestion des tâches')]
class TaskController extends Controller
{
    #[OA\Get(
        path: '/projects/{projectId}/tasks',
        summary: 'Liste les tâches d\'un projet',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        parameters: [
            new OA\Parameter(name: 'projectId', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'statut', in: 'query', required: false, description: 'Filtrer par statut', schema: new OA\Schema(type: 'string', enum: ['a_faire', 'en_cours', 'termine'])),
            new OA\Parameter(name: 'assigne_a', in: 'query', required: false, description: 'Filtrer par assignation (ID utilisateur)', schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'priorite', in: 'query', required: false, description: 'Filtrer par priorité (1: Haute, 2: Moyenne, 3: Basse)', schema: new OA\Schema(type: 'integer', enum: [1, 2, 3])),
            new OA\Parameter(name: 'sort_by', in: 'query', required: false, description: 'Champ de tri', schema: new OA\Schema(type: 'string', default: 'created_at')),
            new OA\Parameter(name: 'sort_order', in: 'query', required: false, description: 'Ordre de tri', schema: new OA\Schema(type: 'string', enum: ['asc', 'desc'], default: 'desc')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Liste des tâches',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(ref: '#/components/schemas/Task')
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Permission view tasks requise'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
        ]
    )]
    public function index(Request $request, Project $project)
    {
        $this->authorize('view', $project);

        $query = $project->taches()->with('assigneA');

        if ($request->has('statut')) {
            $query->parStatut($request->statut);
        }

        if ($request->has('assigne_a')) {
            $query->parAssignation($request->assigne_a);
        }

        if ($request->has('priorite')) {
            $query->parPriorite($request->priorite);
        }

        $query->trierPar(
            $request->get('sort_by', 'created_at'),
            $request->get('sort_order', 'desc')
        );

        return response()->json($query->get());
    }

    #[OA\Post(
        path: '/projects/{projectId}/tasks',
        summary: 'Créer une nouvelle tâche',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        parameters: [
            new OA\Parameter(name: 'projectId', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['titre'],
                properties: [
                    new OA\Property(property: 'titre', type: 'string', example: 'Implémenter l\'authentification'),
                    new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Mettre en place JWT et les middlewares'),
                    new OA\Property(property: 'assigne_a', type: 'integer', nullable: true, example: 2),
                    new OA\Property(property: 'statut', type: 'string', enum: ['a_faire', 'en_cours', 'termine'], example: 'a_faire'),
                    new OA\Property(property: 'echeance', type: 'string', format: 'date', nullable: true, example: '2024-12-31'),
                    new OA\Property(property: 'priorite', type: 'integer', enum: [1, 2, 3], example: 1, description: '1: Haute, 2: Moyenne, 3: Basse'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Tâche créée avec succès',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Tâche créée avec succès'),
                        new OA\Property(property: 'task', ref: '#/components/schemas/Task'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Permission create tasks requise'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function store(StoreTaskRequest $request, Project $project)
    {
        $this->authorize('create', [Task::class, $project]);

        $data = $request->validated();

        if ($request->filled('assigne_a') && !$project->hasMember($request->assigne_a)) {
            return response()->json([
                'message' => 'L\'utilisateur assigné doit être membre du projet'
            ], 422);
        }

        $task = Task::create([
            'projet_id' => $project->id,
            'titre' => $request->titre,
            'description' => $request->description,
            'assigne_a' => $request->assigne_a,
            'statut' => $request->statut ?? 'a_faire',
            'echeance' => $request->echeance,
            'priorite' => $request->priorite ?? 2,
        ]);

        Activity::log(
            Auth::id(),
            'Task',
            $task->id,
            'created',
            'Tâche créée : ' . $task->titre
        );

        return response()->json([
            'message' => 'Tâche créée avec succès',
            'task' => $task->load('assigneA'),
        ], 201);
    }

    #[OA\Get(
        path: '/tasks/{id}',
        summary: 'Détails d\'une tâche',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Détails de la tâche',
                content: new OA\JsonContent(ref: '#/components/schemas/Task')
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Permission view tasks requise'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
        ]
    )]
    public function show(Task $task)
    {
        $this->authorize('view', $task);

        return response()->json($task->load(['projet', 'assigneA']));
    }

    #[OA\Put(
        path: '/tasks/{id}',
        summary: 'Modifier une tâche',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'titre', type: 'string', example: 'Titre modifié'),
                    new OA\Property(property: 'description', type: 'string', nullable: true),
                    new OA\Property(property: 'assigne_a', type: 'integer', nullable: true, example: 3),
                    new OA\Property(property: 'statut', type: 'string', enum: ['a_faire', 'en_cours', 'termine']),
                    new OA\Property(property: 'echeance', type: 'string', format: 'date', nullable: true),
                    new OA\Property(property: 'priorite', type: 'integer', enum: [1, 2, 3]),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Tâche mise à jour',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Tâche mise à jour avec succès'),
                        new OA\Property(property: 'task', ref: '#/components/schemas/Task'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Permission edit tasks requise'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function update(UpdateTaskRequest $request, Task $task)
    {
        $this->authorize('update', $task);

        $data = $request->validated();

        if ($request->filled('assigne_a') && !$task->projet->hasMember($request->assigne_a)) {
            return response()->json([
                'message' => 'L\'utilisateur assigné doit être membre du projet'
            ], 422);
        }

        $task->update($request->only(['titre', 'description', 'assigne_a', 'statut', 'echeance', 'priorite']));

        Activity::log(
            Auth::id(),
            'Task',
            $task->id,
            'updated',
            'Tâche mise à jour : ' . $task->titre
        );

        return response()->json([
            'message' => 'Tâche mise à jour avec succès',
            'task' => $task->load('assigneA'),
        ]);
    }

    #[OA\Patch(
        path: '/tasks/{id}/status',
        summary: 'Changer le statut d\'une tâche',
        description: 'Met à jour uniquement le statut d\'une tâche (idéal pour drag & drop)',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['statut'],
                properties: [
                    new OA\Property(property: 'statut', type: 'string', enum: ['a_faire', 'en_cours', 'termine'], example: 'termine'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Statut mis à jour',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Statut de la tâche mis à jour'),
                        new OA\Property(property: 'task', ref: '#/components/schemas/Task'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Permission edit tasks requise'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function updateStatus(UpdateTaskStatusRequest $request, Task $task)
    {
        $oldStatus = $task->statut;
        $newStatus = $request->validated()['statut'];

        $task->update(['statut' => $newStatus]);

        Activity::log(
            Auth::id(),
            'Task',
            $task->id,
            'status_changed',
            'Statut changé de ' . $oldStatus . ' à ' . $newStatus,
            ['statut' => $oldStatus],
            ['statut' => $newStatus]
        );

        return response()->json([
            'message' => 'Statut de la tâche mis à jour',
            'task' => $task->load('assigneA'),
        ]);
    }

    #[OA\Delete(
        path: '/tasks/{id}',
        summary: 'Supprimer une tâche',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Tâche supprimée',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Tâche supprimée avec succès'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Permission delete tasks requise'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
        ]
    )]
    public function destroy(Task $task)
    {
        $this->authorize('delete', $task);

        Activity::log(
            Auth::id(),
            'Task',
            $task->id,
            'deleted',
            'Tâche supprimée : ' . $task->titre
        );

        $task->delete();

        return response()->json(['message' => 'Tâche supprimée avec succès']);
    }

    #[OA\Get(
        path: '/tasks/me/assigned',
        summary: 'Mes tâches assignées',
        description: 'Retourne toutes les tâches assignées à l\'utilisateur connecté, triées par échéance',
        security: [['sanctum' => []]],
        tags: ['Tâches'],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Liste des tâches assignées',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(ref: '#/components/schemas/Task')
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
        ]
    )]
    public function myTasks()
    {
        $tasks = Task::with(['projet', 'assigneA'])
            ->parAssignation(Auth::id())
            ->trierPar('echeance', 'asc')
            ->get();

        return response()->json($tasks);
    }
}
