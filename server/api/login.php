<?php
// تسجيل الدخول: يتحقق من اسم المستخدم والرقم السري ويعيد توكن
require __DIR__ . '/_init.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method not allowed']);
    exit;
}

$in = body_json();
$username = trim((string)($in['username'] ?? ''));
$password = (string)($in['password'] ?? '');

if ($username === $config['auth_user'] && $password === $config['auth_pass']) {
    echo json_encode(['token' => expected_token($config)]);
} else {
    http_response_code(401);
    echo json_encode(['error' => 'invalid credentials']);
}
