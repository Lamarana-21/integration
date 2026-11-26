<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    // FRONTEND_URL est fourni par Render (blueprint) ou par toi en cas de déploiement manuel.
    'allowed_origins' => env('FRONTEND_URL') ? [env('FRONTEND_URL')] : ['*'],

    'allowed_origins_patterns' => [],

    // Authorization (Sanctum) et X-User-Id sont nécessaires au client frontend.
    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // Authentification par token Bearer : pas de cookies cross-site.
    'supports_credentials' => false,
];
