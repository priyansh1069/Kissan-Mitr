<?php
/**
 * Add to Cart Script
 * 
 * This script handles adding items to a user's shopping cart
 * with proper validation, security and error handling.
 */

// Include database connection
require_once 'db_connect.php';

// Initialize response array
$response = [
    'success' => false,
    'message' => ''
];

try {
    // Validate request method
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method. Only POST is allowed.');
    }
    
    // Validate required fields
    if (!isset($_POST['user_id']) || empty($_POST['user_id'])) {
        throw new Exception('User ID is required');
    }
    
    if (!isset($_POST['product_name']) || empty($_POST['product_name'])) {
        throw new Exception('Product name is required');
    }
    
    // Sanitize and validate input
    $user_id = filter_var($_POST['user_id'], FILTER_VALIDATE_INT);
    if ($user_id === false || $user_id <= 0) {
        throw new Exception('Invalid user ID');
    }
    
    $product_name = trim($_POST['product_name']);
    if (strlen($product_name) > 255) {
        throw new Exception('Product name is too long');
    }
    
    // Optional: Validate that user exists
    // $user_check = $conn->prepare("SELECT id FROM users WHERE id = ?");
    // $user_check->bind_param('i', $user_id);
    // $user_check->execute();
    // if ($user_check->get_result()->num_rows === 0) {
    //     throw new Exception('User not found');
    // }
    
    // Optional: Get product details including price
    // $product_check = $conn->prepare("SELECT id, price FROM products WHERE name = ?");
    // $product_check->bind_param('s', $product_name);
    // $product_check->execute();
    // $product = $product_check->get_result()->fetch_assoc();
    
    // Get quantity (default to 1 if not provided)
    $quantity = isset($_POST['quantity']) ? filter_var($_POST['quantity'], FILTER_VALIDATE_INT) : 1;
    if ($quantity === false || $quantity <= 0) {
        $quantity = 1;
    }
    
    // Prepare SQL statement
    $stmt = $conn->prepare("INSERT INTO cart_items (user_id, product_name, quantity, added_at) VALUES (?, ?, ?, NOW())");
    if (!$stmt) {
        throw new Exception('Failed to prepare statement: ' . $conn->error);
    }
    
    // Bind parameters and execute
    $stmt->bind_param('isi', $user_id, $product_name, $quantity);
    
    if (!$stmt->execute()) {
        throw new Exception('Failed to add item to cart: ' . $stmt->error);
    }
    
    // Check if item was actually inserted
    if ($stmt->affected_rows <= 0) {
        throw new Exception('Failed to add item to cart');
    }
    
    // Success response
    $response['success'] = true;
    $response['message'] = 'Item successfully added to cart';
    $response['cart_item_id'] = $stmt->insert_id;
    
    // Close statement
    $stmt->close();
    
} catch (Exception $e) {
    // Set error message
    $response['message'] = $e->getMessage();
    
    // Log error
    error_log('Add to cart error: ' . $e->getMessage());
} finally {
    // Close connection
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    
    // Return response
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}
?>