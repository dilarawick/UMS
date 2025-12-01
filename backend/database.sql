-- Create database
CREATE DATABASE IF NOT EXISTS utility_management_system;
USE utility_management_system;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'field-officer', 'cashier') NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_username (username),
    INDEX idx_role (role)
);

-- Insert sample users (password: 'password123' for all)
-- Note: In production, always use strong passwords and proper hashing
INSERT INTO users (username, password, role, full_name, email) VALUES
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'System Administrator', 'admin@ums.com'),
('manager', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'manager', 'John Manager', 'manager@ums.com'),
('officer', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'field-officer', 'Field Officer', 'officer@ums.com'),
('cashier', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'cashier', 'Jane Cashier', 'cashier@ums.com');

-- Login attempts tracking (for security)
CREATE TABLE IF NOT EXISTS login_attempts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    ip_address VARCHAR(45),
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    success TINYINT(1) DEFAULT 0,
    INDEX idx_username (username),
    INDEX idx_attempted_at (attempted_at)
);

-- User sessions table (optional, for tracking active sessions)
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    session_token VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_token (session_token)
);

-- Customers table for customer information management
CREATE TABLE IF NOT EXISTS customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    meter_number VARCHAR(50) UNIQUE NOT NULL,
    connection_type VARCHAR(50) NOT NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_meter_number (meter_number),
    INDEX idx_email (email),
    INDEX idx_status (status)
);

-- note --
-- note -- 
-- new tables by Maleesha --

-- AdminStaff Table
CREATE TABLE IF NOT EXISTS admin_staff (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL, 
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_admin_user_id (user_id)
);

-- FieldOfficers Table
CREATE TABLE IF NOT EXISTS field_officers (
    officer_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    officer_code VARCHAR(20) UNIQUE NOT NULL,
    utility_type ENUM('Electricity', 'Water', 'Both') NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_officer_user_id (user_id)
);

-- Meters Table
CREATE TABLE IF NOT EXISTS meters (
    meter_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL, 
    meter_number VARCHAR(50) UNIQUE NOT NULL, 
    utility_type ENUM('Electricity', 'Water') NOT NULL,
    install_date DATE NOT NULL,
    status ENUM('active', 'removed', 'faulty') DEFAULT 'active',
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_utility_type (utility_type),
    INDEX idx_customer_meter (customer_id)
);

-- Readings Table (This replaces the simple meter_readings table from the previous step)
CREATE TABLE IF NOT EXISTS readings (
    reading_id INT PRIMARY KEY AUTO_INCREMENT,
    meter_id INT NOT NULL,
    officer_id INT NULL, 
    reading_date DATE NOT NULL, 
    prev_reading DECIMAL(12, 3) NULL,  
    curr_reading DECIMAL(12, 3) NOT NULL, 
    units_used DECIMAL(12, 3) NULL, 
    total_amount DECIMAL(10, 2) NULL, 
    is_calculated TINYINT(1) DEFAULT 0, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (meter_id) REFERENCES meters(meter_id) ON DELETE RESTRICT,
    FOREIGN KEY (officer_id) REFERENCES field_officers(officer_id) ON DELETE SET NULL,
    UNIQUE KEY uk_meter_date (meter_id, reading_date)
);

-- ElectricityBills Table
CREATE TABLE IF NOT EXISTS electricity_bills (
    ebill_id INT PRIMARY KEY AUTO_INCREMENT,
    meter_id INT NOT NULL, 
    reading_id INT NOT NULL, 
    billing_month DATE NOT NULL, 
    due_date DATE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('paid', 'partially-paid', 'pending', 'cancelled') DEFAULT 'pending',
    admin_id INT NULL, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (meter_id) REFERENCES meters(meter_id) ON DELETE RESTRICT,
    FOREIGN KEY (reading_id) REFERENCES readings(reading_id) ON DELETE RESTRICT,
    FOREIGN KEY (admin_id) REFERENCES admin_staff(admin_id) ON DELETE SET NULL,
    UNIQUE KEY uk_ebill_reading (reading_id) 
);

-- WaterBills Table
CREATE TABLE IF NOT EXISTS water_bills (
    wbill_id INT PRIMARY KEY AUTO_INCREMENT,
    meter_id INT NOT NULL, 
    reading_id INT NOT NULL, 
    billing_month DATE NOT NULL,
    due_date DATE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('paid', 'partially-paid', 'pending', 'cancelled') DEFAULT 'pending',
    admin_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (meter_id) REFERENCES meters(meter_id) ON DELETE RESTRICT,
    FOREIGN KEY (reading_id) REFERENCES readings(reading_id) ON DELETE RESTRICT,
    FOREIGN KEY (admin_id) REFERENCES admin_staff(admin_id) ON DELETE SET NULL,
    UNIQUE KEY uk_wbill_reading (reading_id)
);

USE utility_management_system;

CREATE TABLE IF NOT EXISTS tariff_plans (
    tariff_id INT PRIMARY KEY AUTO_INCREMENT,
    utility_type ENUM('Electricity', 'Water') NOT NULL,
    slab_start DECIMAL(10, 2) NOT NULL, 
    slab_end DECIMAL(10, 2) NULL,
    unit_rate DECIMAL(6, 4) NOT NULL, 
    fixed_charge DECIMAL(8, 2) DEFAULT 0.00,
    tax_rate DECIMAL(5, 4) DEFAULT 0.00, 
    admin_id INT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    FOREIGN KEY (admin_id) REFERENCES admin_staff(admin_id) ON DELETE SET NULL,
    UNIQUE KEY uk_tariff_plan (utility_type, slab_start, start_date)
);

INSERT INTO tariff_plans (utility_type, slab_start, slab_end, unit_rate, fixed_charge, tax_rate, admin_id, start_date) VALUES
('Electricity', 0, 50, 5.0000, 100.00, 0.1000, 1, '2025-01-01'),
('Electricity', 51, 100, 10.0000, 100.00, 0.1000, 1, '2025-01-01'),
('Electricity', 101, NULL, 15.0000, 100.00, 0.1000, 1, '2025-01-01'),
('Water', 0, 10, 20.0000, 50.00, 0.0500, 1, '2025-01-01'),
('Water', 11, NULL, 45.0000, 50.00, 0.0500, 1, '2025-01-01');


-- Managers Table 
CREATE TABLE IF NOT EXISTS managers (
    manager_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_manager_user_id (user_id)
);

-- Insert sample Manager
INSERT INTO managers (user_id, full_name, email)
SELECT id, full_name, email FROM users WHERE role = 'manager' AND NOT EXISTS (SELECT 1 FROM managers WHERE user_id = users.id);


-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
    report_id INT PRIMARY KEY AUTO_INCREMENT,
    manager_id INT NULL,
    report_type VARCHAR(100) NOT NULL,
    generated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    summary TEXT,
    file_path VARCHAR(255),
    FOREIGN KEY (manager_id) REFERENCES managers(manager_id) ON DELETE SET NULL
);