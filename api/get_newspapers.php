<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../config/database.php';
include_once '../config/helpers.php';

$database = new Database();
$db = $database->getConnection();

// Get parameters
$category = isset($_GET['category']) ? sanitize($_GET['category']) : 'all';
$page = isset($_GET['page']) ? intval($_GET['page']) : 1;
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
$offset = ($page - 1) * $limit;

try {
    if ($category === 'all') {
        $query = "SELECT n.*, c.name as category_name, c.icon_class, c.color_code 
                  FROM newspapers n 
                  JOIN categories c ON n.category_id = c.category_id 
                  WHERE n.status = 'published' 
                  ORDER BY n.published_at DESC 
                  LIMIT :limit OFFSET :offset";
        
        $stmt = $db->prepare($query);
    } else {
        $query = "SELECT n.*, c.name as category_name, c.icon_class, c.color_code 
                  FROM newspapers n 
                  JOIN categories c ON n.category_id = c.category_id 
                  WHERE c.slug = :category AND n.status = 'published' 
                  ORDER BY n.published_at DESC 
                  LIMIT :limit OFFSET :offset";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':category', $category);
    }
    
    $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    
    $newspapers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get total count for pagination
    if ($category === 'all') {
        $totalQuery = "SELECT COUNT(*) as total FROM newspapers WHERE status = 'published'";
        $totalStmt = $db->prepare($totalQuery);
    } else {
        $totalQuery = "SELECT COUNT(*) as total FROM newspapers n 
                       JOIN categories c ON n.category_id = c.category_id 
                       WHERE c.slug = :category AND n.status = 'published'";
        $totalStmt = $db->prepare($totalQuery);
        $totalStmt->bindParam(':category', $category);
    }
    
    $totalStmt->execute();
    $totalRow = $totalStmt->fetch(PDO::FETCH_ASSOC);
    $total = $totalRow['total'];
    
    // Format response
    $response = [
        'success' => true,
        'data' => $newspapers,
        'pagination' => [
            'current_page' => $page,
            'per_page' => $limit,
            'total_items' => $total,
            'total_pages' => ceil($total / $limit)
        ]
    ];
    
    http_response_code(200);
    echo json_encode($response);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error',
        'error' => $e->getMessage()
    ]);
}
?>