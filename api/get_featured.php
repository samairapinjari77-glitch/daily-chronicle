<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

try {
    $query = "SELECT n.*, c.name as category_name, c.icon_class, c.color_code 
              FROM newspapers n 
              JOIN categories c ON n.category_id = c.category_id 
              WHERE n.is_featured = 1 AND n.status = 'published' 
              ORDER BY n.published_at DESC 
              LIMIT 6";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    $featured = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'data' => $featured
    ]);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error'
    ]);
}
?>