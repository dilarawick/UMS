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

// Get and sanitize input data
$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$address = isset($_POST['address']) ? trim($_POST['address']) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$meterNumber = isset($_POST['meter_number']) ? trim($_POST['meter_number']) : '';
$connectionType = isset($_POST['connection_type']) ? trim($_POST['connection_type']) : '';

// Validate input
if (empty($name) || empty($address) || empty($phone) || empty($email) || empty($meterNumber) || empty($connectionType)) {
    echo json_encode([
        'success' => false,
        'message' => 'All fields are required'
    ]);
    exit;
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid email format'
    ]);
    exit;
}

try {
    // Get database connection
    $conn = getDBConnection();

    // Check if meter number already exists
    $checkStmt = $conn->prepare("SELECT id FROM customers WHERE meter_number = ?");
    $checkStmt->bind_param("s", $meterNumber);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();

    if ($checkResult->num_rows > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Meter number already exists'
        ]);
        $checkStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $checkStmt->close();

    // Check if email already exists
    $emailCheckStmt = $conn->prepare("SELECT id FROM customers WHERE email = ?");
    $emailCheckStmt->bind_param("s", $email);
    $emailCheckStmt->execute();
    $emailCheckResult = $emailCheckStmt->get_result();

    if ($emailCheckResult->num_rows > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Email already registered'
        ]);
        $emailCheckStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $emailCheckStmt->close();

    // Get current user ID
    $userId = $_SESSION['user_id'];

    // Insert new customer
    $insertStmt = $conn->prepare("INSERT INTO customers (name, address, phone, email, meter_number, connection_type, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $insertStmt->bind_param("ssssssi", $name, $address, $phone, $email, $meterNumber, $connectionType, $userId);

    if ($insertStmt->execute()) {
        $customerId = $insertStmt->insert_id;

        echo json_encode([
            'success' => true,
            'customerId' => $customerId,
            'message' => 'Customer added successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to add customer'
        ]);
    }

    $insertStmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred. Please try again.'
    ]);
}
