<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Rate Limiting
    |--------------------------------------------------------------------------
    |
    | Configuration du rate limiting pour l'API
    |
    */

    'limits' => [

        // Authentification : 5 tentatives par minute
        'auth' => [
            'requests' => 5,
            'minutes' => 1,
        ],

        // API générale : 60 requêtes par minute par utilisateur
        'api' => [
            'requests' => 60,
            'minutes' => 1,
        ],

        // Upload de fichiers : 10 uploads par heure par utilisateur
        'uploads' => [
            'requests' => 10,
            'minutes' => 60,
        ],

        // Création de ressources : 20 par heure par utilisateur
        'create' => [
            'requests' => 20,
            'minutes' => 60,
        ],

    ],

];
