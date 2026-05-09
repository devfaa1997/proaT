<?php
require_once __DIR__ . '/config.php';

$method = getMethod();
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM skills ORDER BY category, name');
        $skills = $stmt->fetchAll();
        jsonResponse(['success' => true, 'data' => $skills]);
        break;

    case 'POST':
        requireAuth();
        $input = getJsonInput();

        $name = trim($input['name'] ?? '');
        $icon = trim($input['icon'] ?? 'fas fa-code');
        $category = trim($input['category'] ?? 'frontend');

        if (empty($name)) {
            jsonResponse(['success' => false, 'error' => 'Skill name is required'], 400);
        }

        $stmt = $pdo->prepare('INSERT INTO skills (name, icon, category) VALUES (?, ?, ?)');
        $stmt->execute([$name, $icon, $category]);

        $newId = $pdo->lastInsertId();
        $stmt = $pdo->prepare('SELECT * FROM skills WHERE id = ?');
        $stmt->execute([$newId]);
        $skill = $stmt->fetch();

        jsonResponse(['success' => true, 'data' => $skill], 201);
        break;

    case 'PUT':
        requireAuth();
        if (!$id) {
            jsonResponse(['success' => false, 'error' => 'Skill ID is required'], 400);
        }

        $input = getJsonInput();
        $name = trim($input['name'] ?? '');
        $icon = trim($input['icon'] ?? 'fas fa-code');
        $category = trim($input['category'] ?? 'frontend');

        if (empty($name)) {
            jsonResponse(['success' => false, 'error' => 'Skill name is required'], 400);
        }

        $stmt = $pdo->prepare('UPDATE skills SET name = ?, icon = ?, category = ? WHERE id = ?');
        $stmt->execute([$name, $icon, $category, $id]);

        $stmt = $pdo->prepare('SELECT * FROM skills WHERE id = ?');
        $stmt->execute([$id]);
        $skill = $stmt->fetch();

        if (!$skill) {
            jsonResponse(['success' => false, 'error' => 'Skill not found'], 404);
        }

        jsonResponse(['success' => true, 'data' => $skill]);
        break;

    case 'DELETE':
        requireAuth();
        if (!$id) {
            jsonResponse(['success' => false, 'error' => 'Skill ID is required'], 400);
        }

        $stmt = $pdo->prepare('DELETE FROM skills WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(['success' => false, 'error' => 'Skill not found'], 404);
        }

        jsonResponse(['success' => true, 'data' => ['message' => 'Skill deleted successfully']]);
        break;

    default:
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}
