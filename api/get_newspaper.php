<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/database.php';
include_once '../config/helpers.php';

$database = new Database();
$db = $database->getConnection();

$slug = isset($_GET['slug']) ? sanitize($_GET['slug']) : '';

if (empty($slug)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Newspaper slug is required']);
    exit;
}

try {
    // Get newspaper details
    $query = "SELECT n.*, c.name as category_name, c.icon_class, c.color_code 
              FROM newspapers n 
              JOIN categories c ON n.category_id = c.category_id 
              WHERE n.slug = :slug AND n.status = 'published'";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':slug', $slug);
    $stmt->execute();
    
    $newspaper = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($newspaper) {
        // Increment view count
        $updateQuery = "UPDATE newspapers SET view_count = view_count + 1 WHERE newspaper_id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->bindParam(':id', $newspaper['newspaper_id']);
        $updateStmt->execute();
        
        echo json_encode([
            'success' => true,
            'data' => $newspaper
        ]);
    } else {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Newspaper not found']);
    }
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error',
        'error' => $e->getMessage()
    ]);
}
?>