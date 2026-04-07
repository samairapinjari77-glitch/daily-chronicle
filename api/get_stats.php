<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

try {
    // Get total newspapers
    $query1 = "SELECT COUNT(*) as total FROM newspapers WHERE status = 'published'";
    $stmt1 = $db->prepare($query1);
    $stmt1->execute();
    $totalNewspapers = $stmt1->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get total categories
    $query2 = "SELECT COUNT(*) as total FROM categories WHERE is_active = 1";
    $stmt2 = $db->prepare($query2);
    $stmt2->execute();
    $totalCategories = $stmt2->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Get total downloads
    $query3 = "SELECT SUM(download_count) as total FROM newspapers WHERE status = 'published'";
    $stmt3 = $db->prepare($query3);
    $stmt3->execute();
    $totalDownloads = $stmt3->fetch(PDO::FETCH_ASSOC)['total'] ?: 0;
    
    // Get total views
    $query4 = "SELECT SUM(view_count) as total FROM newspapers WHERE status = 'published'";
    $stmt4 = $db->prepare($query4);
    $stmt4->execute();
    $totalViews = $stmt4->fetch(PDO::FETCH_ASSOC)['total'] ?: 0;
    
    // Get oldest newspaper year
    $query5 = "SELECT YEAR(MIN(publication_date)) as oldest_year FROM newspapers WHERE status = 'published'";
    $stmt5 = $db->prepare($query5);
    $stmt5->execute();
    $oldestYear = $stmt5->fetch(PDO::FETCH_ASSOC)['oldest_year'] ?: 1875;
    $currentYear = date('Y');
    $yearsOfHistory = $currentYear - $oldestYear + 1;
    
    echo json_encode([
        'success' => true,
        'data' => [
            'total_newspapers' => (int)$totalNewspapers,
            'total_categories' => (int)$totalCategories,
            'total_downloads' => (int)$totalDownloads,
            'total_views' => (int)$totalViews,
            'total_readers' => (int)($totalViews / 10), // Estimated readers
            'years_of_history' => $yearsOfHistory
        ]
    ]);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error',
        'error' => $e->getMessage()
    ]);
}
?>