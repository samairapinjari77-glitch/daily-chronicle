<?php
session_start();

// Check if admin is logged in
if (!isset($_SESSION['admin']) || $_SESSION['admin'] !== true) {
    header('Location: login.php');
    exit;
}

// Language management
$current_lang = isset($_SESSION['admin_lang']) ? $_SESSION['admin_lang'] : 'en';

if (isset($_GET['lang'])) {
    $current_lang = $_GET['lang'] === 'ur' ? 'ur' : 'en';
    $_SESSION['admin_lang'] = $current_lang;
}

include_once '../config/database.php';
$database = new Database();
$db = $database->getConnection();

// Get statistics
$totalQuery = "SELECT COUNT(*) as total FROM newspapers WHERE status = 'published'";
$totalStmt = $db->prepare($totalQuery);
$totalStmt->execute();
$totalArticles = $totalStmt->fetch()['total'];

$breakingQuery = "SELECT COUNT(*) as total FROM newspapers WHERE is_breaking = 1 AND status = 'published'";
$breakingStmt = $db->prepare($breakingQuery);
$breakingStmt->execute();
$breakingCount = $breakingStmt->fetch()['total'];

// Get recent articles
$recentQuery = "SELECT n.*, c.name_en as category_name 
                FROM newspapers n 
                JOIN categories c ON n.category_id = c.category_id 
                WHERE n.status = 'published' 
                ORDER BY n.published_at DESC 
                LIMIT 10";
$recentStmt = $db->prepare($recentQuery);
$recentStmt->execute();
$recentArticles = $recentStmt->fetchAll();

