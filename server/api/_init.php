<?php
// إعدادات عامة لكل طلبات الواجهة الخلفية
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, X-Auth-Token');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

// طلب التحقق المسبق (preflight)
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode(['error' => 'config.php غير موجود — انسخ config.example.php وعدّله']);
    exit;
}
$config = require $configPath;

/** التوكن الثابت المشتق من اسم المستخدم والسر (تغيير السر = تسجيل خروج الجميع) */
function expected_token(array $config): string
{
    return hash_hmac('sha256', $config['auth_user'] . '|crm', $config['secret']);
}

/** يرفض الطلب إن لم يكن التوكن صحيحاً */
function require_auth(array $config): void
{
    $token = $_SERVER['HTTP_X_AUTH_TOKEN'] ?? '';
    if (!is_string($token) || !hash_equals(expected_token($config), $token)) {
        http_response_code(401);
        echo json_encode(['error' => 'unauthorized']);
        exit;
    }
}

/** قراءة جسم الطلب JSON */
function body_json(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '', true);
    return is_array($data) ? $data : [];
}

/** اتصال قاعدة البيانات (PDO) */
function db(array $config): PDO
{
    $dsn = "mysql:host={$config['db_host']};dbname={$config['db_name']};charset=utf8mb4";
    return new PDO($dsn, $config['db_user'], $config['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
}
