<?php
require_once __DIR__ . '/config.php';

$method = getMethod();
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

switch ($method) {
    case 'GET':
        if ($id) {
            $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ?');
            $stmt->execute([$id]);
            $project = $stmt->fetch();
            if (!$project) {
                jsonResponse(['success' => false, 'error' => 'Project not found'], 404);
            }
            jsonResponse(['success' => true, 'data' => $project]);
        } else {
            $stmt = $pdo->query('SELECT * FROM projects ORDER BY created_at DESC');
            $projects = $stmt->fetchAll();
            jsonResponse(['success' => true, 'data' => $projects]);
        }
        break;

    case 'POST':
        requireAuth();
        $input = getJsonInput();

        $title = trim($input['title'] ?? '');
        $description = trim($input['description'] ?? '');
        $category = trim($input['category'] ?? 'Uncategorized');
        $project_date = $input['project_date'] ?? null;
        $image = trim($input['image'] ?? '');
        $link = trim($input['link'] ?? '');

        if (empty($title)) {
            jsonResponse(['success' => false, 'error' => 'Title is required'], 400);
        }

        $stmt = $pdo->prepare('INSERT INTO projects (title, description, category, project_date, image, link) VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->execute([$title, $description, $category, $project_date, $image, $link]);

        $newId = $pdo->lastInsertId();
        $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ?');
        $stmt->execute([$newId]);
        $project = $stmt->fetch();

        jsonResponse(['success' => true, 'data' => $project], 201);
        break;

    case 'PUT':
        requireAuth();
        if (!$id) {
            jsonResponse(['success' => false, 'error' => 'Project ID is required'], 400);
        }

        $input = getJsonInput();
        $title = trim($input['title'] ?? '');
        $description = trim($input['description'] ?? '');
        $category = trim($input['category'] ?? 'Uncategorized');
        $project_date = $input['project_date'] ?? null;
        $image = trim($input['image'] ?? '');
        $link = trim($input['link'] ?? '');

        if (empty($title)) {
            jsonResponse(['success' => false, 'error' => 'Title is required'], 400);
        }

        $stmt = $pdo->prepare('UPDATE projects SET title = ?, description = ?, category = ?, project_date = ?, image = ?, link = ? WHERE id = ?');
        $stmt->execute([$title, $description, $category, $project_date, $image, $link, $id]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(['success' => false, 'error' => 'Project not found or no changes made'], 404);
        }

        $stmt = $pdo->prepare('SELECT * FROM projects WHERE id = ?');
        $stmt->execute([$id]);
        $project = $stmt->fetch();

        jsonResponse(['success' => true, 'data' => $project]);
        break;

    case 'DELETE':
        requireAuth();
        if (!$id) {
            jsonResponse(['success' => false, 'error' => 'Project ID is required'], 400);
        }

        $stmt = $pdo->prepare('SELECT image FROM projects WHERE id = ?');
        $stmt->execute([$id]);
        $project = $stmt->fetch();

        if (!$project) {
            jsonResponse(['success' => false, 'error' => 'Project not found'], 404);
        }

        if (!empty($project['image'])) {
            $imagePath = __DIR__ . '/../uploads/' . $project['image'];
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }

        $stmt = $pdo->prepare('DELETE FROM projects WHERE id = ?');
        $stmt->execute([$id]);

        jsonResponse(['success' => true, 'data' => ['message' => 'Project deleted successfully']]);
        break;

    default:
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}
