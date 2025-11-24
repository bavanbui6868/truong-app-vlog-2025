-- DBeaver SQL Script for Truong Vlog App Database - STEP 2: Insert Sample Data
-- Run this AFTER step1-create-tables.sql has been executed successfully

-- ==========================================
-- STEP 2: Insert Sample Data
-- ==========================================

-- Insert default admin user
-- Password: admin123 (hashed with bcrypt)
INSERT INTO users (email, password_hash, name, role, bio) VALUES (
  'admin@truongblog.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Kz8KzK',
  'Admin User',
  'ADMIN"
  'Site administrator with full access to all features'
) ON CONFLICT (email) DO NOTHING;

-- Insert default tags
INSERT INTO tags (name, slug, description, color) VALUES
('Technology', 'technology', 'Posts about technology and programming', '#3B82F6'),
('Web Development', 'web-development', 'Web development tutorials and tips', '#10B981'),
('Tutorials', 'tutorials', 'Step-by-step tutorials', '#F59E0B'),
('Next.js', 'nextjs', 'Next.js framework tutorials and tips', '#000000'),
('React', 'react', 'React library tutorials and best practices', '#61DAFB'),
('JavaScript', 'javascript', 'JavaScript programming language', '#F7DF1E'),
('TypeScript', 'typescript', 'TypeScript programming language', '#3178C6'),
('Node.js', 'nodejs', 'Node.js runtime environment', '#339933')
ON CONFLICT (slug) DO NOTHING;

-- Insert default categories
INSERT INTO categories (name, slug, description) VALUES
('Programming', 'programming', 'Programming tutorials and guides'),
('Web Development', 'web-development', 'Web development articles and tutorials'),
('Tutorials', 'tutorials', 'Step-by-step tutorials'),
('Technology', 'technology', 'Technology news and insights')
ON CONFLICT (slug) DO NOTHING;

-- Insert default settings
INSERT INTO settings (key, value, description) VALUES
('site_name', '"Truong Blog"', 'The name of your blog'),
('site_description', '"A modern blog built with Next.js and Prisma"', 'Brief description of your blog'),
('site_url', '"http://localhost:3000"', 'Your site URL'),
('contact_email', '"admin@truongblog.com"', 'Contact email address'),
('social_links', '{"twitter": "https://twitter.com/truongblog", "github": "https://github.com/truongblog", "linkedin": "https://linkedin.com/in/truongblog"}', 'Social media links'),
('posts_per_page', '10', 'Number of posts per page'),
('comments_enabled', 'true', 'Enable comments on posts'),
('comment_moderation', 'true', 'Moderate comments before publishing'),
('theme', '"system"', 'Default theme (system, dark, light)'),
('analytics', '{}', 'Analytics configuration'),
('newsletter', '{"provider": "buttondown"}', 'Newsletter configuration')
ON CONFLICT (key) DO NOTHING;

-- Insert sample posts
INSERT INTO posts (title, slug, content, excerpt, status, published_at, author_id, reading_time) VALUES
(
  'Welcome to Truong Blog',
  'welcome-to-truong-blog',
  '# Welcome to Truong Blog

This is your first post created through the admin interface. You can edit this post or create new ones using the admin panel.

## Features

- Rich Text Editor: Create beautiful posts with markdown support
- Image Management: Upload and manage media files
- Tag System: Organize posts with tags and categories
- Comment System: Engage with your readers
- User Management: Control access and permissions
- SEO Optimization: Built-in SEO features

## Getting Started

1. Create Posts: Use the admin panel to create new blog posts
2. Upload Media: Add images and files to your posts
3. Manage Comments: Moderate comments from your readers
4. Customize Settings: Configure your site settings

## Next Steps

- Explore the admin dashboard
- Create your first blog post
- Customize your site settings
- Set up your social media links

Happy blogging!',
  'Welcome to your new blog with admin interface. Learn about all the features available.',
  'published',
  NOW(),
  (SELECT id FROM users WHERE email = 'admin@truongblog.com'),
  3
),
(
  'Getting Started with Next.js',
  'getting-started-with-nextjs',
  '# Getting Started with Next.js

Next.js is a React framework that provides a great developer experience with features like server-side rendering, static site generation, and API routes.

## Why Next.js?

- Performance: Optimized for production with automatic code splitting
- SEO: Server-side rendering improves search engine optimization
- Developer Experience: Hot reloading, TypeScript support, and more
- Flexibility: Can be used for static sites, dynamic apps, or hybrid approaches

## Installation

```bash
npx create-next-app@latest my-app
cd my-app
npm run dev
```

## Key Features

### App Router
The new App Router provides a more intuitive way to structure your application:

```typescript
// app/page.tsx
export default function Home() {
  return <h1>Hello, Next.js!</h1>
}
```

### Server Components
Server Components run on the server and can directly access backend resources:

```typescript
// app/posts/page.tsx
async function Posts() {
  const posts = await fetch("api/example.com/posts")
  return <div>{/* Render posts */}</div>
}
```

## Conclusion

Next.js is a powerful framework that makes building React applications easier and more performant. Start building your next project with Next.js today!',
  'Learn the basics of Next.js and how to get started building modern web applications.',
  'published',
  NOW() - INTERVAL '1 day',
  (SELECT id FROM users WHERE email = 'admin@truongblog.com'),
  5
)
ON CONFLICT (slug) DO NOTHING;

-- Link posts to tags
INSERT INTO post_tags (post_id, tag_id) VALUES
((SELECT id FROM posts WHERE slug = 'welcome-to-truong-blog'), (SELECT id FROM tags WHERE slug = 'technology')),
((SELECT id FROM posts WHERE slug = 'welcome-to-truong-blog'), (SELECT id FROM tags WHERE slug = 'web-development')),
((SELECT id FROM posts WHERE slug = 'getting-started-with-nextjs'), (SELECT id FROM tags WHERE slug = 'nextjs')),
((SELECT id FROM posts WHERE slug = 'getting-started-with-nextjs'), (SELECT id FROM tags WHERE slug = 'react')),
((SELECT id FROM posts WHERE slug = 'getting-started-with-nextjs'), (SELECT id FROM tags WHERE slug = 'tutorials'))
ON CONFLICT DO NOTHING;

-- Link posts to categories
INSERT INTO post_categories (post_id, category_id) VALUES
((SELECT id FROM posts WHERE slug = 'welcome-to-truong-blog'), (SELECT id FROM categories WHERE slug = 'programming')),
((SELECT id FROM posts WHERE slug = 'welcome-to-truong-blog'), (SELECT id FROM categories WHERE slug = 'web-development')),
((SELECT id FROM posts WHERE slug = 'getting-started-with-nextjs'), (SELECT id FROM categories WHERE slug = 'programming')),
((SELECT id FROM posts WHERE slug = 'getting-started-with-nextjs'), (SELECT id FROM categories WHERE slug = 'tutorials'))
ON CONFLICT DO NOTHING;
