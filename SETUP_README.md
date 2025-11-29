# Utility Management System - Authentication Setup

## Overview

This authentication system provides role-based access control with the following features:

- **Role Selection Page**: Users select their role before login
- **Login Page**: Role-specific login with username/password
- **Backend Authentication**: PHP + MySQL for secure authentication
- **Session Management**: Automatic session timeout (30 minutes)

## Roles Available

1. **Admin** - Manage system settings, users, and configurations
2. **Manager** - View reports, analytics, and customer information
3. **Field Officer** - Track and manage field operations and meters
4. **Cashier** - Handle payments, bills, and generate invoices

## Setup Instructions

### 1. Database Setup

#### Install MySQL

Make sure MySQL is installed and running on your system.

#### Create Database

Run the SQL script to create the database and tables:

```bash
mysql -u root -p < backend/database.sql
```

Or manually execute the SQL commands:

1. Open MySQL Workbench or phpMyAdmin
2. Import `backend/database.sql`
3. The script will create:
   - Database: `utility_management_system`
   - Table: `users` (with sample users)
   - Table: `login_attempts` (for security tracking)
   - Table: `user_sessions` (for session management)

#### Default Test Accounts

All accounts use password: **password123**

- **Admin**: username: `admin`
- **Manager**: username: `manager`
- **Field Officer**: username: `officer`
- **Cashier**: username: `cashier`

### 2. PHP Configuration

#### Update Database Credentials

Edit `backend/config.php` and update your MySQL credentials:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'your_mysql_username');
define('DB_PASS', 'your_mysql_password');
define('DB_NAME', 'utility_management_system');
```

### 3. Web Server Setup

#### Option A: Using XAMPP

1. Copy the project folder to `C:\xampp\htdocs\`
2. Start Apache and MySQL from XAMPP Control Panel
3. Access the application at: `http://localhost/Utility Mgt System/index.html`

#### Option B: Using WAMP

1. Copy the project folder to `C:\wamp64\www\`
2. Start WAMP server
3. Access the application at: `http://localhost/Utility Mgt System/index.html`

#### Option C: Using PHP Built-in Server

Navigate to project directory and run:

```bash
php -S localhost:8000
```

Access at: `http://localhost:8000/index.html`

### 4. File Structure

```
Utility Mgt System/
├── index.html              # Role selection page (entry point)
├── login.html              # Login page
├── role-selection.css      # Styles for role selection
├── role-selection.js       # Role selection logic
├── login.css               # Login page styles
├── login.js                # Login page logic
├── backend/
│   ├── config.php          # Database configuration
│   ├── login.php           # Login API endpoint
│   ├── logout.php          # Logout API endpoint
│   ├── auth_helper.php     # Authentication helper functions
│   └── database.sql        # Database schema and sample data
└── Roles/                  # Role-specific dashboards
    ├── admin-dashboard/
    ├── manager-dashboard/
    ├── Field-officer dashboard/
    └── Cashier Dashboard/
```

## User Flow

1. **User visits** `index.html` → **Selects Role** (Admin, Manager, Field Officer, or Cashier)
2. **Redirected to** `login.html` → **Enters credentials**
3. **Backend validates** credentials via `backend/login.php`
4. **On success** → Redirected to role-specific dashboard
5. **Session maintained** for 30 minutes of inactivity

## Security Features

- ✅ Password hashing with PHP `password_hash()`
- ✅ SQL injection prevention with prepared statements
- ✅ Role-based access control
- ✅ Session timeout (30 minutes)
- ✅ CSRF protection ready
- ✅ Login attempt tracking

## Protecting Dashboard Pages

To protect your dashboard pages, add this at the top of each PHP file:

```php
<?php
require_once '../backend/auth_helper.php';

// Protect page and require specific role
protectPageWithRole('admin'); // Change role as needed
?>
```

Or for pages that allow multiple roles:

```php
<?php
require_once '../backend/auth_helper.php';

// Protect page
protectPage();

// Check if user has required role
if (!hasAnyRole(['admin', 'manager'])) {
    header('Location: ../unauthorized.html');
    exit;
}
?>
```

## Creating New Users

Use this PHP snippet to generate password hashes:

```php
<?php
$password = 'your_password_here';
$hashed = password_hash($password, PASSWORD_DEFAULT);
echo $hashed;
?>
```

Then insert into database:

```sql
INSERT INTO users (username, password, role, full_name, email)
VALUES ('newuser', 'hashed_password_here', 'admin', 'Full Name', 'email@example.com');
```

## Troubleshooting

### "Database connection failed"

- Check MySQL is running
- Verify credentials in `backend/config.php`
- Ensure database exists

### "Invalid username or password"

- Check credentials match database
- Ensure role matches (case-sensitive)
- Verify user account is active (`is_active = 1`)

### Login page doesn't load

- Check PHP is installed and running
- Verify file paths in JavaScript
- Check browser console for errors

### Redirects not working

- Ensure sessions are enabled in PHP
- Check file paths in `login.js` match your structure
- Verify dashboard files exist

## Next Steps

1. ✅ Test the login flow with all roles
2. Update dashboard pages to use session protection
3. Customize the design as needed
4. Add password reset functionality
5. Implement "Remember Me" feature
6. Add user registration (if needed)
7. Set up proper SSL/HTTPS for production

## Support

For issues or questions, check:

- PHP error logs
- Browser console
- MySQL error logs
- Network tab in browser DevTools
