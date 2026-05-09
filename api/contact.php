<?php
require_once __DIR__ . '/config.php';

$method = getMethod();
$action = $_GET['action'] ?? '';

// Handle public message submission
if ($method === 'POST' && $action === 'message') {
    $input = getJsonInput();
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $subject = trim($input['subject'] ?? '');
    $message = trim($input['message'] ?? '');

    if (empty($name) || empty($email) || empty($message)) {
        jsonResponse(['success' => false, 'error' => 'Name, email, and message are required'], 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['success' => false, 'error' => 'Invalid email address'], 400);
    }

    $stmt = $pdo->prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)');
    $stmt->execute([$name, $email, $subject, $message]);

    jsonResponse(['success' => true, 'data' => ['message' => 'Your message has been sent successfully!']], 201);
    exit;
}

switch ($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM contact_info ORDER BY id');
        $info = $stmt->fetchAll();
        jsonResponse(['success' => true, 'data' => $info]);
        break;

    case 'POST':
    case 'PUT':
        requireAuth();
        $input = getJsonInput();

        if ($action === 'update' && isset($input['items'])) {
            foreach ($input['items'] as $item) {
                $id = (int)($item['id'] ?? 0);
                $label = trim($item['label'] ?? '');
                $value = trim($item['value'] ?? '');
                $icon = trim($item['icon'] ?? 'fas fa-info');

                if ($id && !empty($label) && !empty($value)) {
                    $stmt = $pdo->prepare('UPDATE contact_info SET label = ?, value = ?, icon = ? WHERE id = ?');
                    $stmt->execute([$label, $value, $icon, $id]);
                }
            }

            $stmt = $pdo->query('SELECT * FROM contact_info ORDER BY id');
            $info = $stmt->fetchAll();
            jsonResponse(['success' => true, 'data' => $info]);
        } else {
            $id = isset($input['id']) ? (int)$input['id'] : 0;
            $label = trim($input['label'] ?? '');
            $value = trim($input['value'] ?? '');
            $icon = trim($input['icon'] ?? 'fas fa-info');

            if (empty($label) || empty($value)) {
                jsonResponse(['success' => false, 'error' => 'Label and value are required'], 400);
            }

            if ($id) {
                $stmt = $pdo->prepare('UPDATE contact_info SET label = ?, value = ?, icon = ? WHERE id = ?');
                $stmt->execute([$label, $value, $icon, $id]);
            } else {
                $stmt = $pdo->prepare('INSERT INTO contact_info (label, value, icon) VALUES (?, ?, ?)');
                $stmt->execute([$label, $value, $icon]);
            }

            $stmt = $pdo->query('SELECT * FROM contact_info ORDER BY id');
            $info = $stmt->fetchAll();
            jsonResponse(['success' => true, 'data' => $info]);
        }
        break;

    default:
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}
