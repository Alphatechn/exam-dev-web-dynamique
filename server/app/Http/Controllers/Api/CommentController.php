<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Models\Comment;
use App\Models\Task;
use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Commentaires', description: 'Endpoints pour les commentaires sur les tâches')]
class CommentController extends Controller
{
    #[OA\Get(
        path: '/tasks/{taskId}/comments',
        summary: 'Liste les commentaires d\'une tâche',
        security: [['sanctum' => []]],
        tags: ['Commentaires'],
        parameters: [
            new OA\Parameter(name: 'taskId', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Liste des commentaires',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(
                        properties: [
                            new OA\Property(property: 'id', type: 'integer'),
                            new OA\Property(property: 'task_id', type: 'integer'),
                            new OA\Property(property: 'user_id', type: 'integer'),
                            new OA\Property(property: 'contenu', type: 'string'),
                            new OA\Property(property: 'user', type: 'object'),
                            new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
                            new OA\Property(property: 'updated_at', type: 'string', format: 'date-time'),
                        ]
                    )
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
        ]
    )]
    public function index(Task $task)
    {
        $this->authorize('view', $task);

        return response()->json(
            $task->comments()->with('user')->get()
        );
    }

    #[OA\Post(
        path: '/tasks/{taskId}/comments',
        summary: 'Ajouter un commentaire à une tâche',
        security: [['sanctum' => []]],
        tags: ['Commentaires'],
        parameters: [
            new OA\Parameter(name: 'taskId', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['contenu'],
                properties: [
                    new OA\Property(property: 'contenu', type: 'string', example: 'Ceci est un commentaire'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Commentaire créé',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string'),
                        new OA\Property(property: 'comment', type: 'object'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Non autorisé'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function store(StoreCommentRequest $request, Task $task)
    {
        $this->authorize('view', $task);

        $comment = Comment::create([
            'task_id' => $task->id,
            'user_id' => Auth::id(),
            'contenu' => $request->validated()['contenu'],
        ]);

        Activity::log(
            Auth::id(),
            'Comment',
            $comment->id,
            'created',
            'Commentaire ajouté à la tâche ' . $task->titre
        );

        return response()->json([
            'message' => 'Commentaire ajouté avec succès',
            'comment' => $comment->load('user'),
        ], 201);
    }

    #[OA\Delete(
        path: '/comments/{id}',
        summary: 'Supprimer un commentaire',
        security: [['sanctum' => []]],
        tags: ['Commentaires'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID du commentaire', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Commentaire supprimé',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Non autorisé'),
            new OA\Response(response: 404, description: 'Commentaire non trouvé'),
        ]
    )]
    public function destroy(Comment $comment)
    {
        $this->authorize('delete', $comment);

        Activity::log(
            Auth::id(),
            'Comment',
            $comment->id,
            'deleted',
            'Commentaire supprimé'
        );

        $comment->delete();

        return response()->json(['message' => 'Commentaire supprimé avec succès']);
    }
}
