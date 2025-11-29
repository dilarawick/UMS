<?php
session_start();
header('Content-Type: application/json');

// Include database configuration
require_once 'config.php';

// Check if request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
    exit;
}

// Get and sanitize input data
$username = isset($_POST['username']) ? trim($_POST['username']) : '';
$password = isset($_POST['password']) ? trim($_POST['password']) : '';
$fullName = isset($_POST['fullName']) ? trim($_POST['fullName']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$role = isset($_POST['role']) ? trim($_POST['role']) : '';

// Validate input
if (empty($username) || empty($password) || empty($fullName) || empty($email) || empty($role)) {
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

// Validate password length
if (strlen($password) < 6) {
    echo json_encode([
        'success' => false,
        'message' => 'Password must be at least 6 characters long'
    ]);
    exit;
}

// Valid roles
$validRoles = ['admin', 'manager', 'field-officer', 'cashier'];
if (!in_array($role, $validRoles)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid role selected'
    ]);
    exit;
}

try {
    // Get database connection
    $conn = getDBConnection();

    // Check if username already exists
    $checkStmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
    $checkStmt->bind_param("s", $username);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();

    if ($checkResult->num_rows > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Username already exists. Please choose a different username.'
        ]);
        $checkStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $checkStmt->close();

    // Check if email already exists
    $emailCheckStmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $emailCheckStmt->bind_param("s", $email);
    $emailCheckStmt->execute();
    $emailCheckResult = $emailCheckStmt->get_result();

    if ($emailCheckResult->num_rows > 0) {
        echo json_encode([
            'success' => false,
            'message' => 'Email already registered. Please use a different email.'
        ]);
        $emailCheckStmt->close();
        closeDBConnection($conn);
        exit;
    }
    $emailCheckStmt->close();

    // Hash the password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    // Insert new user
    $insertStmt = $conn->prepare("INSERT INTO users (username, password, role, full_name, email, is_active, created_at) VALUES (?, ?, ?, ?, ?, 1, NOW())");
    $insertStmt->bind_param("sssss", $username, $hashedPassword, $role, $fullName, $email);

    if ($insertStmt->execute()) {
        $userId = $insertStmt->insert_id;

        // Set session variables
        $_SESSION['user_id'] = $userId;
        $_SESSION['username'] = $username;
        $_SESSION['role'] = $role;
        $_SESSION['full_name'] = $fullName;
        $_SESSION['email'] = $email;
        $_SESSION['logged_in'] = true;
        $_SESSION['last_activity'] = time();

        echo json_encode([
            'success' => true,
            'userId' => $userId,
            'username' => $username,
            'role' => $role,
            'fullName' => $fullName,
            'message' => 'Account created successfully'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Failed to create account. Please try again.'
        ]);
    }

    $insertStmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred during registration. Please try again.',
        'error' => $e->getMessage()
    ]);
}
