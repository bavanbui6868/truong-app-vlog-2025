import { BaseService } from './BaseService'
import { PostStatus, Prisma } from '@prisma/client'
import type { DatabasePost } from '../../types/post'
import { slug } from 'github-slugger'

export interface PostNavigation {
  slug: string
  title: string
}

export class PostService extends BaseService {

  /**
   * Create a new post
   */
  async createPost(data: {
    title: string
    slug: string
    excerpt?: string
    content: string
    thumbnail?: string
    type?: 'CONTENT' | 'SERIES'
    level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null
    published: boolean
    tags?: string[]
    category?: string
    authorId: string
    lessons?: Array<{
      title: string
      videoUrl?: string
      content?: string
      order: number
    }>
    relatedPosts?: string[]
    previousPost?: string
    nextPost?: string
  }): Promise<DatabasePost | null> {
    return this.safeExecute(async () => {
      // Create the post
      const postResult: any = await this.prisma.$queryRawUnsafe(
        `INSERT INTO posts (
          id, title, slug, content, excerpt, thumbnail, type, level, status, published_at, author_id, created_at, updated_at
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4, $5, $6::"PostType", $7::"PostLevel", $8::"PostStatus", $9, $10, NOW(), NOW()
        ) RETURNING *`,
        data.title,
        data.slug,
        data.content,
        data.excerpt || null,
        data.thumbnail || null,
        data.type || 'CONTENT',
        data.level || null,
        data.published ? PostStatus.PUBLISHED : PostStatus.DRAFT,
        data.published ? new Date() : null,
        data.authorId
      );

      if (!postResult || postResult.length === 0) return null;
      const post = postResult[0];

      // Handle tags
      if (Array.isArray(data.tags) && data.tags.length > 0) {
        for (const tagId of data.tags) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_tags ("post_id", "tag_id") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            post.id,
            tagId
          );
        }
      }

      // Handle category
      if (data.category) {
        await this.prisma.$executeRawUnsafe(
          `INSERT INTO post_categories ("post_id", "category_id") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          post.id,
          data.category
        );
      }

      // Handle lessons (for SERIES type)
      if (data.type === 'SERIES' && Array.isArray(data.lessons)) {
        for (const lesson of data.lessons) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO lessons (id, post_id, title, video_url, content, "order", created_at, updated_at)
             VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())`,
            post.id,
            lesson.title,
            lesson.videoUrl || null,
            lesson.content || null,
            lesson.order
          );
        }
      }

