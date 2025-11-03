<?php
// Quick script to generate correct password hashes
// Run this at: http://localhost/clinic/hash_generator.php

echo "Password Hashes for Database:\n\n";

$passwords = [
    'admin123' => password_hash('admin123', PASSWORD_DEFAULT),
    'doctor123' => password_hash('doctor123', PASSWORD_DEFAULT),
    'patient123' => password_hash('patient123', PASSWORD_DEFAULT),
];

foreach ($passwords as $password => $hash) {
    echo "$password:\n$hash\n\n";
}
?>
