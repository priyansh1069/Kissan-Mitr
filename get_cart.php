<?php
// Include database connection
require_once 'db_connect.php';

// Initialize response array
$response = [
    'success' => false,
    'data' => [],
    'message' => ''
];

try {
    // Validate user is logged in (you would replace this with your authentication check)
    session_start();
    if (!isset($_SESSION['user_id'])) {
        throw new Exception('User not authenticated');
    }
    
    // Get user ID from session (safer than hardcoding)
    $user_id = intval($_SESSION['user_id']);
    
    // Use prepared statements to prevent SQL injection
    $stmt = $conn->prepare("SELECT product_id, product_name, quantity, price FROM cart_items WHERE user_id = ?");
    if (!$stmt) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $stmt->bind_param('i', $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    // Process results
    $cart_items = [];
    if ($result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $cart_items[] = [
                'id' => $row['product_id'],
                'name' => $row['product_name'],
                'quantity' => $row['quantity'],
                'price' => $row['price'],
                'subtotal' => $row['price'] * $row['quantity']
            ];
        }
    }
    
    // Set success response
    $response['success'] = true;
    $response['data'] = $cart_items;
    $response['message'] = 'Cart items retrieved successfully';
    
    // Close statement
    $stmt->close();
    
} catch (Exception $e) {
    // Handle errors
    $response['message'] = $e->getMessage();
    
    // Log error (in production, use a proper logging system)
    error_log('Cart error: ' . $e->getMessage());
} finally {
    // Close connection if it exists and is not already closed
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    
    // Output response as JSON
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}
?>