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

// Check if request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
    exit;
}

// Get and validate customer ID
$id = isset($_POST['id']) ? intval($_POST['id']) : 0;

if ($id <= 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid customer ID'
    ]);
    exit;
}

try {
    // Get database connection
    $conn = getDBConnection();

    // Check if customer exists
    $checkStmt = $conn->prepare("SELECT id FROM customers WHERE id = ?");
    $checkStmt->bind_param("i", $id);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();

    if ($checkResult->num_rows === 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Customer not found'
        ]);
        $checkStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $checkStmt->close();

    // Delete customer
    $deleteStmt = $conn->prepare("DELETE FROM customers WHERE id = ?");
    $deleteStmt->bind_param("i", $id);

    if ($deleteStmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Customer deleted successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to delete customer'
        ]);
    }

    $deleteStmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred. Please try again.'
    ]);
}
