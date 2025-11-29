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

// Check if ID is provided
if (!isset($_GET['id']) || empty($_GET['id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Customer ID is required'
    ]);
    exit;
}

$customerId = intval($_GET['id']);

try {
    // Get database connection
    $conn = getDBConnection();

    // Get customer data
    $stmt = $conn->prepare("SELECT id, name, address, phone, email, meter_number, connection_type, status FROM customers WHERE id = ?");
    $stmt->bind_param("i", $customerId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 1) {
        $customer = $result->fetch_assoc();

        echo json_encode([
            'success' => true,
            'customer' => $customer
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Customer not found'
        ]);
    }

    $stmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred. Please try again.'
    ]);
}
