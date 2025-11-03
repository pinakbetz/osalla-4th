<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

// GET all doctors
if ($method === 'GET' && !isset($_GET['id'])) {
    $stmt = $pdo->query("
        SELECT d.*, u.name, u.username 
        FROM doctors d 
        JOIN users u ON d.user_id = u.id 
        ORDER BY d.id DESC
    ");
    $doctors = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($doctors);
}

// CREATE doctor
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Create user first
    $stmt = $pdo->prepare("INSERT INTO users (username, password, role, name) VALUES (?, ?, 'doctor', ?)");
    $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);
    $stmt->execute([$data['username'], $hashedPassword, $data['name']]);
    $userId = $pdo->lastInsertId();
    
    // Create doctor
    $stmt = $pdo->prepare("INSERT INTO doctors (user_id, specialization, phone) VALUES (?, ?, ?)");
    $stmt->execute([
        $userId,
        $data['specialization'],
        $data['phone']
    ]);
    
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
}

// UPDATE doctor
if ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Update user
    $stmt = $pdo->prepare("UPDATE users SET name = ? WHERE id = (SELECT user_id FROM doctors WHERE id = ?)");
    $stmt->execute([$data['name'], $data['id']]);
    
    // Update doctor
    $stmt = $pdo->prepare("UPDATE doctors SET specialization = ?, phone = ? WHERE id = ?");
    $stmt->execute([
        $data['specialization'],
        $data['phone'],
        $data['id']
    ]);
    
    echo json_encode(['success' => true]);
}

// DELETE doctor
if ($method === 'DELETE') {
    $id = $_GET['id'];
    $stmt = $pdo->prepare("DELETE FROM users WHERE id = (SELECT user_id FROM doctors WHERE id = ?)");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
}
?>
