<?php
require_once __DIR__ . '/config.php';

$method = getMethod();

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM about WHERE id = 1');
        $about = $stmt->fetch();

        if (!$about) {
            $stmt = $pdo->query('INSERT INTO about (id, content) VALUES (1, "")');
            $about = ['id' => 1, 'content' => '', 'updated_at' => null];
        }

        jsonResponse(['success' => true, 'data' => $about]);
        break;

    case 'POST':
    case 'PUT':
        requireAuth();
        $input = getJsonInput();
        $content = trim($input['content'] ?? '');

        if (empty($content)) {
            jsonResponse(['success' => false, 'error' => 'Content is required'], 400);
        }

        $stmt = $pdo->prepare('INSERT INTO about (id, content) VALUES (1, ?) ON DUPLICATE KEY UPDATE content = ?');
        $stmt->execute([$content, $content]);

        $stmt = $pdo->query('SELECT * FROM about WHERE id = 1');
        $about = $stmt->fetch();

        jsonResponse(['success' => true, 'data' => $about]);
        break;

    default:
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}
