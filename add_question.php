<?php
/**
 * Forum Post Creation Handler
 * 
 * Securely processes new forum posts with proper validation,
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
        throw new Exception('You must be logged in to create a post.');
    }
    
    // Get authenticated user ID from session
    $posted_by = (int)$_SESSION['user_id'];
    
    // Validate required fields
    if (!isset($_POST['title']) || empty(trim($_POST['title']))) {
        throw new Exception('Post title is required.');
    }
    
    if (!isset($_POST['content']) || empty(trim($_POST['content']))) {
        throw new Exception('Post content cannot be empty.');
    }
    
    // Sanitize and validate input
    $title = trim($_POST['title']);
    if (strlen($title) < 5) {
        throw new Exception('Title must be at least 5 characters long.');
    }
    
    if (strlen($title) > 255) {
        throw new Exception('Title exceeds maximum length of 255 characters.');
    }
    
    $content = trim($_POST['content']);
    if (strlen($content) < 10) {
        throw new Exception('Content must be at least 10 characters long.');
    }
    
    if (strlen($content) > 50000) {
        throw new Exception('Content exceeds maximum length.');
    }
    
    // Optional: Check for spam or duplicate posts
    $check_duplicate = $conn->prepare("SELECT id FROM forum_posts WHERE posted_by = ? AND title = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)");
    if (!$check_duplicate) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $check_duplicate->bind_param('is', $posted_by, $title);
    $check_duplicate->execute();
    $duplicate_result = $check_duplicate->get_result();
    
    if ($duplicate_result->num_rows > 0) {
        throw new Exception('You recently created a similar post. Please wait before posting again.');
    }
    $check_duplicate->close();
    
    // Get optional category if provided
    $category_id = null;
    if (isset($_POST['category_id']) && !empty($_POST['category_id'])) {
        $category_id = filter_var($_POST['category_id'], FILTER_VALIDATE_INT);
        if ($category_id === false || $category_id <= 0) {
            throw new Exception('Invalid category ID.');
        }
        
        // Verify category exists
        $check_category = $conn->prepare("SELECT id FROM forum_categories WHERE id = ?");
        $check_category->bind_param('i', $category_id);
        $check_category->execute();
        if ($check_category->get_result()->num_rows === 0) {
            throw new Exception('Selected category does not exist.');
        }
        $check_category->close();
    }
    
    // Get post tags if provided
    $tags = null;
    if (isset($_POST['tags']) && !empty($_POST['tags'])) {
        // Sanitize tags
        $tags = trim($_POST['tags']);
        if (strlen($tags) > 255) {
            throw new Exception('Tags exceed maximum length.');
        }
    }
    
    // Begin transaction
    $conn->begin_transaction();
    
    // Prepare statement for inserting post
    $stmt = $conn->prepare("INSERT INTO forum_posts (title, content, posted_by, category_id, tags, created_at, last_activity, status) 
                           VALUES (?, ?, ?, ?, ?, NOW(), NOW(), 'active')");
    if (!$stmt) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    // Bind parameters and execute
    $stmt->bind_param('ssiss', $title, $content, $posted_by, $category_id, $tags);
    
    if (!$stmt->execute()) {
        throw new Exception('Failed to create post: ' . $stmt->error);
    }
    
    // Get the new post ID
    $post_id = $stmt->insert_id;
    $stmt->close();
    
    // Update user's post count
    $update_user = $conn->prepare("UPDATE users SET post_count = post_count + 1, last_activity = NOW() WHERE id = ?");
    if (!$update_user) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $update_user->bind_param('i', $posted_by);
    $update_user->execute();
    $update_user->close();
    
    // Commit transaction
    $conn->commit();
    
    // Get user details for the response
    $user_query = $conn->prepare("SELECT username, avatar FROM users WHERE id = ?");
    if (!$user_query) {
        throw new Exception('Database error: ' . $conn->error);
    }
    
    $user_query->bind_param('i', $posted_by);
    $user_query->execute();
    $user_data = $user_query->get_result()->fetch_assoc();
    $user_query->close();
    
    // Build success response with helpful data
    $response['success'] = true;
    $response['message'] = 'New question posted successfully.';
    $response['data'] = [
        'post_id' => $post_id,
        'title' => $title, 
        'content' => $content,
        'user_id' => $posted_by,
        'username' => $user_data['username'],
        'avatar' => $user_data['avatar'],
        'category_id' => $category_id,
        'tags' => $tags,
        'created_at' => date('Y-m-d H:i:s'),
        'url' => '/forum/post.php?id=' . $post_id
    ];
    
} catch (Exception $e) {
    // Rollback transaction if active
    if (isset($conn) && $conn instanceof mysqli && $conn->ping()) {
        $conn->rollback();
    }
    
    // Set error message in response
    $response['message'] = $e->getMessage();
    
    // Log the error
    error_log('Forum post creation error: ' . $e->getMessage());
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