// Get total views
$viewsQuery = "SELECT SUM(view_count) as total FROM newspapers";
$viewsStmt = $db->prepare($viewsQuery);
$viewsStmt->execute();
$totalViews = $viewsStmt->fetch()['total'] ?: 0;
?>
<!DOCTYPE html>
<html lang="<?php echo $current_lang; ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $current_lang === 'en' ? 'Admin Dashboard - Roznama' : 'ایڈمن ڈیش بورڈ - روزنامہ'; ?></title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f0f2f5;
        }

        body[dir="rtl"] {
            font-family: 'Noto Nastaliq Urdu', 'Segoe UI', Tahoma, sans-serif;
        }

        /* Top Bar */
        .top-bar {
            background: linear-gradient(135deg, #1a1a2e, #16213e);
            color: white;
            padding: 15px 25px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
        }

        .logo-area {
            display: flex;
            align-items: center;
            gap: 15px;
        }

        .logo-area i {
            font-size: 32px;
            color: #8b0000;
        }

        .logo-area h2 {
            font-size: 22px;
        }

        .logo-area p {
            font-size: 12px;
            opacity: 0.8;
            margin-top: 5px;
        }

        .header-actions {
            display: flex;
            gap: 15px;
            align-items: center;
            flex-wrap: wrap;
        }

        .lang-btn {
            padding: 8px 16px;
            background: rgba(255,255,255,0.2);
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.3s;
            text-decoration: none;
            display: inline-block;
        }

        .lang-btn.active {
            background: #8b0000;
        }

        .lang-btn:hover {
            background: #8b0000;
        }

        .add-btn {
            background: #28a745;
            padding: 8px 20px;
            border-radius: 6px;
            color: white;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }

        .add-btn:hover {
            background: #218838;
            transform: translateY(-2px);
        }

        .logout-btn {
            background: #dc3545;
            padding: 8px 20px;
            border-radius: 6px;
            color: white;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }

        .logout-btn:hover {
            background: #c82333;
        }

        /* Container */
        .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
        }

        /* Stats Cards */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            gap: 20px;
            transition: transform 0.3s;
        }

        .stat-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        }

        .stat-icon {
            width: 65px;
            height: 65px;
            background: linear-gradient(135deg, #8b0000, #a52a2a);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 28px;
        }

        .stat-info h3 {
            font-size: 32px;
            color: #333;
        }

        .stat-info p {
            color: #666;
            font-size: 14px;
            margin-top: 5px;
        }

        /* Table */
        .table-container {
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow-x: auto;
        }

        .table-header {
            padding: 20px 25px;
            border-bottom: 1px solid #e0e0e0;
        }

        .table-header h3 {
            color: #333;
            font-size: 18px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th, td {
            padding: 15px;
            text-align: left;
            border-bottom: 1px solid #e0e0e0;
        }

        th {
            background: #f8f9fa;
            font-weight: 600;
            color: #555;
        }

        body[dir="rtl"] th,
        body[dir="rtl"] td {
            text-align: right;
        }

        .status-badge {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
        }

        .status-badge.breaking {
            background: #dc3545;
            color: white;
        }

        .status-badge.normal {
            background: #28a745;
            color: white;
        }

        .action-buttons {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
        }

        .action-btn {
            padding: 6px 12px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 12px;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }

        .edit-btn {
            background: #ffc107;
            color: #333;
        }

        .delete-btn {
            background: #dc3545;
            color: white;
        }

        /* Responsive */
        @media (max-width: 768px) {
            .top-bar {
                flex-direction: column;
                text-align: center;
            }
            
            .stats-grid {
                grid-template-columns: 1fr;
            }
            
            .action-buttons {
                flex-direction: column;
            }
            
            .table-header {
                text-align: center;
            }
        }
    </style>
</head>
<body dir="<?php echo $current_lang === 'ur' ? 'rtl' : 'ltr'; ?>">
    <!-- Top Bar -->
    <div class="top-bar">
        <div class="logo-area">
            <i class="fas fa-newspaper"></i>
            <div>
                <h2><?php echo $current_lang === 'en' ? 'Roznama Admin' : 'روزنامہ ایڈمن'; ?></h2>
                <p><?php echo $current_lang === 'en' ? 'Welcome back, ' . $_SESSION['admin_name'] : 'خوش آمدید، ' . $_SESSION['admin_name']; ?></p>
            </div>
        </div>
        <div class="header-actions">
            <a href="?lang=en" class="lang-btn <?php echo $current_lang === 'en' ? 'active' : ''; ?>">English</a>
            <a href="?lang=ur" class="lang-btn <?php echo $current_lang === 'ur' ? 'active' : ''; ?>">اردو</a>
            <a href="add_article.php" class="add-btn">
                <i class="fas fa-plus"></i> <?php echo $current_lang === 'en' ? 'Add Article' : 'نیا آرٹیکل'; ?>
            </a>
            <a href="logout.php" class="logout-btn">
                <i class="fas fa-sign-out-alt"></i> <?php echo $current_lang === 'en' ? 'Logout' : 'لاگ آؤٹ'; ?>
            </a>
        </div>
    </div>

    <div class="container">
        <!-- Statistics Cards -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon"><i class="fas fa-newspaper"></i></div>
                <div class="stat-info">
                    <h3><?php echo $totalArticles; ?></h3>
                    <p><?php echo $current_lang === 'en' ? 'Total Articles' : 'کل مضامین'; ?></p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon"><i class="fas fa-bolt"></i></div>
                <div class="stat-info">
                    <h3><?php echo $breakingCount; ?></h3>
                    <p><?php echo $current_lang === 'en' ? 'Breaking News' : 'بریکنگ نیوز'; ?></p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon"><i class="fas fa-eye"></i></div>
                <div class="stat-info">
                    <h3><?php echo number_format($totalViews); ?></h3>
                    <p><?php echo $current_lang === 'en' ? 'Total Views' : 'کل ملاحظات'; ?></p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon"><i class="fas fa-users"></i></div>
                <div class="stat-info">
                    <h3><?php echo count($recentArticles); ?></h3>
                    <p><?php echo $current_lang === 'en' ? 'Recent Articles' : 'حالیہ مضامین'; ?></p>
                </div>
            </div>
        </div>

        <!-- Articles Table -->
        <div class="table-container">
            <div class="table-header">
                <h3><i class="fas fa-list"></i> <?php echo $current_lang === 'en' ? 'All Articles' : 'تمام مضامین'; ?></h3>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th><?php echo $current_lang === 'en' ? 'Title' : 'عنوان'; ?></th>
                        <th><?php echo $current_lang === 'en' ? 'Category' : 'زمرہ'; ?></th>
                        <th><?php echo $current_lang === 'en' ? 'Author' : 'مصنف'; ?></th>
                        <th><?php echo $current_lang === 'en' ? 'Date' : 'تاریخ'; ?></th>
                        <th><?php echo $current_lang === 'en' ? 'Status' : 'حالت'; ?></th>
                        <th><?php echo $current_lang === 'en' ? 'Actions' : 'اعمال'; ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php $i = 1; foreach ($recentArticles as $article): ?>
                    <tr>
                        <td><?php echo $i++; ?></td>
                        <td><?php echo htmlspecialchars(substr($article['title_en'], 0, 50)) . '...'; ?></td>
                        <td><?php echo htmlspecialchars($article['category_name']); ?></td>
                        <td><?php echo htmlspecialchars($article['author_name'] ?: 'Admin'); ?></td>
                        <td><?php echo date('d/m/Y', strtotime($article['published_at'])); ?></td>
                        <td>
                            <span class="status-badge <?php echo $article['is_breaking'] ? 'breaking' : 'normal'; ?>">
                                <?php echo $article['is_breaking'] ? ($current_lang === 'en' ? 'Breaking' : 'بریکنگ') : ($current_lang === 'en' ? 'Normal' : 'عام'); ?>
                            </span>
                        </td>
                        <td class="action-buttons">
                            <a href="edit_article.php?id=<?php echo $article['newspaper_id']; ?>" class="action-btn edit-btn">
                                <i class="fas fa-edit"></i> <?php echo $current_lang === 'en' ? 'Edit' : 'ترمیم'; ?>
                            </a>
                            <a href="delete_article.php?id=<?php echo $article['newspaper_id']; ?>" class="action-btn delete-btn" onclick="return confirm('<?php echo $current_lang === 'en' ? 'Are you sure you want to delete this article?' : 'کیا آپ واقعی اس آرٹیکل کو حذف کرنا چاہتے ہیں؟'; ?>')">
                                <i class="fas fa-trash"></i> <?php echo $current_lang === 'en' ? 'Delete' : 'حذف کریں'; ?>
                            </a>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                    <?php if (empty($recentArticles)): ?>
                    <tr>
                        <td colspan="7" style="text-align: center; padding: 40px;">
                            <?php echo $current_lang === 'en' ? 'No articles found. Click "Add Article" to create one.' : 'کوئی مضامین نہیں ملے۔ نیا آرٹیکل بنانے کے لیے "نیا آرٹیکل" پر کلک کریں۔'; ?>
                        </td>
                    </tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
    </div>
</body>
</html>