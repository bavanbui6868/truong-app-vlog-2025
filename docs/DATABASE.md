# Database Configuration

## Prisma Schema

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String   @map("password_hash")
  name         String
  avatar       String?
  role         Role     @default(AUTHOR)
  bio          String?
  socialLinks  Json?    @map("social_links")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  posts    Post[]
  comments Comment[]
  media    Media[]

  @@map("users")
}

model Post {
  id            String      @id @default(uuid())
  title         String
  slug          String      @unique
  content       String
  excerpt       String?
  featuredImage String?     @map("featured_image")
  images        Json?
  status        PostStatus  @default(DRAFT)
  publishedAt   DateTime?   @map("published_at")
  createdAt     DateTime    @default(now()) @map("created_at")
  updatedAt     DateTime    @updatedAt @map("updated_at")
  authorId      String      @map("author_id")
  readingTime   Int?        @map("reading_time")
  viewCount     Int         @default(0) @map("view_count")

  author     User         @relation(fields: [authorId], references: [id], onDelete: Cascade)
  tags       PostTag[]
  comments   Comment[]
  categories PostCategory[]

  @@map("posts")
}

model Tag {
  id          String   @id @default(uuid())
  name        String   @unique
  slug        String   @unique
  description String?
  color       String?
  createdAt   DateTime @default(now()) @map("created_at")

  posts PostTag[]

  @@map("tags")
}

model PostTag {
  postId String @map("post_id")
  tagId  String @map("tag_id")

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([postId, tagId])
  @@map("post_tags")
}

model Category {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?
  parentId    String?  @map("parent_id")
  createdAt   DateTime @default(now()) @map("created_at")

  parent   Category?      @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children Category[]     @relation("CategoryHierarchy")
  posts    PostCategory[]

  @@map("categories")
}

model PostCategory {
  postId     String @map("post_id")
  categoryId String @map("category_id")

  post     Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  category Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@id([postId, categoryId])
  @@map("post_categories")
}

model Comment {
  id         String        @id @default(uuid())
  postId     String        @map("post_id")
  authorName String        @map("author_name")
  authorEmail String       @map("author_email")
  content    String
  status     CommentStatus @default(PENDING)
  parentId   String?       @map("parent_id")
  createdAt  DateTime     @default(now()) @map("created_at")
  updatedAt  DateTime     @updatedAt @map("updated_at")

  post   Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  parent Comment? @relation("CommentReplies", fields: [parentId], references: [id])
  replies Comment[] @relation("CommentReplies")

  @@map("comments")
}

model Media {
  id           String   @id @default(uuid())
  filename     String
  originalName String   @map("original_name")
  mimeType     String   @map("mime_type")
  size         Int
  url          String
  altText      String?  @map("alt_text")
  uploadedBy   String   @map("uploaded_by")
  createdAt    DateTime @default(now()) @map("created_at")

  uploader User @relation(fields: [uploadedBy], references: [id])

  @@map("media")
}

model Setting {
  id          String   @id @default(uuid())
  key         String   @unique
  value       Json
  description String?
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("settings")
}

enum Role {
  ADMIN
  EDITOR
  AUTHOR
}

enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum CommentStatus {
  PENDING
  APPROVED
  SPAM
  REJECTED
}
```

## Database Connection Utility

```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

## Environment Variables Template

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/truong_blog"
DIRECT_URL="postgresql://username:password@localhost:5432/truong_blog"

# Authentication
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# File Upload
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE="10485760"

# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Site Configuration
SITE_NAME="Truong Blog"
SITE_URL="http://localhost:3000"
ADMIN_EMAIL="admin@truongblog.com"
```

## Migration Scripts

### Initial Migration
```bash
# Generate Prisma client
npx prisma generate

# Create and run migration
npx prisma migrate dev --name init

# Seed database with initial data
npx prisma db seed
```

### Seed Data
```typescript
// prisma/seed.ts
import { PrismaClient, Role, PostStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@truongblog.com' },
    update: {},
    create: {
      email: 'admin@truongblog.com',
      passwordHash: hashedPassword,
      name: 'Admin User',
      role: Role.ADMIN,
      bio: 'Site administrator'
    }
  })

  // Create default tags
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { slug: 'technology' },
      update: {},
      create: {
        name: 'Technology',
        slug: 'technology',
        description: 'Posts about technology and programming',
        color: '#3B82F6'
      }
    }),
    prisma.tag.upsert({
      where: { slug: 'web-development' },
      update: {},
      create: {
        name: 'Web Development',
        slug: 'web-development',
        description: 'Web development tutorials and tips',
        color: '#10B981'
      }
    }),
    prisma.tag.upsert({
      where: { slug: 'tutorials' },
      update: {},
      create: {
        name: 'Tutorials',
        slug: 'tutorials',
        description: 'Step-by-step tutorials',
        color: '#F59E0B'
      }
    })
  ])

  // Create sample post
  const samplePost = await prisma.post.create({
    data: {
      title: 'Welcome to Truong Blog',
      slug: 'welcome-to-truong-blog',
      content: `# Welcome to Truong Blog

This is your first post created through the admin interface. You can edit this post or create new ones using the admin panel.

## Features

- Rich text editor
- Image uploads
- Tag management
- Comment system
- User management

Happy blogging!`,
      excerpt: 'Welcome to your new blog with admin interface',
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(),
      authorId: admin.id,
      readingTime: 2,
      tags: {
        create: [
          { tagId: tags[0].id },
          { tagId: tags[1].id }
        ]
      }
    }
  })

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

## API Types

```typescript
// types/api.ts
export interface CreatePostRequest {
  title: string
  content: string
  excerpt?: string
  featuredImage?: string
  images?: string[]
  status: 'draft' | 'published' | 'archived'
  publishedAt?: string
  tags: string[]
  categories?: string[]
}

export interface UpdatePostRequest extends Partial<CreatePostRequest> {
  id: string
}

export interface PostResponse {
  id: string
  title: string
  slug: string
  content: string
  excerpt?: string
  featuredImage?: string
  images?: string[]
  status: 'draft' | 'published' | 'archived'
  publishedAt?: string
  createdAt: string
  updatedAt: string
  author: {
    id: string
    name: string
    avatar?: string
  }
  tags: Array<{
    id: string
    name: string
    slug: string
    color?: string
  }>
  categories?: Array<{
    id: string
    name: string
    slug: string
  }>
  readingTime?: number
  viewCount: number
}

export interface CreateTagRequest {
  name: string
  description?: string
  color?: string
}

export interface TagResponse {
  id: string
  name: string
  slug: string
  description?: string
  color?: string
  createdAt: string
  postCount: number
}

export interface CreateCommentRequest {
  postId: string
  authorName: string
  authorEmail: string
  content: string
  parentId?: string
}

export interface CommentResponse {
  id: string
  authorName: string
  authorEmail: string
  content: string
  status: 'pending' | 'approved' | 'spam' | 'rejected'
  createdAt: string
  updatedAt: string
  replies?: CommentResponse[]
}

export interface UserResponse {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'admin' | 'editor' | 'author'
  bio?: string
  socialLinks?: Record<string, string>
  createdAt: string
  updatedAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: UserResponse
  token: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}
```
