<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../config/helpers.php';

$database = new Database();
$db = $database->getConnection();

// Get POST data
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->email) || !validateEmail($data->email)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Valid email is required']);
    exit;
}

$email = sanitize($data->email);

try {
    // Check if already subscribed
    $checkQuery = "SELECT subscription_id FROM newsletter_subscriptions WHERE email = :email";
    $checkStmt = $db->prepare($checkQuery);
    $checkStmt->bindParam(':email', $email);
    $checkStmt->execute();
    
    if ($checkStmt->rowCount() > 0) {
        // Update existing subscription
        $updateQuery = "UPDATE newsletter_subscriptions SET is_active = 1, subscribed_at = NOW() WHERE email = :email";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->bindParam(':email', $email);
        $updateStmt->execute();
        
        $message = "You're already subscribed! We've reactivated your subscription.";
    } else {
        // Insert new subscription
        $insertQuery = "INSERT INTO newsletter_subscriptions (email, subscribed_at) VALUES (:email, NOW())";
        $insertStmt = $db->prepare($insertQuery);
        $insertStmt->bindParam(':email', $email);
        $insertStmt->execute();
        
        $message = "Thank you for subscribing to our newsletter!";
    }
    
    echo json_encode([
        'success' => true,
        'message' => $message
    ]);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Subscription failed',
        'error' => $e->getMessage()
    ]);
}
?>