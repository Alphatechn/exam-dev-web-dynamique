<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attachment;
use App\Models\Task;
use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Attachements', description: 'Endpoints pour les fichiers attachés aux tâches')]
class AttachmentController extends Controller
{
    #[OA\Get(
        path: '/tasks/{taskId}/attachments',
        summary: 'Liste les attachements d\'une tâche',
        security: [['sanctum' => []]],
        tags: ['Attachements'],
        parameters: [
            new OA\Parameter(name: 'taskId', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Liste des attachements',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(
                        properties: [
                            new OA\Property(property: 'id', type: 'integer'),
                            new OA\Property(property: 'task_id', type: 'integer'),
                            new OA\Property(property: 'user_id', type: 'integer'),
                            new OA\Property(property: 'nom_fichier', type: 'string'),
                            new OA\Property(property: 'type_mime', type: 'string'),
                            new OA\Property(property: 'taille', type: 'integer'),
                            new OA\Property(property: 'url', type: 'string'),
                            new OA\Property(property: 'user', type: 'object'),
                            new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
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
            $task->attachments()->with('user')->get()
        );
    }

    #[OA\Post(
        path: '/tasks/{taskId}/attachments',
        summary: 'Uploader un fichier pour une tâche',
        security: [['sanctum' => []]],
        tags: ['Attachements'],
        parameters: [
            new OA\Parameter(name: 'taskId', in: 'path', required: true, description: 'ID de la tâche', schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: 'multipart/form-data',
                schema: new OA\Schema(
                    required: ['fichier'],
                    properties: [
                        new OA\Property(property: 'fichier', type: 'string', format: 'binary', description: 'Fichier à uploader (max 10MB)'),
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Fichier uploadé',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string'),
                        new OA\Property(property: 'attachment', type: 'object'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Non autorisé'),
            new OA\Response(response: 404, description: 'Tâche non trouvée'),
            new OA\Response(response: 422, description: 'Erreur de validation'),
        ]
    )]
    public function store(Request $request, Task $task)
    {
        $this->authorize('view', $task);

        $request->validate([
            'fichier' => 'required|file|max:10240', // 10MB max
        ]);

        if (!$request->hasFile('fichier')) {
            return response()->json(['message' => 'Fichier manquant'], 422);
        }

        $file = $request->file('fichier');
        $nomOriginal = $file->getClientOriginalName();
        $chemin = $file->store("task-attachments/{$task->id}", 'private');

        $attachment = Attachment::create([
            'task_id' => $task->id,
            'user_id' => Auth::id(),
            'nom_fichier' => $nomOriginal,
            'chemin_stockage' => $chemin,
            'type_mime' => $file->getMimeType(),
            'taille' => $file->getSize(),
        ]);

        Activity::log(
            Auth::id(),
            'Attachment',
            $attachment->id,
            'created',
            'Fichier ' . $nomOriginal . ' ajouté à la tâche ' . $task->titre
        );

        return response()->json([
            'message' => 'Fichier uploadé avec succès',
            'attachment' => $attachment->load('user'),
        ], 201);
    }

    #[OA\Get(
        path: '/attachments/{id}/download',
        summary: 'Télécharger un fichier',
        security: [['sanctum' => []]],
        tags: ['Attachements'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID de l\'attachement', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Fichier téléchargé'
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Non autorisé'),
            new OA\Response(response: 404, description: 'Fichier non trouvé'),
        ]
    )]
    public function download(Attachment $attachment)
    {
        $this->authorize('view', $attachment->task);

        if (!Storage::disk('private')->exists($attachment->chemin_stockage)) {
            return response()->json(['message' => 'Fichier non trouvé'], 404);
        }

        return Storage::disk('private')->download(
            $attachment->chemin_stockage,
            $attachment->nom_fichier
        );
    }

    #[OA\Delete(
        path: '/attachments/{id}',
        summary: 'Supprimer un attachement',
        security: [['sanctum' => []]],
        tags: ['Attachements'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, description: 'ID de l\'attachement', schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Attachement supprimé',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: 'message', type: 'string'),
                    ]
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
            new OA\Response(response: 403, description: 'Non autorisé'),
            new OA\Response(response: 404, description: 'Attachement non trouvé'),
        ]
    )]
    public function destroy(Attachment $attachment)
    {
        $this->authorize('view', $attachment->task);

        // Vérifier que l'utilisateur est le créateur ou le créateur du projet
        if (Auth::id() !== $attachment->user_id && Auth::id() !== $attachment->task->projet->createur_id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        Storage::disk('private')->delete($attachment->chemin_stockage);

        Activity::log(
            Auth::id(),
            'Attachment',
            $attachment->id,
            'deleted',
            'Fichier ' . $attachment->nom_fichier . ' supprimé'
        );

        $attachment->delete();

        return response()->json(['message' => 'Fichier supprimé avec succès']);
    }
}
