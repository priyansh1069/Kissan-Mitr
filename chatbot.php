<?php
$host = 'localhost';
$db = 'chatbot';
$user = 'root'; // update if needed
$pass = '';     // update if needed

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
} catch (PDOException $e) {
    echo "Database connection failed: " . $e->getMessage();
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = strtolower(trim($_POST['message'] ?? ''));

    $stmt = $pdo->prepare("SELECT reply FROM responses WHERE LOWER(keyword) = :input");
    $stmt->execute(['input' => $input]);
    $response = $stmt->fetch(PDO::FETCH_ASSOC);

    echo $response ? $response['reply'] : "Sorry, I don’t have an answer for that yet.";
}
?>
