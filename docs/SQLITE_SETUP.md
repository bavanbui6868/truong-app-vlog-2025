# SQLite Setup cho Development

## Sử dụng SQLite thay vì PostgreSQL

Nếu bạn muốn development nhanh mà không cần setup PostgreSQL, có thể sử dụng SQLite.

### Bước 1: Update Prisma Schema

Thay đổi `prisma/schema.prisma`:

```prisma
// Thay đổi từ
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Thành
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

### Bước 2: Update Environment Variables

Trong `.env.local`:

```env
# SQLite Database
DATABASE_URL="file:./dev.db"

# Không cần DIRECT_URL cho SQLite
# DIRECT_URL="postgresql://..."

# Các config khác giữ nguyên
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### Bước 3: Update Prisma Schema cho SQLite

Một số thay đổi cần thiết cho SQLite:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String   @map("password_hash")
  name         String
  avatar       String?
  role         Role     @default(AUTHOR)
  bio          String?
  socialLinks  String?  @map("social_links") // JSON as String for SQLite
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  posts    Post[]
  comments Comment[]
  media    Media[]

  @@map("users")
}

model Post {
  id            String     @id @default(cuid())
  title         String
  slug          String     @unique
  content       String
  excerpt       String?
  featuredImage String?    @map("featured_image")
  images        String?    // JSON as String for SQLite
  status        PostStatus @default(DRAFT)
  publishedAt   DateTime?  @map("published_at")
  createdAt     DateTime   @default(now()) @map("created_at")
  updatedAt     DateTime   @updatedAt @map("updated_at")
  authorId      String     @map("author_id")
  readingTime   Int?       @map("reading_time")
  viewCount     Int        @default(0) @map("view_count")

  author     User         @relation(fields: [authorId], references: [id], onDelete: Cascade)
  tags       PostTag[]
  comments   Comment[]
  categories PostCategory[]

  @@map("posts")
}

model Tag {
  id          String   @id @default(cuid())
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
  id          String   @id @default(cuid())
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
  id         String        @id @default(cuid())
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
  id           String   @id @default(cuid())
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
  id          String   @id @default(cuid())
  key         String   @unique
  value       String   // JSON as String for SQLite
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

### Bước 4: Setup Commands

```bash
# Install Prisma
yarn add prisma @prisma/client

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed database
npx prisma db seed
```

### Bước 5: Update Seed Script

Update `prisma/seed.ts` để sử dụng SQLite:

```typescript
// prisma/seed.ts
import { PrismaClient, Role, PostStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting database seed...')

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
      bio: 'Site administrator with full access to all features'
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
    // ... other tags
  ])

  // Create sample posts
  const samplePost = await prisma.post.create({
    data: {
      title: 'Welcome to Truong Blog',
      slug: 'welcome-to-truong-blog',
      content: `# Welcome to Truong Blog

This is your first post created through the admin interface.`,
      excerpt: 'Welcome to your new blog with admin interface',
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(),
      authorId: admin.id,
      readingTime: 2,
      tags: {
        create: [
          { tagId: tags[0].id }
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

### Ưu điểm của SQLite:

- ✅ Không cần cài đặt PostgreSQL
- ✅ File database đơn giản
- ✅ Phù hợp cho development
- ✅ Backup dễ dàng (copy file)
- ✅ Không cần server

### Nhược điểm:

- ❌ Không phù hợp cho production
- ❌ Không support concurrent writes tốt
- ❌ Không có advanced features như PostgreSQL

## Recommendation:

1. **Development**: Sử dụng SQLite
2. **Production**: Sử dụng PostgreSQL hoặc cloud database
3. **Quick start**: Sử dụng Supabase (free tier)
