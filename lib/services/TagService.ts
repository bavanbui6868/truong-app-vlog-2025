import { BaseService } from './BaseService'

export interface TagWithPostCount {
  id: string
  name: string
  slug: string
  description: string | null
  color: string | null
  createdAt: Date
  posts: Array<{ id: string }>
}

export interface TagWithPosts {
  id: string
  name: string
  slug: string
  description: string | null
  color: string | null
  createdAt: Date
  posts: Array<{
    post: {
      id: string
      title: string
      slug: string
      content: string
      excerpt: string | null
      featuredImage: string | null
      images: any
      status: string
      publishedAt: Date | null
      createdAt: Date
      updatedAt: Date
      authorId: string
      readingTime: number | null
      viewCount: number
      author: {
        id: string
        name: string
        email: string
        avatar: string | null
        bio: string | null
      }
      tags: Array<{
        tag: {
          id: string
          name: string
          slug: string
        }
      }>
      categories: Array<{
        category: {
          id: string
          name: string
          slug: string
        }
      }>
    }
  }>
}

export class TagService extends BaseService {
  /**
   * Get all tags with post counts
   */
  async getAllTagsWithPostCount(): Promise<TagWithPostCount[]> {
    return this.safeExecute(
      async () => {
        const tags = await this.prisma.tag.findMany({
          include: {
            posts: {
              select: {
                postId: true,
              },
            },
          },
        })
        return tags.map(tag => ({
          ...tag,
          posts: tag.posts.map((p: { postId: string }) => ({ id: p.postId }))
        })) as TagWithPostCount[]
      },
      'getAllTagsWithPostCount'
    )
  }

  /**
   * Get all tags (simple list)
   */
  async getAllTags() {
    return this.safeExecute(
      () => this.prisma.tag.findMany(),
      'getAllTags'
    )
  }

  /**
   * Get tag by slug with posts
   */
  async getTagBySlugWithPosts(slug: string): Promise<TagWithPosts | null> {
    return this.safeExecute(
      async () => {
        const tag = await this.prisma.tag.findUnique({
          where: { slug },
          include: {
            posts: {
              include: {
                post: {
                  include: {
                    author: {
                      select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true,
                        bio: true,
                      }
                    },
                    tags: {
                      include: {
                        tag: {
                          select: {
                            id: true,
                            name: true,
                            slug: true
                          }
                        }
                      }
                    },
                    categories: {
                      include: {
                        category: {
                          select: {
                            id: true,
                            name: true,
                            slug: true
                          }
                        }
                      }
                    }
                  }
                }
              },
              orderBy: {
                post: { publishedAt: 'desc' }
              }
            }
          }
        })

        if (!tag) return null

        // Remove Prisma's edge join fields, transform to required structure if necessary
        return {
          ...tag,
          posts: tag.posts.map((postTag: any) => ({
            post: {
              ...postTag.post,
              tags: postTag.post.tags.map((t: any) => ({
                tag: {
                  id: t.tag.id,
                  name: t.tag.name,
                  slug: t.tag.slug
                }
              })),
              categories: postTag.post.categories.map((c: any) => ({
                category: {
                  id: c.category.id,
                  name: c.category.name,
                  slug: c.category.slug
                }
              }))
            }
          }))
        }
      },
      'getTagBySlugWithPosts'
    )
  }

  /**
   * Get tag by slug (simple)
   */
  async getTagBySlug(slug: string) {
    return this.safeExecute(
      () => this.prisma.tag.findUnique({
        where: { slug }
      }),
      'getTagBySlug'
    )
  }

  /**
   * Get tags with post counts for static generation
   */
  async getTagsForStaticGeneration() {
    const tags = await this.getAllTagsWithPostCount()
    return tags.map((tag) => ({
      tag: encodeURI(tag.slug),
    }))
  }

  /**
   * Get tag post counts for pagination static generation
   */
  async getTagPostCountsForPagination(postsPerPage: number = 5) {
    const tags = await this.getAllTagsWithPostCount()
    
    return tags.flatMap((tag) => {
      const tagSlug = tag.slug
      const postCount = tag.posts.length
      const totalPages = Math.max(1, Math.ceil(postCount / postsPerPage))
      return Array.from({ length: totalPages }, (_, i) => ({
        tag: encodeURI(tagSlug),
        page: (i + 1).toString(),
      }))
    })
  }

  /**
   * Transform tags for frontend display with counts
   */
  transformTagsWithCounts(tags: TagWithPostCount[]): Record<string, number> {
    const tagCounts: Record<string, number> = {}
    tags.forEach((tag) => {
      tagCounts[tag.name] = tag.posts.length
    })
    return tagCounts
  }

  /**
   * Get sorted tag names by post count
   */
  getSortedTagNames(tagCounts: Record<string, number>): string[] {
    const tagKeys = Object.keys(tagCounts)
    return tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])
  }
}
