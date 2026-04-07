-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 13, 2026 at 06:21 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `daily_chronicle`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `GetFeaturedNewspapers` (IN `p_limit` INT)   BEGIN
    SELECT 
        n.*,
        c.name as category_name,
        c.icon_class,
        c.color_code
    FROM newspapers n
    JOIN categories c ON n.category_id = c.category_id
    WHERE n.is_featured = TRUE 
      AND n.status = 'published'
    ORDER BY n.published_at DESC
    LIMIT p_limit;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `GetNewspapersByCategory` (IN `p_category_slug` VARCHAR(50), IN `p_limit` INT, IN `p_offset` INT)   BEGIN
    SELECT 
        n.*,
        c.name as category_name,
        c.icon_class,
        c.color_code
    FROM newspapers n
    JOIN categories c ON n.category_id = c.category_id
    WHERE c.slug = p_category_slug 
      AND n.status = 'published'
    ORDER BY n.published_at DESC
    LIMIT p_limit OFFSET p_offset;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `IncrementDownloadCount` (IN `p_newspaper_id` INT)   BEGIN
    UPDATE newspapers 
    SET download_count = download_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE newspaper_id = p_newspaper_id;
END$$

--
-- Functions
--
CREATE DEFINER=`root`@`localhost` FUNCTION `GetTodaysMessage` () RETURNS TEXT CHARSET utf8mb4 COLLATE utf8mb4_general_ci DETERMINISTIC BEGIN
    DECLARE todays_quote TEXT;
    
    SELECT quote INTO todays_quote
    FROM daily_messages
    WHERE published_date = CURDATE() 
      AND is_active = TRUE
    ORDER BY display_order
    LIMIT 1;
    
    RETURN todays_quote;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `category_id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `icon_class` varchar(50) DEFAULT NULL,
  `color_code` varchar(7) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`category_id`, `name`, `slug`, `description`, `icon_class`, `color_code`, `sort_order`, `is_active`, `created_at`) VALUES
(1, 'Politics', 'politics', 'Government and political affairs', 'fas fa-landmark', '#8b0000', 1, 1, '2026-01-13 04:57:47'),
(2, 'Business', 'business', 'Economy and markets', 'fas fa-chart-line', '#b8860b', 2, 1, '2026-01-13 04:57:47'),
(3, 'Sports', 'sports', 'Sports news and updates', 'fas fa-football-ball', '#228b22', 3, 1, '2026-01-13 04:57:47'),
(4, 'Technology', 'technology', 'Tech innovations', 'fas fa-microchip', '#2c2c2c', 4, 1, '2026-01-13 04:57:47'),
(5, 'Entertainment', 'entertainment', 'Movies and celebrity news', 'fas fa-film', '#8b008b', 5, 1, '2026-01-13 04:57:47'),
(6, 'Health', 'health', 'Healthcare and wellness', 'fas fa-heartbeat', '#008b8b', 6, 1, '2026-01-13 04:57:47'),
(7, 'Science', 'science', 'Scientific discoveries', 'fas fa-flask', '#4682b4', 7, 1, '2026-01-13 04:57:47'),
(8, 'World News', 'world-news', 'International events', 'fas fa-globe-americas', '#8b4513', 8, 1, '2026-01-13 04:57:47');

-- --------------------------------------------------------

--
-- Stand-in structure for view `category_stats`
-- (See below for the actual view)
--
CREATE TABLE `category_stats` (
`category_id` int(11)
,`name` varchar(50)
,`slug` varchar(50)
,`icon_class` varchar(50)
,`color_code` varchar(7)
,`newspaper_count` bigint(21)
,`total_downloads` decimal(32,0)
,`total_views` decimal(32,0)
);

-- --------------------------------------------------------

--
-- Table structure for table `daily_messages`
--

CREATE TABLE `daily_messages` (
  `message_id` int(11) NOT NULL,
  `quote` text NOT NULL,
  `author` varchar(100) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `display_order` int(11) DEFAULT 0,
  `share_count` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `published_date` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `daily_messages`
--

INSERT INTO `daily_messages` (`message_id`, `quote`, `author`, `is_active`, `display_order`, `share_count`, `created_at`, `published_date`) VALUES
(1, 'YOU CAN MAKE LIFE LOOK EASY', 'The Daily Chronicle Editorial Board', 1, 0, 0, '2026-01-13 04:57:47', '2026-01-13'),
(2, 'CHALLENGES ARE OPPORTUNITIES IN DISGUISE', 'The Daily Chronicle Editorial Board', 1, 0, 0, '2026-01-13 04:57:47', '2026-01-14'),
(3, 'EVERY DAY IS A FRESH START', 'The Daily Chronicle Editorial Board', 1, 0, 0, '2026-01-13 04:57:47', '2026-01-15'),
(4, 'YOUR ATTITUDE DETERMINES YOUR DIRECTION', 'The Daily Chronicle Editorial Board', 1, 0, 0, '2026-01-13 04:57:47', '2026-01-16'),
(5, 'SMALL STEPS LEAD TO BIG CHANGES', 'The Daily Chronicle Editorial Board', 1, 0, 0, '2026-01-13 04:57:47', '2026-01-17');

-- --------------------------------------------------------

--
-- Table structure for table `download_logs`
--

CREATE TABLE `download_logs` (
  `log_id` int(11) NOT NULL,
  `newspaper_id` int(11) NOT NULL,
  `downloaded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `newsletter_subscriptions`
