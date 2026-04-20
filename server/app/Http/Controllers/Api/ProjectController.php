<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddProjectMemberRequest;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Projets', description: 'Endpoints pour la gestion des projets')]
class ProjectController extends Controller
{
    public function __construct()
    {
        $this->authorizeResource(Project::class, 'project');
    }
    #[OA\Get(
        path: '/projects',
        summary: 'Liste tous les projets avec pagination',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        parameters: [
            new OA\Parameter(name: 'page', in: 'query', required: false, description: 'Numéro de page', schema: new OA\Schema(type: 'integer', default: 1)),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, description: 'Éléments par page', schema: new OA\Schema(type: 'integer', default: 10)),
            new OA\Parameter(name: 'search', in: 'query', required: false, description: 'Terme de recherche (titre ou description)', schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'statut', in: 'query', required: false, description: 'Filtrer par statut', schema: new OA\Schema(type: 'string', enum: ['actif', 'archive', 'termine'])),
            new OA\Parameter(name: 'sort_by', in: 'query', required: false, description: 'Champ de tri', schema: new OA\Schema(type: 'string', default: 'created_at')),
            new OA\Parameter(name: 'sort_order', in: 'query', required: false, description: 'Ordre de tri', schema: new OA\Schema(type: 'string', enum: ['asc', 'desc'], default: 'desc')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Liste paginée des projets',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: 'data',
                            type: 'array',
                            items: new OA\Items(ref: '#/components/schemas/Project')
                        ),
                        new OA\Property(property: 'current_page', type: 'integer', example: 1),
                        new OA\Property(property: 'total', type: 'integer', example: 25),
                        new OA\Property(property: 'per_page', type: 'integer', example: 10),
                        new OA\Property(property: 'last_page', type: 'integer', example: 3),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
        ]
    )]
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 10);
        $query = Project::with(['createur', 'membres'])
            ->accessibleBy(Auth::user());

        if ($request->has('search')) {
            $query->recherche($request->search);
        }

        if ($request->has('statut')) {
            $query->parStatut($request->statut);
        }

        $query->orderBy(
            $request->get('sort_by', 'created_at'),
            $request->get('sort_order', 'desc')
        );

        return response()->json($query->paginate($perPage));
    }

    #[OA\Post(
        path: '/projects',
        summary: 'Créer un nouveau projet',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['titre', 'description'],
                properties: [
                    new OA\Property(property: 'titre', type: 'string', example: 'Nouveau projet'),
                    new OA\Property(property: 'description', type: 'string', example: 'Description détaillée du projet'),
                    new OA\Property(property: 'statut', type: 'string', enum: ['actif', 'archive', 'termine'], example: 'actif'),
                    new OA\Property(property: 'members', type: 'array', nullable: true, items: new OA\Items(type: 'integer'), example: [2, 3]),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Projet créé avec succès',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Projet créé avec succès'),
                        new OA\Property(property: 'project', ref: '#/components/schemas/Project'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function store(StoreProjectRequest $request)
    {
        $data = $request->validated();

        $project = Project::create([
            'titre' => $request->titre,
            'description' => $request->description,
            'createur_id' => Auth::id(),
            'statut' => $request->statut ?? 'actif',
        ]);

        $memberIds = collect($request->input('members', []))
            ->filter()
            ->unique()
            ->push(Auth::id())
            ->all();

        $project->membres()->sync($memberIds);
        $project->load(['createur', 'membres']);

        return response()->json([
            'message' => 'Projet créé avec succès',
            'project' => $project,
        ], 201);
    }

    #[OA\Get(
        path: '/projects/{id}',
        summary: 'Détails d\'un projet',
        description: 'Retourne le projet avec ses membres, tâches et statistiques',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Détails du projet',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'project', ref: '#/components/schemas/Project'),
                        new OA\Property(
                            property: 'statistiques',
                            type: 'object',
                            properties: [
                                new OA\Property(property: 'total_taches', type: 'integer', example: 10),
                                new OA\Property(property: 'taches_terminees', type: 'integer', example: 4),
                                new OA\Property(property: 'taches_en_cours', type: 'integer', example: 3),
                                new OA\Property(property: 'taches_a_faire', type: 'integer', example: 3),
                                new OA\Property(property: 'total_membres', type: 'integer', example: 5),
                            ]
                        ),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
        ]
    )]
    public function show(Project $project)
    {
        $project->load(['createur', 'membres', 'taches.assigneA']);

        return response()->json([
            'project' => $project,
            'statistiques' => $project->statistiques,
        ]);
    }

    #[OA\Put(
        path: '/projects/{id}',
        summary: 'Modifier un projet',
        description: 'Seul le créateur ou un administrateur peut modifier le projet',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'titre', type: 'string', example: 'Titre mis à jour'),
                    new OA\Property(property: 'description', type: 'string', example: 'Nouvelle description'),
                    new OA\Property(property: 'statut', type: 'string', enum: ['actif', 'archive', 'termine'], example: 'archive'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Projet mis à jour',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Projet mis à jour avec succès'),
                        new OA\Property(property: 'project', ref: '#/components/schemas/Project'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Accès refusé - Pas créateur ni administrateur'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function update(UpdateProjectRequest $request, Project $project)
    {
        $data = $request->validated();

        $project->update($data);
        $project->load(['createur', 'membres']);

        return response()->json([
            'message' => 'Projet mis à jour avec succès',
            'project' => $project,
        ]);
    }

    #[OA\Delete(
        path: '/projects/{id}',
        summary: 'Supprimer un projet',
        description: 'Seul le créateur ou un administrateur peut supprimer le projet',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Projet supprimé',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Projet supprimé avec succès'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Accès refusé'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
        ]
    )]
    public function destroy(Project $project)
    {
        $project->delete();

        return response()->json(['message' => 'Projet supprimé avec succès']);
    }

    #[OA\Post(
        path: '/projects/{id}/members',
        summary: 'Ajouter un membre au projet',
        description: 'Nécessite la permission manage project members',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['user_id'],
                properties: [
                    new OA\Property(property: 'user_id', type: 'integer', example: 3),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Membre ajouté au projet',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Membre ajouté au projet'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Accès refusé'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function addMember(AddProjectMemberRequest $request, Project $project)
    {
        $this->authorize('manageMembers', $project);

        $project->membres()->syncWithoutDetaching([$request->validated()['user_id']]);

        return response()->json(['message' => 'Membre ajouté au projet']);
    }

    #[OA\Delete(
        path: '/projects/{id}/members/{userId}',
        summary: 'Retirer un membre du projet',
        description: 'Nécessite la permission manage project members',
        security: [['sanctum' => []]],
        tags: ['Projets'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID du projet', schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'userId', in: 'path', required: true, description: 'ID de l\'utilisateur à retirer', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Membre retiré du projet',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string', example: 'Membre retiré du projet'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Accès refusé'),
            new OA\Response(response: 404, description: 'Projet non trouvé'),
        ]
    )]
    public function removeMember(Project $project, $userId)
    {
        $this->authorize('manageMembers', $project);

        $project->membres()->detach($userId);

        return response()->json(['message' => 'Membre retiré du projet']);
    }
}
