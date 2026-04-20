<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Routing\Controller as BaseController;
use OpenApi\Attributes as OA;

#[OA\Info(
    version: '1.0.0',
    title: 'API Gestion de Projets Collaboratifs',
    description: 'API REST pour la gestion de projets et tâches collaboratives. Authentification via Laravel Sanctum, gestion des permissions via Spatie Permission.',
    contact: new OA\Contact(email: 'support@example.com')
)]
#[OA\Server(
    url: 'http://localhost:8000/api',
    description: 'Serveur de développement'
)]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Sanctum Token',
    description: 'Token Sanctum obtenu après connexion. Format : Bearer {token}'
)]
#[OA\Schema(
    schema: 'User',
    title: 'Utilisateur',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'nom', type: 'string', example: 'Jean Dupont'),
        new OA\Property(property: 'email', type: 'string', format: 'email', example: 'jean@example.com'),
        new OA\Property(property: 'date_inscription', type: 'string', format: 'date-time'),
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
        new OA\Property(property: 'updated_at', type: 'string', format: 'date-time'),
        new OA\Property(
            property: 'roles',
            type: 'array',
            items: new OA\Items(
                properties: [
                    new OA\Property(property: 'id', type: 'integer'),
                    new OA\Property(property: 'name', type: 'string', example: 'administrateur'),
                ]
            )
        ),
    ]
)]
#[OA\Schema(
    schema: 'Project',
    title: 'Projet',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'titre', type: 'string', example: 'Projet Web'),
        new OA\Property(property: 'description', type: 'string', example: 'Description du projet'),
        new OA\Property(property: 'createur_id', type: 'integer', example: 1),
        new OA\Property(property: 'statut', type: 'string', enum: ['actif', 'archive', 'termine'], example: 'actif'),
        new OA\Property(property: 'date_creation', type: 'string', format: 'date-time'),
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
        new OA\Property(property: 'updated_at', type: 'string', format: 'date-time'),
        new OA\Property(property: 'createur', ref: '#/components/schemas/User'),
        new OA\Property(
            property: 'membres',
            type: 'array',
            items: new OA\Items(ref: '#/components/schemas/User')
        ),
    ]
)]
#[OA\Schema(
    schema: 'Task',
    title: 'Tâche',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'projet_id', type: 'integer', example: 1),
        new OA\Property(property: 'titre', type: 'string', example: 'Développer API'),
        new OA\Property(property: 'description', type: 'string', example: 'Créer les endpoints REST'),
        new OA\Property(property: 'assigne_a', type: 'integer', nullable: true, example: 2),
        new OA\Property(property: 'statut', type: 'string', enum: ['a_faire', 'en_cours', 'termine'], example: 'en_cours'),
        new OA\Property(property: 'echeance', type: 'string', format: 'date', nullable: true, example: '2024-12-31'),
        new OA\Property(property: 'priorite', type: 'integer', enum: [1, 2, 3], example: 2, description: '1: Haute, 2: Moyenne, 3: Basse'),
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
        new OA\Property(property: 'updated_at', type: 'string', format: 'date-time'),
        new OA\Property(property: 'assigneA', ref: '#/components/schemas/User'),
    ]
)]

abstract class Controller extends BaseController
{
    use AuthorizesRequests;
}
