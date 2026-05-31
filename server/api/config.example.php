<?php
// انسخ هذا الملف إلى config.php على السيرفر وعدّل القيم.
// لا ترفع config.php إلى GitHub (مدرج في .gitignore).

return [
    // بيانات قاعدة MySQL من لوحة hPanel (Databases ← MySQL)
    'db_host' => 'localhost',
    'db_name' => 'REPLACE_DB_NAME',
    'db_user' => 'REPLACE_DB_USER',
    'db_pass' => 'REPLACE_DB_PASSWORD',

    // بيانات الدخول إلى النظام (ضع قيمك الحقيقية في config.php فقط)
    'auth_user' => 'REPLACE_USERNAME',
    'auth_pass' => 'REPLACE_PASSWORD',

    // سر عشوائي طويل لتوقيع التوكن — غيّره لأي نص عشوائي طويل
    'secret' => 'REPLACE_WITH_LONG_RANDOM_SECRET_xJ8s92ks0',
];