--

CREATE TABLE `newsletter_subscriptions` (
  `subscription_id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `subscribed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_active` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `newspapers`
--

CREATE TABLE `newspapers` (
  `newspaper_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `slug` varchar(200) NOT NULL,
  `description` text NOT NULL,
  `category_id` int(11) NOT NULL,
  `publication_date` date NOT NULL,
  `pages` int(11) DEFAULT 12,
  `featured_image_url` varchar(500) DEFAULT NULL,
  `pdf_content` longblob DEFAULT NULL,
  `pdf_filename` varchar(255) DEFAULT NULL,
  `pdf_size` int(11) DEFAULT NULL,
  `pdf_mime_type` varchar(50) DEFAULT NULL,
  `pdf_path` varchar(500) DEFAULT NULL,
  `download_count` int(11) DEFAULT 0,
  `view_count` int(11) DEFAULT 0,
  `edition` varchar(50) DEFAULT NULL,
  `publisher` varchar(100) DEFAULT NULL,
  `language` varchar(10) DEFAULT 'en',
  `is_featured` tinyint(1) DEFAULT 0,
  `content_preview` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `published_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('draft','published','archived') DEFAULT 'published'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `newspapers`
--

INSERT INTO `newspapers` (`newspaper_id`, `title`, `slug`, `description`, `category_id`, `publication_date`, `pages`, `featured_image_url`, `pdf_content`, `pdf_filename`, `pdf_size`, `pdf_mime_type`, `pdf_path`, `download_count`, `view_count`, `edition`, `publisher`, `language`, `is_featured`, `content_preview`, `created_at`, `updated_at`, `published_at`, `status`) VALUES
(1, 'Global Climate Summit Report', 'global-climate-summit-report', 'World leaders gather for emergency climate summit in Geneva', 8, '2023-10-15', 12, 'https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=800&q=80', NULL, 'climate_summit_2023.pdf', 2500000, NULL, NULL, 1245, 8923, NULL, NULL, 'en', 1, '<h3>Emergency Climate Summit</h3><p>World leaders gathered in Geneva...</p>', '2026-01-13 04:57:48', '2026-01-13 04:57:48', '2026-01-13 04:57:48', 'published'),
(2, 'Stock Market Reaches All-Time High', 'stock-market-all-time-high', 'Global markets surge amid economic optimism', 2, '2023-10-14', 12, 'https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?w=800&q=80', NULL, 'market_report_oct2023.pdf', 1800000, NULL, NULL, 892, 5678, NULL, NULL, 'en', 1, '<h3>Market Analysis</h3><p>The S&P 500 gained 3.2% this week...</p>', '2026-01-13 04:57:48', '2026-01-13 04:57:48', '2026-01-13 04:57:48', 'published'),
(3, 'National Football Championship Victory', 'football-championship-victory', 'Underdog team wins championship in stunning upset', 3, '2023-10-15', 12, 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80', NULL, 'sports_championship_2023.pdf', 3200000, NULL, NULL, 1567, 12345, NULL, NULL, 'en', 1, '<h3>Championship Victory</h3><p>In a stunning upset, the national team...</p>', '2026-01-13 04:57:48', '2026-01-13 04:57:48', '2026-01-13 04:57:48', 'published'),
(4, 'Quantum Computing Breakthrough', 'quantum-computing-breakthrough', 'New stable qubit design revolutionizes computing', 4, '2023-10-13', 12, 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&q=80', NULL, 'quantum_computing_research.pdf', 2200000, NULL, NULL, 2341, 7890, NULL, NULL, 'en', 0, '<h3>Quantum Breakthrough</h3><p>Researchers at Quantum Labs announced...</p>', '2026-01-13 04:57:48', '2026-01-13 04:57:48', '2026-01-13 04:57:48', 'published'),
(5, 'New Gene Therapy Success', 'gene-therapy-success', 'Clinical trials show remarkable results for rare disease', 6, '2023-10-14', 12, 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&q=80', NULL, 'gene_therapy_trials.pdf', 2800000, NULL, NULL, 876, 4567, NULL, NULL, 'en', 0, '<h3>Medical Breakthrough</h3><p>Clinical trials for a novel gene therapy...</p>', '2026-01-13 04:57:48', '2026-01-13 04:57:48', '2026-01-13 04:57:48', 'published');

--
-- Triggers `newspapers`
--
DELIMITER $$
CREATE TRIGGER `AfterDownloadLog` AFTER UPDATE ON `newspapers` FOR EACH ROW BEGIN
    IF NEW.download_count > OLD.download_count THEN
        INSERT INTO download_logs (newspaper_id, downloaded_at)
        VALUES (NEW.newspaper_id, NOW());
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `newspaper_tags`
--

CREATE TABLE `newspaper_tags` (
  `newspaper_id` int(11) NOT NULL,
  `tag_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `popular_newspapers`
-- (See below for the actual view)
--
CREATE TABLE `popular_newspapers` (
`newspaper_id` int(11)
,`title` varchar(200)
,`slug` varchar(200)
,`description` text
,`category_id` int(11)
,`publication_date` date
,`pages` int(11)
,`featured_image_url` varchar(500)
,`pdf_content` longblob
,`pdf_filename` varchar(255)
,`pdf_size` int(11)
,`pdf_mime_type` varchar(50)
,`pdf_path` varchar(500)
,`download_count` int(11)
,`view_count` int(11)
,`edition` varchar(50)
,`publisher` varchar(100)
,`language` varchar(10)
,`is_featured` tinyint(1)
,`content_preview` text
,`created_at` timestamp
,`updated_at` timestamp
,`published_at` timestamp
,`status` enum('draft','published','archived')
,`category_name` varchar(50)
,`icon_class` varchar(50)
,`color_code` varchar(7)
,`popularity_score` decimal(15,4)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `recent_newspapers`
-- (See below for the actual view)
--
CREATE TABLE `recent_newspapers` (
`newspaper_id` int(11)
,`title` varchar(200)
,`slug` varchar(200)
,`description` text
,`category_id` int(11)
,`publication_date` date
,`pages` int(11)
,`featured_image_url` varchar(500)
,`pdf_content` longblob
,`pdf_filename` varchar(255)
,`pdf_size` int(11)
,`pdf_mime_type` varchar(50)
,`pdf_path` varchar(500)
,`download_count` int(11)
,`view_count` int(11)
,`edition` varchar(50)
,`publisher` varchar(100)
,`language` varchar(10)
,`is_featured` tinyint(1)
,`content_preview` text
,`created_at` timestamp
,`updated_at` timestamp
,`published_at` timestamp
,`status` enum('draft','published','archived')
,`category_name` varchar(50)
,`icon_class` varchar(50)
,`color_code` varchar(7)
);

-- --------------------------------------------------------

--
-- Table structure for table `tags`
--

CREATE TABLE `tags` (
  `tag_id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tags`
--

INSERT INTO `tags` (`tag_id`, `name`, `slug`, `created_at`) VALUES
(1, 'Breaking News', 'breaking-news', '2026-01-13 04:57:47'),
(2, 'Analysis', 'analysis', '2026-01-13 04:57:47'),
(3, 'Interview', 'interview', '2026-01-13 04:57:47'),
(4, 'Opinion', 'opinion', '2026-01-13 04:57:47'),
(5, 'Feature', 'feature', '2026-01-13 04:57:47'),
(6, 'Local', 'local', '2026-01-13 04:57:47'),
(7, 'National', 'national', '2026-01-13 04:57:47'),
(8, 'International', 'international', '2026-01-13 04:57:47');

-- --------------------------------------------------------

--
-- Structure for view `category_stats`
--
DROP TABLE IF EXISTS `category_stats`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `category_stats`  AS SELECT `c`.`category_id` AS `category_id`, `c`.`name` AS `name`, `c`.`slug` AS `slug`, `c`.`icon_class` AS `icon_class`, `c`.`color_code` AS `color_code`, count(`n`.`newspaper_id`) AS `newspaper_count`, sum(`n`.`download_count`) AS `total_downloads`, sum(`n`.`view_count`) AS `total_views` FROM (`categories` `c` left join `newspapers` `n` on(`c`.`category_id` = `n`.`category_id` and `n`.`status` = 'published')) GROUP BY `c`.`category_id`, `c`.`name`, `c`.`slug`, `c`.`icon_class`, `c`.`color_code` ORDER BY `c`.`sort_order` ASC ;

-- --------------------------------------------------------

--
-- Structure for view `popular_newspapers`
--
DROP TABLE IF EXISTS `popular_newspapers`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `popular_newspapers`  AS SELECT `n`.`newspaper_id` AS `newspaper_id`, `n`.`title` AS `title`, `n`.`slug` AS `slug`, `n`.`description` AS `description`, `n`.`category_id` AS `category_id`, `n`.`publication_date` AS `publication_date`, `n`.`pages` AS `pages`, `n`.`featured_image_url` AS `featured_image_url`, `n`.`pdf_content` AS `pdf_content`, `n`.`pdf_filename` AS `pdf_filename`, `n`.`pdf_size` AS `pdf_size`, `n`.`pdf_mime_type` AS `pdf_mime_type`, `n`.`pdf_path` AS `pdf_path`, `n`.`download_count` AS `download_count`, `n`.`view_count` AS `view_count`, `n`.`edition` AS `edition`, `n`.`publisher` AS `publisher`, `n`.`language` AS `language`, `n`.`is_featured` AS `is_featured`, `n`.`content_preview` AS `content_preview`, `n`.`created_at` AS `created_at`, `n`.`updated_at` AS `updated_at`, `n`.`published_at` AS `published_at`, `n`.`status` AS `status`, `c`.`name` AS `category_name`, `c`.`icon_class` AS `icon_class`, `c`.`color_code` AS `color_code`, `n`.`download_count`+ `n`.`view_count` / 10 AS `popularity_score` FROM (`newspapers` `n` join `categories` `c` on(`n`.`category_id` = `c`.`category_id`)) WHERE `n`.`status` = 'published' ORDER BY `n`.`download_count`+ `n`.`view_count` / 10 DESC LIMIT 0, 10 ;

-- --------------------------------------------------------

--
-- Structure for view `recent_newspapers`
--
DROP TABLE IF EXISTS `recent_newspapers`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `recent_newspapers`  AS SELECT `n`.`newspaper_id` AS `newspaper_id`, `n`.`title` AS `title`, `n`.`slug` AS `slug`, `n`.`description` AS `description`, `n`.`category_id` AS `category_id`, `n`.`publication_date` AS `publication_date`, `n`.`pages` AS `pages`, `n`.`featured_image_url` AS `featured_image_url`, `n`.`pdf_content` AS `pdf_content`, `n`.`pdf_filename` AS `pdf_filename`, `n`.`pdf_size` AS `pdf_size`, `n`.`pdf_mime_type` AS `pdf_mime_type`, `n`.`pdf_path` AS `pdf_path`, `n`.`download_count` AS `download_count`, `n`.`view_count` AS `view_count`, `n`.`edition` AS `edition`, `n`.`publisher` AS `publisher`, `n`.`language` AS `language`, `n`.`is_featured` AS `is_featured`, `n`.`content_preview` AS `content_preview`, `n`.`created_at` AS `created_at`, `n`.`updated_at` AS `updated_at`, `n`.`published_at` AS `published_at`, `n`.`status` AS `status`, `c`.`name` AS `category_name`, `c`.`icon_class` AS `icon_class`, `c`.`color_code` AS `color_code` FROM (`newspapers` `n` join `categories` `c` on(`n`.`category_id` = `c`.`category_id`)) WHERE `n`.`status` = 'published' ORDER BY `n`.`published_at` DESC LIMIT 0, 20 ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`category_id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `daily_messages`
--
ALTER TABLE `daily_messages`
  ADD PRIMARY KEY (`message_id`),
  ADD UNIQUE KEY `published_date` (`published_date`),
  ADD KEY `idx_active` (`is_active`),
  ADD KEY `idx_date` (`published_date`);

--
-- Indexes for table `download_logs`
--
ALTER TABLE `download_logs`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `idx_newspaper` (`newspaper_id`),
  ADD KEY `idx_date` (`downloaded_at`);

--
-- Indexes for table `newsletter_subscriptions`
--
ALTER TABLE `newsletter_subscriptions`
  ADD PRIMARY KEY (`subscription_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_active` (`is_active`);

--
-- Indexes for table `newspapers`
--
ALTER TABLE `newspapers`
  ADD PRIMARY KEY (`newspaper_id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_slug` (`slug`),
  ADD KEY `idx_featured` (`is_featured`),
  ADD KEY `idx_category` (`category_id`),
  ADD KEY `idx_publication_date` (`publication_date`),
  ADD KEY `idx_status` (`status`);

--
-- Indexes for table `newspaper_tags`
--
ALTER TABLE `newspaper_tags`
  ADD PRIMARY KEY (`newspaper_id`,`tag_id`),
  ADD KEY `tag_id` (`tag_id`);

--
-- Indexes for table `tags`
--
ALTER TABLE `tags`
  ADD PRIMARY KEY (`tag_id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `daily_messages`
--
ALTER TABLE `daily_messages`
  MODIFY `message_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `download_logs`
--
ALTER TABLE `download_logs`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `newsletter_subscriptions`
--
ALTER TABLE `newsletter_subscriptions`
  MODIFY `subscription_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `newspapers`
--
ALTER TABLE `newspapers`
  MODIFY `newspaper_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `tags`
--
ALTER TABLE `tags`
  MODIFY `tag_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `download_logs`
--
ALTER TABLE `download_logs`
  ADD CONSTRAINT `download_logs_ibfk_1` FOREIGN KEY (`newspaper_id`) REFERENCES `newspapers` (`newspaper_id`) ON DELETE CASCADE;

--
-- Constraints for table `newspapers`
--
ALTER TABLE `newspapers`
  ADD CONSTRAINT `newspapers_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`);

--
-- Constraints for table `newspaper_tags`
--
ALTER TABLE `newspaper_tags`
  ADD CONSTRAINT `newspaper_tags_ibfk_1` FOREIGN KEY (`newspaper_id`) REFERENCES `newspapers` (`newspaper_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `newspaper_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`tag_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;