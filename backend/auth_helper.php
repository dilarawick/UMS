<?php
session_start();

// Check if user is logged in
function isLoggedIn()
{
    return isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true;
}

// Check session timeout (30 minutes)
function checkSessionTimeout()
{
    $timeout = 1800; // 30 minutes in seconds

    if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > $timeout)) {
        // Session expired
        session_unset();
        session_destroy();
        return false;
    }

    $_SESSION['last_activity'] = time();
    return true;
}

// Verify user has required role
function hasRole($requiredRole)
{
    if (!isLoggedIn()) {
        return false;
    }

    return isset($_SESSION['role']) && $_SESSION['role'] === $requiredRole;
}

// Check if user has any of the specified roles
function hasAnyRole($roles)
{
    if (!isLoggedIn()) {
        return false;
    }

    return isset($_SESSION['role']) && in_array($_SESSION['role'], $roles);
}

// Protect page - redirect if not logged in
function protectPage($redirectUrl = '../login.html')
{
    if (!isLoggedIn() || !checkSessionTimeout()) {
        header('Location: ' . $redirectUrl);
        exit;
    }
}

// Protect page with role check
function protectPageWithRole($requiredRole, $redirectUrl = '../login.html')
{
    if (!isLoggedIn() || !checkSessionTimeout()) {
        header('Location: ' . $redirectUrl);
        exit;
    }

    if (!hasRole($requiredRole)) {
        header('Location: ../unauthorized.html');
        exit;
    }
}

// Get current user info
function getCurrentUser()
{
    if (!isLoggedIn()) {
        return null;
    }

    return [
        'id' => $_SESSION['user_id'] ?? null,
        'username' => $_SESSION['username'] ?? null,
        'role' => $_SESSION['role'] ?? null,
        'full_name' => $_SESSION['full_name'] ?? null,
        'email' => $_SESSION['email'] ?? null
    ];
}
