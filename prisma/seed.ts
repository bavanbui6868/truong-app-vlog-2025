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

  console.log('Created admin user:', admin.email)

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
    }),
    prisma.tag.upsert({
      where: { slug: 'nextjs' },
      update: {},
      create: {
        name: 'Next.js',
        slug: 'nextjs',
        description: 'Next.js framework tutorials and tips',
        color: '#000000'
      }
    }),
    prisma.tag.upsert({
      where: { slug: 'react' },
      update: {},
      create: {
        name: 'React',
        slug: 'react',
        description: 'React library tutorials and best practices',
        color: '#61DAFB'
      }
    })
  ])

  console.log('Created tags:', tags.map(t => t.name))

  // Create default categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'programming' },
      update: {},
      create: {
        name: 'Programming',
        slug: 'programming',
        description: 'Programming tutorials and guides'
      }
    }),
    prisma.category.upsert({
      where: { slug: 'web-development' },
      update: {},
      create: {
        name: 'Web Development',
        slug: 'web-development',
        description: 'Web development articles and tutorials'
      }
    }),
    prisma.category.upsert({
      where: { slug: 'tutorials' },
      update: {},
      create: {
        name: 'Tutorials',
        slug: 'tutorials',
        description: 'Step-by-step tutorials'
      }
    })
  ])

  console.log('Created categories:', categories.map(c => c.name))

  // Create sample posts
  const samplePosts = [
    {
      title: 'Welcome to Truong Blog',
      slug: 'welcome-to-truong-blog',
      content: `# Welcome to Truong Blog

This is your first post created through the admin interface. You can edit this post or create new ones using the admin panel.

## Features

- **Rich Text Editor**: Create beautiful posts with markdown support
- **Image Management**: Upload and manage media files
- **Tag System**: Organize posts with tags and categories
- **Comment System**: Engage with your readers
- **User Management**: Control access and permissions
- **SEO Optimization**: Built-in SEO features

## Getting Started

1. **Create Posts**: Use the admin panel to create new blog posts
2. **Upload Media**: Add images and files to your posts
3. **Manage Comments**: Moderate comments from your readers
4. **Customize Settings**: Configure your site settings

## Next Steps

- Explore the admin dashboard
- Create your first blog post
- Customize your site settings
- Set up your social media links

Happy blogging!`,
      excerpt: 'Welcome to your new blog with admin interface. Learn about all the features available.',
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(),
      authorId: admin.id,
      readingTime: 3,
      tagSlugs: ['technology', 'web-development'],
      categorySlugs: ['programming', 'web-development']
    },
    {
      title: 'Getting Started with Next.js',
      slug: 'getting-started-with-nextjs',
      content: `# Getting Started with Next.js

Next.js is a React framework that provides a great developer experience with features like server-side rendering, static site generation, and API routes.

## Why Next.js?

- **Performance**: Optimized for production with automatic code splitting
- **SEO**: Server-side rendering improves search engine optimization
- **Developer Experience**: Hot reloading, TypeScript support, and more
- **Flexibility**: Can be used for static sites, dynamic apps, or hybrid approaches

## Installation

\`\`\`bash
npx create-next-app@latest my-app
cd my-app
npm run dev
\`\`\`

## Key Features

### App Router
The new App Router provides a more intuitive way to structure your application:

\`\`\`typescript
// app/page.tsx
export default function Home() {
  return <h1>Hello, Next.js!</h1>
}
\`\`\`

### Server Components
Server Components run on the server and can directly access backend resources:

\`\`\`typescript
// app/posts/page.tsx
async function Posts() {
  const posts = await fetch('https://api.example.com/posts')
  return <div>{/* Render posts */}</div>
}
\`\`\`

## Conclusion

Next.js is a powerful framework that makes building React applications easier and more performant. Start building your next project with Next.js today!`,
      excerpt: 'Learn the basics of Next.js and how to get started building modern web applications.',
      status: PostStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 86400000), // 1 day ago
      authorId: admin.id,
      readingTime: 5,
      tagSlugs: ['nextjs', 'react', 'tutorials'],
      categorySlugs: ['programming', 'web-development']
    },
    {
      title: 'Building a Blog with Next.js and Prisma',
      slug: 'building-blog-nextjs-prisma',
      content: `# Building a Blog with Next.js and Prisma

In this tutorial, we'll build a complete blog application using Next.js and Prisma for database management.

## Prerequisites

- Node.js 18+ installed
- Basic knowledge of React and TypeScript
- PostgreSQL database (local or cloud)

## Project Setup

1. **Create Next.js App**
\`\`\`bash
npx create-next-app@latest blog-app --typescript --tailwind --app
cd blog-app
\`\`\`

2. **Install Prisma**
\`\`\`bash
npm install prisma @prisma/client
npx prisma init
\`\`\`

3. **Configure Database**
Update your \`prisma/schema.prisma\` file with your database URL and schema.

## Database Schema

\`\`\`prisma
model Post {
  id        String   @id @default(uuid())
  title     String
  content   String
  published Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
\`\`\`

## API Routes

Create API routes for CRUD operations:

\`\`\`typescript
// app/api/posts/route.ts
import { prisma } from '@/lib/prisma'

export async function GET() {
  const posts = await prisma.post.findMany()
  return Response.json(posts)
}
\`\`\`

## Admin Interface

Build an admin interface for managing posts:

- Post creation and editing
- Media upload
- User management
- Settings configuration

## Conclusion

This setup provides a solid foundation for a modern blog application with admin capabilities.`,
      excerpt: 'Learn how to build a complete blog application with Next.js, Prisma, and admin interface.',
      status: PostStatus.DRAFT,
      publishedAt: null,
      authorId: admin.id,
      readingTime: 8,
      tagSlugs: ['nextjs', 'prisma', 'tutorials'],
      categorySlugs: ['programming', 'tutorials']
    }
  ]

  for (const postData of samplePosts) {
    const { tagSlugs, categorySlugs, ...post } = postData
    
    const createdPost = await prisma.post.create({
      data: {
        ...post,
        tags: {
          create: tagSlugs.map(slug => ({
            tag: {
              connect: { slug }
            }
          }))
        },
        categories: {
          create: categorySlugs.map(slug => ({
            category: {
              connect: { slug }
            }
          }))
        }
      }
    })

    console.log('Created post:', createdPost.title)
  }

  // Create default settings
  const settings = [
    {
      key: 'site_name',
      value: 'Truong Blog',
      description: 'The name of your blog'
    },
    {
      key: 'site_description',
      value: 'A modern blog built with Next.js and Prisma',
      description: 'Brief description of your blog'
    },
    {
      key: 'site_url',
      value: 'http://localhost:3000',
      description: 'Your site URL'
    },
    {
      key: 'contact_email',
      value: 'admin@truongblog.com',
      description: 'Contact email address'
    },
    {
      key: 'social_links',
      value: {
        twitter: 'https://twitter.com/truongblog',
        github: 'https://github.com/truongblog',
        linkedin: 'https://linkedin.com/in/truongblog'
      },
      description: 'Social media links'
    },
    {
      key: 'posts_per_page',
      value: 10,
      description: 'Number of posts per page'
    },
    {
      key: 'comments_enabled',
      value: true,
      description: 'Enable comments on posts'
    },
    {
      key: 'comment_moderation',
      value: true,
      description: 'Moderate comments before publishing'
    }
  ]

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting
    })
  }

  console.log('Created default settings')

  console.log('Database seeded successfully!')
  console.log('Admin credentials:')
  console.log('Email: admin@truongblog.com')
  console.log('Password: admin123')
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
