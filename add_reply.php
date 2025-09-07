<?php
/**
 * Forum Reply Handler
 * 
 * Securely processes new forum replies with proper validation,
 * error handling, and security measures.
 */

// Include database connection
require_once 'db_connect.php';

// Initialize response array
$response = [
    'success' => false,
    'message' => '',
    'data' => null
];

try {
    // Check for POST request
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method. Only POST requests are allowed.');
    }
    
    // Start session if not already started
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    
    // Check if user is logged in (assuming auth system stores user ID in session)
    if (!isset($_SESSION['user_id'])) {
        throw new Exception('You must be logged in to reply to posts.');
    }
    
    // Get authenticated user ID from session
    $replied_by = (int)$_SESSION['user_id'];
    
    // Validate required fields
    if (!isset($_POST['post_id']) || empty($_POST['post_id'])) {
        throw new Exception('Post ID is required.');
    }
    
    if (!isset($_POST['reply']) || empty($_POST['reply'])) {
        throw new Exception('Reply content cannot be empty.');
    }
    
    // Sanitize and validate input
    $post_id = filter_var($_POST['post_id'], FILTER_VALIDATE_INT);
    if ($post_id === false || $post_id <= 0) {
        throw new Exception('Invalid post ID.');
    }
    
    $reply_content = trim($_POST['reply']);
    if (strlen($reply_content) < 2) {
        throw new Exception('Reply is too short.');
    }
    
    if (strlen($reply_content) > 10000) {
        throw new Exception('Reply exceeds maximum length.');
    }
    
    // Verify the post exists before adding a reply
    $check_post = $conn->prepare("SELECT id FROM forum_posts WHERE id = ? AND status = 'active'");
    if (!$check_post) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $check_post->bind_param('i', $post_id);
    $check_post->execute();
    $post_result = $check_post->get_result();
    
    if ($post_result->num_rows === 0) {
        throw new Exception('The post you are trying to reply to does not exist or has been removed.');
    }
    $check_post->close();
    
    // Prepare statement for inserting reply
    $stmt = $conn->prepare("INSERT INTO forum_replies (post_id, reply_content, replied_by, created_at) VALUES (?, ?, ?, NOW())");
    if (!$stmt) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    // Bind parameters and execute
    $stmt->bind_param('isi', $post_id, $reply_content, $replied_by);
    
    if (!$stmt->execute()) {
        throw new Exception('Failed to add reply: ' . $stmt->error);
    }
    
    // Get the new reply ID
    $reply_id = $stmt->insert_id;
    $stmt->close();
    
    // Update the post's last activity timestamp
    $update_post = $conn->prepare("UPDATE forum_posts SET last_activity = NOW(), reply_count = reply_count + 1 WHERE id = ?");
    if (!$update_post) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $update_post->bind_param('i', $post_id);
    $update_post->execute();
    $update_post->close();
    
    // Get user details for the response
    $user_query = $conn->prepare("SELECT username, avatar FROM users WHERE id = ?");
    if (!$user_query) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $user_query->bind_param('i', $replied_by);
    $user_query->execute();
    $user_data = $user_query->get_result()->fetch_assoc();
    $user_query->close();
    
    // Build success response with helpful data
    $response['success'] = true;
    $response['message'] = 'Reply added successfully.';
    $response['data'] = [
        'reply_id' => $reply_id,
        'post_id' => $post_id,
        'content' => $reply_content,
        'user_id' => $replied_by,
        'username' => $user_data['username'],
        'avatar' => $user_data['avatar'],
        'created_at' => date('Y-m-d H:i:s')
    ];
    
} catch (Exception $e) {
    // Set error message in response
    $response['message'] = $e->getMessage();
    
    // Log the error
    error_log('Forum reply error: ' . $e->getMessage());
} finally {
    // Close connection if open
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    
    // Return JSON response
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}
?>