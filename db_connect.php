<?php
/**
 * Database Connection Configuration
 * 
 * This file handles database connection for the Kissanmitr application
 * with proper error handling and configuration management.
 */

// Database configuration - ideally these would be in a separate config file
// that's not tracked in version control
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'kissanmitr');
define('DB_CHARSET', 'utf8mb4');

/**
 * Establishes a database connection with error handling
 * 
 * @return mysqli Database connection object
 */
function getDbConnection() {
    static $conn = null;
    
    // Return existing connection if available
    if ($conn !== null) {
        return $conn;
    }
    
    // Set error reporting mode
    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    
    try {
        // Create new connection
        $conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME);
        
        // Set character set
        $conn->set_charset(DB_CHARSET);
        
        // Disable autocommit for better transaction control (optional)
        // $conn->autocommit(false);
        
        return $conn;
    } catch (mysqli_sql_exception $e) {
        // Log the error (don't expose details to users in production)
        error_log("Database connection error: " . $e->getMessage());
        
        // In production, show a generic error message
        if ($_SERVER['SERVER_NAME'] !== 'localhost' && $_SERVER['SERVER_NAME'] !== '127.0.0.1') {
            die("A database error occurred. Please try again later or contact support.");
        } else {
            // Show detailed error in development
            die("Connection failed: " . $e->getMessage());
        }
    }
}

// Get the database connection
$conn = getDbConnection();
?>