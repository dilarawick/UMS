<?php
session_start();
header('Content-Type: application/json');

// Include database configuration
require_once '../config.php';
require_once '../auth_helper.php';

// Check if user is authenticated and is admin
if (!isLoggedIn() || !hasRole('admin')) {
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized access'
    ]);
    exit;
}

try {
    // Get database connection
    $conn = getDBConnection();

    // Get all customers
    $stmt = $conn->prepare("SELECT id, name, address, phone, email, meter_number, connection_type, status, created_at FROM customers ORDER BY created_at DESC");
    $stmt->execute();
    $result = $stmt->get_result();

    $customers = [];
    while ($row = $result->fetch_assoc()) {
        $customers[] = $row;
    }

    echo json_encode([
        'success' => true,
        'customers' => $customers
    ]);

    $stmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred. Please try again.'
    ]);
}
