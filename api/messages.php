<?php
require_once __DIR__ . '/config.php';

requireAuth();

$method = getMethod();
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$action = $_GET['action'] ?? '';

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM messages ORDER BY created_at DESC');
        $messages = $stmt->fetchAll();

        if (!$action && $id) {
            $stmt = $pdo->prepare('UPDATE messages SET is_read = 1 WHERE id = ?');
            $stmt->execute([$id]);
        }

        jsonResponse(['success' => true, 'data' => $messages]);
        break;

    case 'POST':
        if ($action === 'read' && $id) {
            $stmt = $pdo->prepare('UPDATE messages SET is_read = 1 WHERE id = ?');
            $stmt->execute([$id]);
            jsonResponse(['success' => true, 'data' => ['message' => 'Marked as read']]);
        }
        break;

    case 'DELETE':
        if (!$id) {
            jsonResponse(['success' => false, 'error' => 'Message ID is required'], 400);
        }

        $stmt = $pdo->prepare('DELETE FROM messages WHERE id = ?');
        $stmt->execute([$id]);

        jsonResponse(['success' => true, 'data' => ['message' => 'Message deleted']]);
        break;

    default:
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}
