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
$role = isset($_POST['role']) ? trim($_POST['role']) : '';
$rememberMe = isset($_POST['rememberMe']) ? $_POST['rememberMe'] === 'true' : false;

// Validate input
if (empty($username) || empty($password) || empty($role)) {
    echo json_encode([
        'success' => false,
        'message' => 'Username, password, and role are required'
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

    // Prepare SQL statement to prevent SQL injection
    $stmt = $conn->prepare("SELECT id, username, password, role, full_name, email FROM users WHERE username = ? AND role = ? AND is_active = 1");
    $stmt->bind_param("ss", $username, $role);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();

        // Verify password (assuming passwords are hashed with password_hash())
        if (password_verify($password, $user['password'])) {
            // Login successful
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['full_name'] = $user['full_name'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['logged_in'] = true;

            // Set session timeout (30 minutes)
            $_SESSION['last_activity'] = time();

            // Update last login timestamp
            $updateStmt = $conn->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
            $updateStmt->bind_param("i", $user['id']);
            $updateStmt->execute();
            $updateStmt->close();

            echo json_encode([
                'success' => true,
                'userId' => $user['id'],
                'username' => $user['username'],
                'role' => $user['role'],
                'fullName' => $user['full_name'],
                'message' => 'Login successful'
            ]);
        } else {
            // Invalid password
            echo json_encode([
                'success' => false,
                'message' => 'Invalid username or password'
            ]);
        }
    } else {
        // User not found or role mismatch
        echo json_encode([
            'success' => false,
            'message' => 'Invalid username or password'
        ]);
    }

    $stmt->close();
    closeDBConnection($conn);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred during login. Please try again.'
    ]);
}
