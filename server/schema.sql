-- مخطط قاعدة بيانات MySQL لنظام إدارة عملاء الإعلانات
-- نفّذه من hPanel ← phpMyAdmin ← (اختر قاعدتك) ← SQL

CREATE TABLE IF NOT EXISTS crm_state (
  id INT PRIMARY KEY,
  payload LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
