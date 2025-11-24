import { Post, Tag, User, PostStatus } from '@prisma/client'

export interface DatabasePost {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  featuredImage: string | null
  images: any | null
  status: PostStatus
  publishedAt: Date | null
  createdAt: Date
  updatedAt: Date
  authorId: string
  readingTime: number | null
  thumbnail: string | null
  viewCount: number
  author: User
  tags: Array<{
    tag: Tag
  }>
  categories: Array<{
    category: {
      id: string
      name: string
      slug: string
      description: string | null
    }
  }>
}

export interface PostWithTags extends Omit<DatabasePost, 'tags'> {
  tags: Tag[]
}

// Helper function to transform database post to match ListLayout interface
export function transformDatabasePost(post: DatabasePost) {
  return {
    path: `blog/${post.slug}`,
    date: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
    title: post.title,
    summary: post.excerpt || '',
    tags: post.tags.map(pt => pt.tag.name),
    slug: post.slug,
    id: post.id,
    author: post.author.name,
    readingTime: post.readingTime,
    viewCount: post.viewCount,
    status: post.status,
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt
  }
}
