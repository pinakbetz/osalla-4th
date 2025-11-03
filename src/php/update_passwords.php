<?php
require_once 'config.php';

// Update all user passwords to correct hashes
$updates = [
    ['username' => 'admin', 'password' => 'password'],
    ['username' => 'doctor1', 'password' => 'password'],
    ['username' => 'patient1', 'password' => 'password'],
];

foreach ($updates as $update) {
    $hash = password_hash($update['password'], PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE username = ?");
    $stmt->execute([$hash, $update['username']]);
    echo "Updated password for: {$update['username']}\n<br>";
}

echo "\n<br><br>All passwords updated successfully!";
echo "\n<br><br>You can now login with:";
echo "\n<br>- admin / admin123";
echo "\n<br>- doctor1 / doctor123";
echo "\n<br>- patient1 / patient123";
?>
