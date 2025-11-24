# API Documentation

## Authentication

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@truongblog.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@truongblog.com",
      "name": "Admin User",
      "role": "admin"
    },
    "token": "jwt-token"
  }
}
```

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

## Posts

### List Posts
```http
GET /api/posts?page=1&limit=10&status=published&tag=technology
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Posts per page (default: 10)
- `status`: Filter by status (draft, published, archived)
- `tag`: Filter by tag slug
- `category`: Filter by category slug
- `author`: Filter by author ID
- `search`: Search in title and content

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Post Title",
      "slug": "post-slug",
      "excerpt": "Post excerpt...",
      "featuredImage": "/uploads/image.jpg",
      "status": "published",
      "publishedAt": "2024-01-01T00:00:00Z",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z",
      "author": {
        "id": "uuid",
        "name": "Author Name",
        "avatar": "/uploads/avatar.jpg"
      },
      "tags": [
        {
          "id": "uuid",
          "name": "Technology",
          "slug": "technology",
          "color": "#3B82F6"
        }
      ],
      "readingTime": 5,
      "viewCount": 100
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get Single Post
```http
GET /api/posts/[id]
```

### Get Post by Slug
```http
GET /api/posts/slug/[slug]
```

### Create Post (Admin Only)
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Post Title",
  "content": "# Post Content\n\nThis is the post content...",
  "excerpt": "Post excerpt",
  "featuredImage": "/uploads/featured.jpg",
  "images": ["/uploads/image1.jpg", "/uploads/image2.jpg"],
  "status": "draft",
  "publishedAt": "2024-01-01T00:00:00Z",
  "tags": ["technology", "web-development"],
  "categories": ["programming"]
}
```

### Update Post (Admin Only)
```http
PUT /api/posts/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Post Title",
  "content": "Updated content...",
  "status": "published"
}
```

### Delete Post (Admin Only)
```http
DELETE /api/posts/[id]
Authorization: Bearer <token>
```

## Tags

### List Tags
```http
GET /api/tags
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Technology",
      "slug": "technology",
      "description": "Posts about technology",
      "color": "#3B82F6",
      "createdAt": "2024-01-01T00:00:00Z",
      "postCount": 15
    }
  ]
}
```

### Create Tag (Admin Only)
```http
POST /api/tags
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Tag",
  "description": "Tag description",
  "color": "#FF5733"
}
```

### Update Tag (Admin Only)
```http
PUT /api/tags/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Tag",
  "description": "Updated description"
}
```

### Delete Tag (Admin Only)
```http
DELETE /api/tags/[id]
Authorization: Bearer <token>
```

## Comments

### List Comments
```http
GET /api/comments?postId=uuid&status=approved&page=1&limit=10
```

### Create Comment
```http
POST /api/comments
Content-Type: application/json

{
  "postId": "uuid",
  "authorName": "John Doe",
  "authorEmail": "john@example.com",
  "content": "Great post!",
  "parentId": "uuid" // Optional, for replies
}
```

### Update Comment Status (Admin Only)
```http
PUT /api/comments/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved"
}
```

### Delete Comment (Admin Only)
```http
DELETE /api/comments/[id]
Authorization: Bearer <token>
```

## Media

### List Media Files
```http
GET /api/media?page=1&limit=20&type=image
```

### Upload File (Admin Only)
```http
POST /api/media/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file>
altText: "Image description"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "filename": "generated-filename.jpg",
    "originalName": "original-name.jpg",
    "url": "/uploads/generated-filename.jpg",
    "mimeType": "image/jpeg",
    "size": 1024000,
    "altText": "Image description",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### Delete Media File (Admin Only)
```http
DELETE /api/media/[id]
Authorization: Bearer <token>
```

## Users (Admin Only)

### List Users
```http
GET /api/users?page=1&limit=10&role=author
Authorization: Bearer <token>
```

### Create User
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "role": "author",
  "bio": "User bio"
}
```

### Update User
```http
PUT /api/users/[id]
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "role": "editor",
  "bio": "Updated bio"
}
```

### Delete User
```http
DELETE /api/users/[id]
Authorization: Bearer <token>
```

## Settings

### Get Settings
```http
GET /api/settings
```

### Update Settings (Admin Only)
```http
PUT /api/settings
Authorization: Bearer <token>
Content-Type: application/json

{
  "siteName": "Truong Blog",
  "siteDescription": "A blog about technology",
  "siteUrl": "https://truongblog.com",
  "socialLinks": {
    "twitter": "https://twitter.com/truongblog",
    "github": "https://github.com/truongblog"
  }
}
```

## Error Responses

All API endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

**Common Error Codes:**
- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid input data
- `INTERNAL_ERROR`: Server error

## Rate Limiting

API endpoints are rate limited:
- **Authentication endpoints**: 5 requests per minute per IP
- **Comment creation**: 10 requests per hour per IP
- **File upload**: 20 requests per hour per user
- **Other endpoints**: 100 requests per hour per user

## CORS

CORS is configured to allow requests from:
- `http://localhost:3000` (development)
- `https://truongblog.com` (production)
- `https://www.truongblog.com` (production)
