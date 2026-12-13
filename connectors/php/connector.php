<?php
// Upload to the OTHER site, e.g. /masterstack.php, and set the same secret below.
header('Content-Type: application/json');

$secret = 'CHANGE_ME_TO_A_LONG_RANDOM_STRING';
$given  = $_SERVER['HTTP_X_MASTERSTACK_SECRET'] ?? '';

if (!hash_equals($secret, $given)) {
    http_response_code(401);
    echo json_encode(['ok' => false]);
    exit;
}

// Example with your MySQL database:
// $pdo   = new PDO('mysql:host=localhost;dbname=DB;charset=utf8mb4', 'USER', 'PASS');
// $users = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();

echo json_encode(['ok' => true, 'stats' => ['users' => 0, 'applications' => 0]]);
