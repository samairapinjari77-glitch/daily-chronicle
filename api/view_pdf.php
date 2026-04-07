<?php
header("Access-Control-Allow-Origin: *");

include_once '../config/database.php';
include_once '../config/helpers.php';

$database = new Database();
$db = $database->getConnection();

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid newspaper ID']);
    exit;
}

try {
    // Get newspaper PDF data
    $query = "SELECT pdf_content, pdf_filename, pdf_mime_type, pdf_size, title 
              FROM newspapers 
              WHERE newspaper_id = :id AND status = 'published'";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->execute();
    
    $newspaper = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($newspaper && $newspaper['pdf_content']) {
        // Display PDF in browser
        header('Content-Type: ' . $newspaper['pdf_mime_type']);
        header('Content-Disposition: inline; filename="' . $newspaper['pdf_filename'] . '"');
        header('Content-Length: ' . $newspaper['pdf_size']);
        header('Cache-Control: private, max-age=0, must-revalidate');
        header('Pragma: public');
        
        echo $newspaper['pdf_content'];
        exit;
        
    } else {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'PDF not found']);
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