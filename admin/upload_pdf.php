<?php
session_start();
// Simple authentication (replace with your own)
if (!isset($_SESSION['admin']) || $_SESSION['admin'] !== true) {
    header('HTTP/1.0 403 Forbidden');
    die('Access denied');
}

include_once '../config/database.php';
include_once '../config/helpers.php';

$database = new Database();
$db = $database->getConnection();

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get form data
    $title = sanitize($_POST['title']);
    $description = sanitize($_POST['description']);
    $category_id = intval($_POST['category_id']);
    $publication_date = $_POST['publication_date'];
    $is_featured = isset($_POST['is_featured']) ? 1 : 0;
    
    // Check if PDF was uploaded
    if (!isset($_FILES['pdf_file']) || $_FILES['pdf_file']['error'] !== UPLOAD_ERR_OK) {
        $response['message'] = 'Please upload a PDF file';
        echo json_encode($response);
        exit;
    }
    
    $pdfFile = $_FILES['pdf_file'];
    
    // Validate PDF
    $allowedTypes = ['application/pdf'];
    $maxSize = 50 * 1024 * 1024; // 50MB
    
    if (!in_array($pdfFile['type'], $allowedTypes)) {
        $response['message'] = 'Only PDF files are allowed';
        echo json_encode($response);
        exit;
    }
    
    if ($pdfFile['size'] > $maxSize) {
        $response['message'] = 'File size exceeds 50MB limit';
        echo json_encode($response);
        exit;
    }
    
    try {
        // Read PDF content
        $pdfContent = file_get_contents($pdfFile['tmp_name']);
        
        // Generate slug from title
        $slug = generateSlug($title);
        
        // Insert into database
        $query = "INSERT INTO newspapers 
                  (title, slug, description, category_id, publication_date, 
                   pdf_content, pdf_filename, pdf_size, pdf_mime_type, is_featured) 
                  VALUES 
                  (:title, :slug, :description, :category_id, :publication_date, 
                   :pdf_content, :pdf_filename, :pdf_size, :pdf_mime_type, :is_featured)";
        
        $stmt = $db->prepare($query);
        
        $stmt->bindParam(':title', $title);
        $stmt->bindParam(':slug', $slug);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':category_id', $category_id, PDO::PARAM_INT);
        $stmt->bindParam(':publication_date', $publication_date);
        $stmt->bindParam(':pdf_content', $pdfContent, PDO::PARAM_LOB);
        $stmt->bindParam(':pdf_filename', $pdfFile['name']);
        $stmt->bindParam(':pdf_size', $pdfFile['size'], PDO::PARAM_INT);
        $stmt->bindParam(':pdf_mime_type', $pdfFile['type']);
        $stmt->bindParam(':is_featured', $is_featured, PDO::PARAM_BOOL);
        
        if ($stmt->execute()) {
            $response['success'] = true;
            $response['message'] = 'Newspaper uploaded successfully';
            $response['id'] = $db->lastInsertId();
        } else {
            $response['message'] = 'Failed to insert into database';
        }
        
    } catch(PDOException $e) {
        $response['message'] = 'Database error: ' . $e->getMessage();
    }
}

echo json_encode($response);
?>