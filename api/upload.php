<?php
require_once __DIR__ . '/config.php';

requireAuth();

if (getMethod() !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
}

if (!isset($_FILES['file'])) {
    jsonResponse(['success' => false, 'error' => 'No file uploaded'], 400);
}

$file = $_FILES['file'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
$maxSize = 5 * 1024 * 1024; // 5MB

if ($file['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(['success' => false, 'error' => 'Upload failed with error code: ' . $file['error']], 400);
}

if (!in_array($file['type'], $allowedTypes)) {
    jsonResponse(['success' => false, 'error' => 'Invalid file type. Allowed: JPG, PNG, GIF, WebP, SVG'], 400);
}

if ($file['size'] > $maxSize) {
    jsonResponse(['success' => false, 'error' => 'File too large. Maximum size: 5MB'], 400);
}

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid('img_') . '_' . time() . '.' . $extension;
$destination = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $destination)) {
    jsonResponse(['success' => false, 'error' => 'Failed to save file'], 500);
}

jsonResponse([
    'success' => true,
    'data' => [
        'filename' => $filename,
        'url' => 'uploads/' . $filename,
        'size' => $file['size'],
        'type' => $file['type'],
    ]
], 201);
