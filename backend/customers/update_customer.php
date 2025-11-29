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
$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$address = isset($_POST['address']) ? trim($_POST['address']) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$meterNumber = isset($_POST['meter_number']) ? trim($_POST['meter_number']) : '';
$connectionType = isset($_POST['connection_type']) ? trim($_POST['connection_type']) : '';

// Validate input
if ($id <= 0 || empty($name) || empty($address) || empty($phone) || empty($email) || empty($meterNumber) || empty($connectionType)) {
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

    // Check if meter number already exists for other customers
    $meterCheckStmt = $conn->prepare("SELECT id FROM customers WHERE meter_number = ? AND id != ?");
    $meterCheckStmt->bind_param("si", $meterNumber, $id);
    $meterCheckStmt->execute();
    $meterCheckResult = $meterCheckStmt->get_result();

    if ($meterCheckResult->num_rows > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Meter number already exists for another customer'
        ]);
        $meterCheckStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $meterCheckStmt->close();

    // Check if email already exists for other customers
    $emailCheckStmt = $conn->prepare("SELECT id FROM customers WHERE email = ? AND id != ?");
    $emailCheckStmt->bind_param("si", $email, $id);
    $emailCheckStmt->execute();
    $emailCheckResult = $emailCheckStmt->get_result();

    if ($emailCheckResult->num_rows > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Email already registered for another customer'
        ]);
        $emailCheckStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $emailCheckStmt->close();

    // Update customer
    $updateStmt = $conn->prepare("UPDATE customers SET name = ?, address = ?, phone = ?, email = ?, meter_number = ?, connection_type = ? WHERE id = ?");
    $updateStmt->bind_param("ssssssi", $name, $address, $phone, $email, $meterNumber, $connectionType, $id);

    if ($updateStmt->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Customer updated successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to update customer'
        ]);
    }

    $updateStmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred. Please try again.'
    ]);
}
