<?php
session_start();

if (!isset($_SESSION['admin']) || $_SESSION['admin'] !== true) {
    header('Location: login.php');
    exit;
}

include_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

// Get categories
$catQuery = "SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order";
$catStmt = $db->prepare($catQuery);
$catStmt->execute();
$categories = $catStmt->fetchAll();

$success = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title_en = $_POST['title_en'] ?? '';
    $title_ur = $_POST['title_ur'] ?? '';
    $content_en = $_POST['content_en'] ?? '';
    $content_ur = $_POST['content_ur'] ?? '';
    $category_id = $_POST['category_id'] ?? 0;
    $author_name = $_POST['author_name'] ?? 'Admin';
    $is_breaking = isset($_POST['is_breaking']) ? 1 : 0;
    
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $title_en)));
    
    try {
        $query = "INSERT INTO newspapers (title_en, title_ur, slug, content_en, content_ur, category_id, author_name, is_breaking, status, published_at) 
                  VALUES (:title_en, :title_ur, :slug, :content_en, :content_ur, :category_id, :author_name, :is_breaking, 'published', NOW())";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':title_en', $title_en);
        $stmt->bindParam(':title_ur', $title_ur);
        $stmt->bindParam(':slug', $slug);
        $stmt->bindParam(':content_en', $content_en);
        $stmt->bindParam(':content_ur', $content_ur);
        $stmt->bindParam(':category_id', $category_id);
        $stmt->bindParam(':author_name', $author_name);
        $stmt->bindParam(':is_breaking', $is_breaking);
        
        if ($stmt->execute()) {
            $success = 'Article added successfully!';
        } else {
            $error = 'Failed to add article';
        }
    } catch(PDOException $e) {
        $error = 'Database error: ' . $e->getMessage();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Add Article - Roznama Admin</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f0f2f5; padding: 20px; }
        .container { max-width: 1000px; margin: 0 auto; }
        .header { background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
        .back-btn { padding: 10px 20px; background: #6c757d; color: white; text-decoration: none; border-radius: 5px; }
        .form-container { background: white; padding: 30px; border-radius: 10px; }
        .form-group { margin-bottom: 20px; }
        label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
        input, textarea, select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-size: 14px; }
        textarea { min-height: 150px; resize: vertical; }
        .row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .section-title { font-size: 18px; font-weight: bold; margin: 20px 0 15px; padding-bottom: 10px; border-bottom: 2px solid #8b0000; color: #8b0000; }
        .checkbox-group { display: flex; gap: 20px; margin: 20px 0; }
        .checkbox-group label { display: flex; align-items: center; gap: 8px; font-weight: normal; }
        .checkbox-group input { width: auto; }
        .submit-btn { padding: 12px 30px; background: #28a745; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; width: 100%; }
        .submit-btn:hover { background: #218838; }
        .success-message { background: #d4edda; color: #155724; padding: 12px; border-radius: 5px; margin-bottom: 20px; }
        .error-message { background: #f8d7da; color: #721c24; padding: 12px; border-radius: 5px; margin-bottom: 20px; }
        @media (max-width: 768px) { .row { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2><i class="fas fa-plus-circle"></i> Add New Article</h2>
            <a href="index.php" class="back-btn"><i class="fas fa-arrow-left"></i> Back</a>
        </div>
        
        <div class="form-container">
            <?php if ($success): ?>
                <div class="success-message"><i class="fas fa-check-circle"></i> <?php echo $success; ?></div>
            <?php endif; ?>
            <?php if ($error): ?>
                <div class="error-message"><i class="fas fa-exclamation-circle"></i> <?php echo $error; ?></div>
            <?php endif; ?>
            
            <form method="POST">
                <div class="section-title"><i class="fas fa-language"></i> ENGLISH VERSION</div>
                <div class="form-group">
                    <label>Title (English) *</label>
                    <input type="text" name="title_en" required placeholder="Enter English title">
                </div>
                <div class="form-group">
                    <label>Content (English) *</label>
                    <textarea name="content_en" required placeholder="Write English content here"></textarea>
                </div>
                
                <div class="section-title"><i class="fas fa-language"></i> URDU VERSION</div>
                <div class="form-group">
                    <label>Title (Urdu) *</label>
                    <input type="text" name="title_ur" required placeholder="عنوان اردو میں لکھیں" dir="rtl">
                </div>
                <div class="form-group">
                    <label>Content (Urdu) *</label>
                    <textarea name="content_ur" required placeholder="اردو مواد لکھیں" dir="rtl"></textarea>
                </div>
                
                <div class="section-title"><i class="fas fa-cog"></i> COMMON SETTINGS</div>
                <div class="row">
                    <div class="form-group">
                        <label>Category *</label>
                        <select name="category_id" required>
                            <option value="">Select Category</option>
                            <?php foreach ($categories as $cat): ?>
                            <option value="<?php echo $cat['category_id']; ?>"><?php echo htmlspecialchars($cat['name_en']); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Author Name</label>
                        <input type="text" name="author_name" value="Admin">
                    </div>
                </div>
                
                <div class="checkbox-group">
                    <label><input type="checkbox" name="is_breaking" value="1"> <i class="fas fa-bolt"></i> Mark as Breaking News</label>
                </div>
                
                <button type="submit" class="submit-btn"><i class="fas fa-save"></i> Publish Article</button>
            </form>
        </div>
    </div>
</body>
</html>