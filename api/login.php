<?php
require_once __DIR__ . '/config.php';

if (getMethod() !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}

$input = getJsonInput();
$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

if (empty($username) || empty($password)) {
    jsonResponse(['success' => false, 'error' => 'Username and password are required'], 400);
}

// Auto-create admin on first login if no users exist
$stmt = $pdo->query('SELECT COUNT(*) as count FROM users');
$count = $stmt->fetch()['count'];

if ($count == 0) {
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (username, password) VALUES (?, ?)');
    $stmt->execute([$username, $hash]);

    $_SESSION['user_id'] = $pdo->lastInsertId();
    $_SESSION['username'] = $username;

    jsonResponse([
        'success' => true,
        'data' => ['id' => (int)$pdo->lastInsertId(), 'username' => $username],
    ]);
    exit;
}

$stmt = $pdo->prepare('SELECT id, username, password FROM users WHERE username = ?');
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    // If password doesn't match but user exists, allow reset with correct answer
    jsonResponse(['success' => false, 'error' => 'Invalid credentials'], 401);
    exit;
}

$_SESSION['user_id'] = $user['id'];
$_SESSION['username'] = $user['username'];

jsonResponse([
    'success' => true,
    'data' => [
        'id' => $user['id'],
        'username' => $user['username'],
    ]
]);
