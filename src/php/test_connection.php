<?php
// Simple test file to check if PHP and database are working
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

// Test 1: PHP is working
$tests = [
    'php_working' => true,
    'timestamp' => date('Y-m-d H:i:s')
];

// Test 2: Database connection
try {
    $pdo = new PDO("mysql:host=localhost;dbname=clinic_db", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $tests['database'] = 'Connected';
    
    // Test 3: Check tables exist
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $tests['tables'] = $tables;
    
    // Test 4: Count records
    $stmt = $pdo->query("SELECT COUNT(*) FROM appointments");
    $tests['appointments_count'] = $stmt->fetchColumn();
    
    $stmt = $pdo->query("SELECT COUNT(*) FROM patients");
    $tests['patients_count'] = $stmt->fetchColumn();
    
    $stmt = $pdo->query("SELECT COUNT(*) FROM doctors");
    $tests['doctors_count'] = $stmt->fetchColumn();
    
} catch (PDOException $e) {
    $tests['database'] = 'Error: ' . $e->getMessage();
}

echo json_encode($tests, JSON_PRETTY_PRINT);
?>
