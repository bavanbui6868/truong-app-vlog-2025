-- DBeaver SQL Script for Truong Vlog App Database - STEP 3: Verification
-- Run this AFTER step1-create-tables.sql and step2-insert-data.sql

-- ==========================================
-- STEP 3: Verification Queries
-- ==========================================

-- Check if all tables were created
SELECT 'Tables Created' as status, COUNT(*) as count 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- List all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check admin user
SELECT 'Admin User' as status, email, name, role 
FROM users 
WHERE email = 'admin@truongblog.com';

-- Check sample data counts
SELECT 'Sample Posts' as status, COUNT(*) as count FROM posts;
SELECT 'Sample Tags' as status, COUNT(*) as count FROM tags;
SELECT 'Sample Categories' as status, COUNT(*) as count FROM categories;
SELECT 'Sample Settings' as status, COUNT(*) as count FROM settings;

-- Check sample posts
SELECT title, slug, status, created_at 
FROM posts 
ORDER BY created_at DESC;

-- Check tags
SELECT name, slug, color 
FROM tags 
ORDER BY name;

-- Check settings
SELECT key, value 
FROM settings 
ORDER BY key;

-- Check post-tag relationships
SELECT p.title, t.name as tag_name
FROM posts p
JOIN post_tags pt ON p.id = pt.post_id
JOIN tags t ON pt.tag_id = t.id
ORDER BY p.title, t.name;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '==========================================';
    RAISE NOTICE 'Database setup completed successfully!';
    RAISE NOTICE 'Database: truong-vlog-app-db';
    RAISE NOTICE 'Admin user: admin@truongblog.com';
    RAISE NOTICE 'Admin password: admin123';
    RAISE NOTICE '==========================================';
END $$;
