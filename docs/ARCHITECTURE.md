# Truong Blog - Architecture Documentation

## Overview
This document outlines the architecture for Truong Blog, including both the client-facing site and the admin interface for content management.

## Current Architecture
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **Content Management**: Contentlayer (MDX files)
- **TypeScript**: Full TypeScript support

## Proposed Architecture with Database

### Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar VARCHAR(500),
  role ENUM('admin', 'author', 'editor') DEFAULT 'author',
  bio TEXT,
  social_links JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Posts Table
```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) UNIQUE NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  featured_image VARCHAR(500),
  images JSONB,
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  author_id UUID REFERENCES users(id),
  reading_time INTEGER,
  view_count INTEGER DEFAULT 0
);
```

#### Tags Table
```sql
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  color VARCHAR(7),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Post Tags Junction Table
```sql
CREATE TABLE post_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);
```

#### Categories Table
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES categories(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Comments Table
```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  status ENUM('pending', 'approved', 'spam', 'rejected') DEFAULT 'pending',
  parent_id UUID REFERENCES comments(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Media Table
```sql
CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  size INTEGER NOT NULL,
  url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(500),
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Settings Table
```sql
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## API Structure

### Authentication Endpoints
```
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/register
GET  /api/auth/me
POST /api/auth/refresh
```

### Posts Endpoints
```
GET    /api/posts              # List all posts (with pagination)
GET    /api/posts/[id]         # Get single post
POST   /api/posts              # Create new post (admin only)
PUT    /api/posts/[id]         # Update post (admin only)
DELETE /api/posts/[id]         # Delete post (admin only)
GET    /api/posts/slug/[slug]  # Get post by slug
```

### Tags Endpoints
```
GET    /api/tags               # List all tags
GET    /api/tags/[id]          # Get single tag
POST   /api/tags               # Create tag (admin only)
PUT    /api/tags/[id]          # Update tag (admin only)
DELETE /api/tags/[id]          # Delete tag (admin only)
```

### Media Endpoints
```
GET    /api/media              # List media files
POST   /api/media/upload       # Upload file (admin only)
DELETE /api/media/[id]         # Delete file (admin only)
```

### Comments Endpoints
```
GET    /api/comments           # List comments
POST   /api/comments           # Create comment
PUT    /api/comments/[id]      # Update comment (admin only)
DELETE /api/comments/[id]      # Delete comment (admin only)
```

## Admin Interface Structure

### Routes
```
/admin
├── /dashboard              # Main dashboard
├── /posts
│   ├── /                   # List all posts
│   ├── /new                # Create new post
│   └── /[id]/edit          # Edit post
├── /tags
│   ├── /                   # List all tags
│   ├── /new                # Create new tag
│   └── /[id]/edit          # Edit tag
├── /media
│   └── /                   # Media library
├── /comments
│   └── /                   # Manage comments
├── /users
│   ├── /                   # List users
│   ├── /new                # Create user
│   └── /[id]/edit          # Edit user
└── /settings
    └── /                   # Site settings
```

### Admin Components
- **Dashboard**: Overview of posts, comments, analytics
- **Post Editor**: Rich text editor with preview
- **Media Library**: File upload and management
- **User Management**: User roles and permissions
- **Settings**: Site configuration

## Client Interface Structure

### Routes (Existing + Enhanced)
```
/                           # Homepage
/blog                       # Blog listing
/blog/[slug]                # Single post
/blog/page/[page]           # Paginated blog listing
/tags                       # All tags
/tags/[tag]                 # Posts by tag
/tags/[tag]/page/[page]     # Paginated tag posts
/about                      # About page
/projects                   # Projects page
/admin                      # Admin interface (protected)
```

## Authentication & Authorization

### User Roles
1. **Admin**: Full access to all features
2. **Editor**: Can create/edit posts, manage comments
3. **Author**: Can create/edit own posts only

### Authentication Methods
- JWT tokens for API authentication
- NextAuth.js for session management
- Password hashing with bcrypt

## Data Migration Strategy

### Phase 1: Setup Database
1. Install Prisma and database driver
2. Create schema and run migrations
3. Set up connection utilities

### Phase 2: API Development
1. Create API routes for CRUD operations
2. Implement authentication middleware
3. Add validation and error handling

### Phase 3: Admin Interface
1. Build admin dashboard
2. Create post editor with rich text
3. Implement media management

### Phase 4: Migration from MDX
1. Create migration script to import existing posts
2. Update Contentlayer to read from database
3. Maintain backward compatibility

## Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/truong_blog"
DIRECT_URL="postgresql://username:password@localhost:5432/truong_blog"

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# File Upload
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE="10485760" # 10MB

# Email (for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

## Security Considerations

1. **Input Validation**: Sanitize all user inputs
2. **File Upload Security**: Validate file types and sizes
3. **Rate Limiting**: Prevent abuse of API endpoints
4. **CORS Configuration**: Restrict cross-origin requests
5. **SQL Injection Prevention**: Use parameterized queries
6. **XSS Protection**: Sanitize HTML content

## Performance Optimizations

1. **Database Indexing**: Index frequently queried fields
2. **Caching**: Implement Redis for session and data caching
3. **Image Optimization**: Use Next.js Image component
4. **CDN**: Serve static assets from CDN
5. **Database Connection Pooling**: Optimize database connections

## Monitoring & Analytics

1. **Error Tracking**: Implement error monitoring
2. **Performance Monitoring**: Track API response times
3. **User Analytics**: Track user behavior
4. **Database Monitoring**: Monitor query performance
5. **Uptime Monitoring**: Track site availability
