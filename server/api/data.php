<?php
// جلب/حفظ كامل بيانات النظام (JSON) — يتطلب توكناً صحيحاً
require __DIR__ . '/_init.php';
require_auth($config);

try {
    $pdo = db($config);
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $row = $pdo->query('SELECT payload FROM crm_state WHERE id = 1')->fetch();
        if ($row && !empty($row['payload'])) {
            echo $row['payload']; // مخزّن أصلاً كـ JSON
        } else {
            echo json_encode([
                'clients' => [],
                'settings' => null,
                'dismissedAlerts' => [],
            ]);
        }
    } elseif ($method === 'POST') {
        $payload = file_get_contents('php://input') ?: '';
        json_decode($payload);
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['error' => 'bad json']);
            exit;
        }
        $stmt = $pdo->prepare(
            'INSERT INTO crm_state (id, payload) VALUES (1, :p)
             ON DUPLICATE KEY UPDATE payload = :p2'
        );
        $stmt->execute([':p' => $payload, ':p2' => $payload]);
        echo json_encode(['ok' => true]);
    } else {
        http_response_code(405);
        echo json_encode(['error' => 'method not allowed']);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'server error']);
}
