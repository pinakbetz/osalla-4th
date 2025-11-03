<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

// GET all patients
if ($method === 'GET' && !isset($_GET['id'])) {
    $stmt = $pdo->query("
        SELECT p.*, u.name, u.username 
        FROM patients p 
        JOIN users u ON p.user_id = u.id 
        ORDER BY p.id DESC
    ");
    $patients = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($patients);
}

// GET single patient
if ($method === 'GET' && isset($_GET['id'])) {
    $stmt = $pdo->prepare("
        SELECT p.*, u.name, u.username 
        FROM patients p 
        JOIN users u ON p.user_id = u.id 
        WHERE p.id = ?
    ");
    $stmt->execute([$_GET['id']]);
    $patient = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode($patient);
}

// CREATE patient
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Create user first
    $stmt = $pdo->prepare("INSERT INTO users (username, password, role, name) VALUES (?, ?, 'patient', ?)");
    $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);
    $stmt->execute([$data['username'], $hashedPassword, $data['name']]);
    $userId = $pdo->lastInsertId();
    
    // Create patient
    $stmt = $pdo->prepare("INSERT INTO patients (user_id, date_of_birth, gender, phone, address, medical_notes) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $userId,
        $data['date_of_birth'],
        $data['gender'],
        $data['phone'],
        $data['address'],
        $data['medical_notes'] ?? ''
    ]);
    
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
}

// UPDATE patient
if ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Update user
    $stmt = $pdo->prepare("UPDATE users SET name = ? WHERE id = (SELECT user_id FROM patients WHERE id = ?)");
    $stmt->execute([$data['name'], $data['id']]);
    
    // Update patient
    $stmt = $pdo->prepare("UPDATE patients SET date_of_birth = ?, gender = ?, phone = ?, address = ?, medical_notes = ? WHERE id = ?");
    $stmt->execute([
        $data['date_of_birth'],
        $data['gender'],
        $data['phone'],
        $data['address'],
        $data['medical_notes'] ?? '',
        $data['id']
    ]);
    
    echo json_encode(['success' => true]);
}

// DELETE patient
if ($method === 'DELETE') {
    $id = $_GET['id'];
    $stmt = $pdo->prepare("DELETE FROM users WHERE id = (SELECT user_id FROM patients WHERE id = ?)");
    $stmt->execute([$id]);
    echo json_encode(['success' => true]);
}
?>
