<?php
require_once __DIR__ . '/config.php';

if (getMethod() !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}

$input = getJsonInput();
$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

if (empty($username) || empty($password)) {
    jsonResponse(['success' => false, 'error' => 'Username and new password are required'], 400);
}

if (strlen($password) < 4) {
    jsonResponse(['success' => false, 'error' => 'Password must be at least 4 characters'], 400);
}

$stmt = $pdo->prepare('SELECT COUNT(*) as count FROM users WHERE username = ?');
$stmt->execute([$username]);
$userExists = $stmt->fetch()['count'] > 0;

if (!$userExists) {
    jsonResponse(['success' => false, 'error' => 'User not found'], 404);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('UPDATE users SET password = ? WHERE username = ?');
$stmt->execute([$hash, $username]);

jsonResponse([
    'success' => true,
    'data' => ['message' => 'Password reset successfully. You can now login.'],
]);
