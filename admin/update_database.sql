-- First, check if columns exist and add them if not
ALTER TABLE `newspapers` 
ADD COLUMN IF NOT EXISTS `title_ur` VARCHAR(200) AFTER `title`,
ADD COLUMN IF NOT EXISTS `content_ur` LONGTEXT AFTER `content_en`,
ADD COLUMN IF NOT EXISTS `excerpt_ur` TEXT AFTER `excerpt_en`,
ADD COLUMN IF NOT EXISTS `is_breaking` TINYINT(1) DEFAULT 0 AFTER `is_featured`,
ADD COLUMN IF NOT EXISTS `author_name` VARCHAR(100) AFTER `author_id`;

-- Update existing newspapers table structure
ALTER TABLE `newspapers` 
MODIFY COLUMN `title_en` VARCHAR(200) NOT NULL,
MODIFY COLUMN `content_en` LONGTEXT NOT NULL;

-- If you don't have the bilingual structure, rename existing columns
-- Run these only if needed:
-- ALTER TABLE `newspapers` CHANGE `title` `title_en` VARCHAR(200) NOT NULL;
-- ALTER TABLE `newspapers` CHANGE `description` `content_en` LONGTEXT NOT NULL;