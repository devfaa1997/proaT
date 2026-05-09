<?php
require_once __DIR__ . '/config.php';

if (isAuthenticated()) {
    jsonResponse([
        'success' => true,
        'data' => [
            'authenticated' => true,
            'username' => $_SESSION['username'] ?? 'Admin',
        ]
    ]);
} else {
    jsonResponse([
        'success' => true,
        'data' => ['authenticated' => false]
    ]);
}
