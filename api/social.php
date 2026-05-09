<?php
require_once __DIR__ . '/config.php';

$method = getMethod();
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM social_links ORDER BY id');
        $links = $stmt->fetchAll();
        jsonResponse(['success' => true, 'data' => $links]);
        break;

    case 'POST':
        requireAuth();
        $input = getJsonInput();

        if ($id) {
            $platform = trim($input['platform'] ?? '');
            $url = trim($input['url'] ?? '');
            $icon = trim($input['icon'] ?? 'fab fa-link');

            if (empty($platform) || empty($url)) {
                jsonResponse(['success' => false, 'error' => 'Platform and URL are required'], 400);
            }

            $stmt = $pdo->prepare('UPDATE social_links SET platform = ?, url = ?, icon = ? WHERE id = ?');
            $stmt->execute([$platform, $url, $icon, $id]);

            $stmt = $pdo->prepare('SELECT * FROM social_links WHERE id = ?');
            $stmt->execute([$id]);
            $link = $stmt->fetch();

            if (!$link) {
                jsonResponse(['success' => false, 'error' => 'Social link not found'], 404);
            }

            jsonResponse(['success' => true, 'data' => $link]);
        } else {
            $platform = trim($input['platform'] ?? '');
            $url = trim($input['url'] ?? '');
            $icon = trim($input['icon'] ?? 'fab fa-link');

            if (empty($platform) || empty($url)) {
                jsonResponse(['success' => false, 'error' => 'Platform and URL are required'], 400);
            }

            $stmt = $pdo->prepare('INSERT INTO social_links (platform, url, icon) VALUES (?, ?, ?)');
            $stmt->execute([$platform, $url, $icon]);

            $newId = $pdo->lastInsertId();
            $stmt = $pdo->prepare('SELECT * FROM social_links WHERE id = ?');
            $stmt->execute([$newId]);
            $link = $stmt->fetch();

            jsonResponse(['success' => true, 'data' => $link], 201);
        }
        break;

    case 'DELETE':
        requireAuth();
        if (!$id) {
            jsonResponse(['success' => false, 'error' => 'Social link ID is required'], 400);
        }

        $stmt = $pdo->prepare('DELETE FROM social_links WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(['success' => false, 'error' => 'Social link not found'], 404);
        }

        jsonResponse(['success' => true, 'data' => ['message' => 'Social link deleted successfully']]);
        break;

    default:
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}