      // Handle post relations (for CONTENT type)
      if (data.type === 'CONTENT') {
        // Related posts
        if (Array.isArray(data.relatedPosts)) {
          for (const relatedPostId of data.relatedPosts) {
            await this.prisma.$executeRawUnsafe(
              `INSERT INTO post_relations (id, source_post_id, target_post_id, relation_type, created_at)
               VALUES (gen_random_uuid(), $1, $2, 'RELATED'::"RelationType", NOW())
               ON CONFLICT DO NOTHING`,
              post.id,
              relatedPostId
            );
          }
        }

        // Previous post
        if (data.previousPost) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_relations (id, source_post_id, target_post_id, relation_type, created_at)
             VALUES (gen_random_uuid(), $1, $2, 'PREVIOUS'::"RelationType", NOW())
             ON CONFLICT DO NOTHING`,
            post.id,
            data.previousPost
          );
        }

        // Next post
        if (data.nextPost) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_relations (id, source_post_id, target_post_id, relation_type, created_at)
             VALUES (gen_random_uuid(), $1, $2, 'NEXT'::"RelationType", NOW())
             ON CONFLICT DO NOTHING`,
            post.id,
            data.nextPost
          );
        }
      }

      // Fetch and return the complete post
      return await this.getPostById(post.id);
    }, 'createPost');
  }

  /**
   * Get post by ID with all relations
   */
  async getPostById(id: string): Promise<DatabasePost | null> {
    return this.safeExecute(async () => {
      const postRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM posts WHERE id = $1`,
        id
      );
      if (!postRows || postRows.length === 0) return null;
      const post = postRows[0];

      // Author
      const authorRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM users WHERE id = $1`,
        post.author_id
      );
      post.author = authorRows && authorRows[0] ? authorRows[0] : null;

      // Tags
      const tagRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT t.* FROM tags t
         JOIN post_tags pt ON pt."tag_id" = t.id
         WHERE pt."post_id" = $1`,
        id
      );
      post.tags = (tagRows || []).map((t: any) => ({ tag: t }));

      // Categories
      const catRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT c.* FROM categories c
         JOIN post_categories pc ON pc."category_id" = c.id
         WHERE pc."post_id" = $1`,
        id
      );
      post.categories = (catRows || []).map((c: any) => ({ category: c }));

      // Lessons (for SERIES)
      const lessonRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM lessons WHERE post_id = $1 ORDER BY "order" ASC`,
        id
      );
      // Map snake_case to camelCase
      post.lessons = (lessonRows || []).map((lesson: any) => ({
        id: lesson.id,
        title: lesson.title,
        videoUrl: lesson.video_url, // Map video_url to videoUrl
        content: lesson.content,
        order: lesson.order,
      }));

      // Post relations (for CONTENT)
      const relationRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT pr.relation_type, p.id, p.title, p.slug 
         FROM post_relations pr
         JOIN posts p ON p.id = pr.target_post_id
         WHERE pr.source_post_id = $1`,
        id
      );
      
      post.relatedPosts = (relationRows || [])
        .filter((r: any) => r.relation_type === 'RELATED')
        .map((r: any) => r.id);
      post.previousPost = (relationRows || []).find((r: any) => r.relation_type === 'PREVIOUS')?.id || null;
      post.nextPost = (relationRows || []).find((r: any) => r.relation_type === 'NEXT')?.id || null;

      return post;
    }, 'getPostById');
  }

  /**
   * Update a post by id
   * @param id - Post id
   * @param data - Data to update (title, slug, content, published, tags, category)
   * tags is select from database, can multiple chosen
   */
  async updatePost(
    id: string,
    data: {
      title?: string
      slug?: string
      excerpt?: string
      content?: string
      thumbnail?: string
      type?: 'CONTENT' | 'SERIES'
      level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | null
      published?: boolean
      tags?: string[] // array of tag IDs (as strings)
      category?: string
      lessons?: Array<{
        id?: string
        title: string
        videoUrl?: string
        content?: string
        order: number
      }>
      relatedPosts?: string[]
      previousPost?: string
      nextPost?: string
    }
  ): Promise<DatabasePost | null> {
    return this.safeExecute(async () => {
      // Compose SQL SET fragment dynamically from defined fields only
      const fields: string[] = []
      const values: any[] = []
      let idx = 1

      if (data.title !== undefined) {
        fields.push(`title = $${idx++}`)
        values.push(data.title)
      }
      if (data.slug !== undefined) {
        fields.push(`slug = $${idx++}`)
        values.push(data.slug)
      }
      if (data.excerpt !== undefined) {
        fields.push(`excerpt = $${idx++}`)
        values.push(data.excerpt)
      }
      if (data.content !== undefined) {
        fields.push(`content = $${idx++}`)
        values.push(data.content)
      }
      if (data.thumbnail !== undefined) {
        fields.push(`thumbnail = $${idx++}`)
        values.push(data.thumbnail || null)
      }
      if (data.type !== undefined) {
        fields.push(`type = $${idx++}::"PostType"`)
        values.push(data.type)
      }
      if (data.level !== undefined) {
        if (data.level) {
          fields.push(`level = $${idx++}::"PostLevel"`)
          values.push(data.level)
        } else {
          fields.push(`level = $${idx++}`)
          values.push(null)
        }
      }
      if (typeof data.published !== 'undefined') {
        fields.push(`status = $${idx++}::"PostStatus"`)
        values.push(data.published ? PostStatus.PUBLISHED : PostStatus.DRAFT)
        fields.push(`published_at = $${idx++}`)
        values.push(data.published ? new Date() : null)
      }

      // If nothing to update in core fields
      if (fields.length === 0 && !data.tags && !data.category) {
        // Nothing to do
        return await this.prisma.$queryRawUnsafe(
          `SELECT * FROM posts WHERE id = $1`,
          id
        ) as DatabasePost | null
      }

      // Update core fields (table name is "posts")
      if (fields.length > 0) {
        const setClause = fields.join(", ")
        values.push(id)
        await this.prisma.$executeRawUnsafe(
          `UPDATE posts SET ${setClause} WHERE id = $${values.length}`,
          ...values
        )
      }

      // Handle tags (select from database, can multiple be chosen)
      // tags is an array of tag IDs selected from the database
      if (Array.isArray(data.tags)) {
        // Remove all current post_tags
        await this.prisma.$executeRawUnsafe(
          `DELETE FROM post_tags WHERE "post_id" = $1`, id
        )

        // Insert selected tags (as IDs) into post_tags
        for (const tagId of data.tags) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_tags ("post_id", "tag_id") VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            id, tagId
          )
        }
      }

      // Handle category: use "categories" and "post_categories" tables
      if (data.category !== undefined) {
        // Remove all post_categories for this post
        await this.prisma.$executeRawUnsafe(
          `DELETE FROM post_categories WHERE "post_id" = $1`, id
        );

        if (data.category && data.category.length > 0) {
          // Assume category is a GUID and exists in the categories table
          // Just link the post to the existing category
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_categories ("post_id", "category_id") VALUES ($1, $2)
              ON CONFLICT DO NOTHING`,
            id, data.category
          );
        }
      }

      // Final result: select post with author, tags, categories
      const postRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM posts WHERE id = $1`, id
      )
      if (!postRows || postRows.length === 0) return null
      const post = postRows[0]

      // Author
      const authorRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM users WHERE id = $1`, post.author_id
      )
      post.author = authorRows && authorRows[0] ? authorRows[0] : null

      // Tags
      const tagRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT t.* FROM tags t
         JOIN post_tags pt ON pt."tag_id" = t.id
         WHERE pt."post_id" = $1`, id
      )
      post.tags = (tagRows || []).map((t: any) => ({ tag: t }))

      // Categories
      const catRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT c.* FROM categories c
         JOIN post_categories pc ON pc."category_id" = c.id
         WHERE pc."post_id" = $1`, id
      )
      post.categories = (catRows || []).map((c: any) => ({ category: c }))

      // Handle lessons (for SERIES type)
      if (data.lessons !== undefined) {
        // Delete all existing lessons
        await this.prisma.$executeRawUnsafe(
          `DELETE FROM lessons WHERE post_id = $1`,
          id
        );
        // Insert new lessons
        if (Array.isArray(data.lessons)) {
          for (const lesson of data.lessons) {
            await this.prisma.$executeRawUnsafe(
              `INSERT INTO lessons (id, post_id, title, video_url, content, "order", created_at, updated_at)
               VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())`,
              id,
              lesson.title,
              lesson.videoUrl || null,
              lesson.content || null,
              lesson.order
            );
          }
        }
      }

      // Handle post relations (for CONTENT type)
      if (data.relatedPosts !== undefined || data.previousPost !== undefined || data.nextPost !== undefined) {
        // Delete existing relations
        await this.prisma.$executeRawUnsafe(
          `DELETE FROM post_relations WHERE source_post_id = $1`,
          id
        );

        // Insert new relations
        if (data.relatedPosts && Array.isArray(data.relatedPosts)) {
          for (const relatedPostId of data.relatedPosts) {
            await this.prisma.$executeRawUnsafe(
              `INSERT INTO post_relations (id, source_post_id, target_post_id, relation_type, created_at)
               VALUES (gen_random_uuid(), $1, $2, 'RELATED'::"RelationType", NOW())
               ON CONFLICT DO NOTHING`,
              id,
              relatedPostId
            );
          }
        }

        if (data.previousPost) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_relations (id, source_post_id, target_post_id, relation_type, created_at)
             VALUES (gen_random_uuid(), $1, $2, 'PREVIOUS'::"RelationType", NOW())
             ON CONFLICT DO NOTHING`,
            id,
            data.previousPost
          );
        }

        if (data.nextPost) {
          await this.prisma.$executeRawUnsafe(
            `INSERT INTO post_relations (id, source_post_id, target_post_id, relation_type, created_at)
             VALUES (gen_random_uuid(), $1, $2, 'NEXT'::"RelationType", NOW())
             ON CONFLICT DO NOTHING`,
            id,
            data.nextPost
          );
        }
      }

      return await this.getPostById(id)
    }, 'updatePost')
  }
  
  /**
   * Delete a post by id
   */
  async deletePost(id: string): Promise<boolean> {
    return this.safeExecute(async () => {
      const result: any = await this.prisma.$executeRawUnsafe(
        `DELETE FROM posts WHERE id = $1`,
        id
      );
      return result > 0;
    }, 'deletePost');
  }

  /**
   * Get all published posts with relations
   */
  async getPublishedPosts(): Promise<DatabasePost[]> {
    return this.safeExecute(
      () => this.prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { not: null }
        },
        include: {
          author: true,
          tags: { include: { tag: true } },
          categories: { include: { category: true } }
        },
        orderBy: { publishedAt: 'desc' }
      }),
      'getPublishedPosts'
    )
  }

    /**
   * Get all published posts with relations
   */
    async getAllPosts(): Promise<DatabasePost[]> {
      return this.safeExecute(async () => {
        // Fetch all posts (you can add status/deleted filters here if wanted)
        const posts: any = await this.prisma.$queryRawUnsafe(
          `SELECT * FROM posts ORDER BY "published_at" DESC`
        );

        // For each post, fetch author, tags, categories
        for (let post of posts) {
          // Author
          const authorRows: any = await this.prisma.$queryRawUnsafe(
            `SELECT * FROM users WHERE id = $1`, post.author_id
          );
          post.author = authorRows && authorRows[0] ? authorRows[0] : null;

          // Tags
          const tagRows: any = await this.prisma.$queryRawUnsafe(
            `SELECT t.* FROM tags t
             JOIN post_tags pt ON pt."tag_id" = t.id
             WHERE pt."post_id" = $1`, post.id
          );
          post.tags = (tagRows || []).map((t: any) => ({ tag: t }));

          // Categories
          const catRows: any = await this.prisma.$queryRawUnsafe(
            `SELECT c.* FROM categories c
             JOIN post_categories pc ON pc."category_id" = c.id
             WHERE pc."post_id" = $1`, post.id
          );
          console.log("categories", catRows);
          post.category = catRows && catRows.length > 0 ? catRows[0] : null;
          console.log("post", post);
        }

        return posts;
      }, 'getAllPosts');
    }

  /**
   * Get published posts with pagination
   */
  async getPublishedPostsPaginated(page: number, limit: number = 5) {
    const posts = await this.getPublishedPosts()
    const totalPages = Math.ceil(posts.length / limit)
    const startIndex = limit * (page - 1)
    const endIndex = startIndex + limit
    const paginatedPosts = posts.slice(startIndex, endIndex)

    return {
      posts: paginatedPosts,
      pagination: {
        currentPage: page,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }
  }

  /**
   * Get total count of published posts
   */
  async getPublishedPostsCount(): Promise<number> {
    return this.safeExecute(
      () => this.prisma.post.count({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { not: null }
        }
      }),
      'getPublishedPostsCount'
    )
  }

  /**
   * Get post by slug with all relations
   */
  async getPostBySlug(slug: string): Promise<DatabasePost | null> {
    return this.safeExecute(async () => {
      const postRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM posts WHERE slug = $1`,
        slug
      );
      if (!postRows || postRows.length === 0) return null;
      const post = postRows[0];

      // Author
      const authorRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT * FROM users WHERE id = $1`,
        post.author_id
      );
      post.author = authorRows && authorRows[0] ? authorRows[0] : null;

      // Tags
      const tagRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT t.* FROM tags t
         JOIN post_tags pt ON pt."tag_id" = t.id
         WHERE pt."post_id" = $1`,
        post.id
      );
      post.tags = (tagRows || []).map((t: any) => ({ tag: t }));

      // Categories
      const catRows: any = await this.prisma.$queryRawUnsafe(
        `SELECT c.* FROM categories c
         JOIN post_categories pc ON pc."category_id" = c.id
         WHERE pc."post_id" = $1`,
        post.id
      );
      post.categories = (catRows || []).map((c: any) => ({ category: c }));

      // Lessons (for SERIES)
      if (post.type === 'SERIES') {
        const lessonRows: any = await this.prisma.$queryRawUnsafe(
          `SELECT * FROM lessons WHERE post_id = $1 ORDER BY "order" ASC`,
          post.id
        );
        // Map snake_case to camelCase
        post.lessons = (lessonRows || []).map((lesson: any) => ({
          id: lesson.id,
          title: lesson.title,
          videoUrl: lesson.video_url, // Map video_url to videoUrl
          content: lesson.content,
          order: lesson.order,
        }));
      }

      // Post relations (for CONTENT)
      if (post.type === 'CONTENT') {
        const relationRows: any = await this.prisma.$queryRawUnsafe(
          `SELECT pr.relation_type, p.id, p.title, p.slug 
           FROM post_relations pr
           JOIN posts p ON p.id = pr.target_post_id
           WHERE pr.source_post_id = $1`,
          post.id
        );
        
        post.relatedPosts = relationRows || [];
        post.previousPost = (relationRows || []).find((r: any) => r.relation_type === 'PREVIOUS');
        post.nextPost = (relationRows || []).find((r: any) => r.relation_type === 'NEXT');
      }

      return post;
    }, 'getPostBySlug');
  }

  /**
   * Get post for metadata generation (minimal data)
   */
  async getPostForMetadata(slug: string) {
    return this.safeExecute(
      () => this.prisma.post.findUnique({
        where: { slug },
        include: { author: true }
      }),
      'getPostForMetadata'
    )
  }

  /**
   * Get all post slugs for static generation
   */
  async getAllPostSlugs(): Promise<Array<{ slug: string }>> {
    return this.safeExecute(
      () => this.prisma.post.findMany({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { not: null }
        },
        select: { slug: true }
      }),
      'getAllPostSlugs'
    )
  }

  /**
   * Get previous post (chronologically)
   */
  async getPreviousPost(currentPostDate: Date): Promise<PostNavigation | null> {
    return this.safeExecute(
      () => this.prisma.post.findFirst({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { not: null, lt: currentPostDate }
        },
        orderBy: { publishedAt: 'desc' },
        select: { slug: true, title: true }
      }),
      'getPreviousPost'
    )
  }

  /**
   * Get next post (chronologically)
   */
  async getNextPost(currentPostDate: Date): Promise<PostNavigation | null> {
    return this.safeExecute(
      () => this.prisma.post.findFirst({
        where: {
          status: PostStatus.PUBLISHED,
          publishedAt: { not: null, gt: currentPostDate },
        },
        orderBy: { publishedAt: 'asc' },
        select: { slug: true, title: true }
      }),
      'getNextPost'
    )
  }

  /**
   * Get posts by tag slug
   */
  async getPostsByTag(tagSlug: string): Promise<DatabasePost[]> {
    const tag = await this.safeExecute(
      () => this.prisma.tag.findUnique({
        where: { slug: tagSlug },
        include: {
          posts: {
            include: {
              post: {
                include: {
                  author: true,
                  tags: { 
                    include: { 
                      tag: true 
                    } 
                  },
                  categories: {
                    include: {
                      category: true
                    }
                  },
                },
              },
            },
            orderBy: {
              post: { publishedAt: 'desc' },
            },
          },
        },
      }),
      'getPostsByTag'
    )

    if (!tag) {
      return []
    }

    // Filter to only published posts and transform structure
    return tag.posts
      .map((pt) => pt.post)
      .filter((post) => post.status === 'PUBLISHED' && post.publishedAt !== null)
      .sort((a, b) => (b.publishedAt && a.publishedAt ? +new Date(b.publishedAt) - +new Date(a.publishedAt) : 0))
  }

  /**
   * Get posts by tag with pagination
   */
  async getPostsByTagPaginated(tagSlug: string, page: number, limit: number = 5) {
    const posts = await this.getPostsByTag(tagSlug)
    const totalPages = Math.ceil(posts.length / limit)
    const startIndex = limit * (page - 1)
    const endIndex = startIndex + limit
    const paginatedPosts = posts.slice(startIndex, endIndex)

    return {
      posts: paginatedPosts,
      pagination: {
        currentPage: page,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }
  }
}
