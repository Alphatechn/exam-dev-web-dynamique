<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

#[OA\Tag(name: 'Activités', description: 'Endpoints pour l\'historique des modifications')]
class ActivityController extends Controller
{
    #[OA\Get(
        path: '/activities',
        summary: 'Liste l\'historique des activités',
        description: 'Retourne les activités récentes (par défaut des 7 derniers jours)',
        security: [['sanctum' => []]],
        tags: ['Activités'],
        parameters: [
            new OA\Parameter(name: 'subject_type', in: 'query', required: false, description: 'Filtrer par type (Task, Project, Comment)', schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'subject_id', in: 'query', required: false, description: 'Filtrer par ID de la ressource', schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'days', in: 'query', required: false, description: 'Historique des derniers X jours', schema: new OA\Schema(type: 'integer', default: 7)),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Liste des activités',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(
                        properties: [
                            new OA\Property(property: 'id', type: 'integer'),
                            new OA\Property(property: 'user_id', type: 'integer'),
                            new OA\Property(property: 'subject_type', type: 'string'),
                            new OA\Property(property: 'subject_id', type: 'integer'),
                            new OA\Property(property: 'action', type: 'string'),
                            new OA\Property(property: 'description', type: 'string'),
                            new OA\Property(property: 'user', type: 'object'),
                            new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
                        ]
                    )
                )
            ),
            new OA\Response(response: 401, description: 'Non authentifié'),
        ]
    )]
    public function index(Request $request)
    {
        $query = Activity::with('user');

        if ($request->filled('subject_type')) {
            $query->where('subject_type', $request->subject_type);
        }

        if ($request->filled('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        $days = $request->get('days', 7);
        $query->recent($days);

        return response()->json($query->get());
    }
}
