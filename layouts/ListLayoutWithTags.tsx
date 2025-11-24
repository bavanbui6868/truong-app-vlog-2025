'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { slug } from 'github-slugger'
import { formatDate } from 'pliny/utils/formatDate'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
// import tagData from 'app/tag-data.json' // Remove static import
import type { DatabasePost } from '../types/post'

interface PaginationProps {
  totalPages: number
  currentPage: number
}

// Union type for both Contentlayer and database posts
type PostData = CoreContent<Blog> | DatabasePost

interface ListLayoutProps {
  posts: PostData[]
  title: string
  initialDisplayPosts?: PostData[]
  pagination?: PaginationProps
}

function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const segments = pathname.split('/')
  const lastSegment = segments[segments.length - 1]
  const basePath = pathname
    .replace(/^\//, '') // Remove leading slash
    .replace(/\/page\/\d+\/?$/, '') // Remove any trailing /page
    .replace(/\/$/, '') // Remove trailing slash
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <div className="space-y-2 pt-6 pb-8 md:space-y-5">
      <nav className="flex justify-between">
        {!prevPage && (
          <button className="cursor-auto disabled:opacity-50" disabled={!prevPage}>
            Previous
          </button>
        )}
        {prevPage && (
          <Link
            href={currentPage - 1 === 1 ? `/${basePath}/` : `/${basePath}/page/${currentPage - 1}`}
            rel="prev"
          >
            Previous
          </Link>
        )}
        <span>
          {currentPage} of {totalPages}
        </span>
        {!nextPage && (
          <button className="cursor-auto disabled:opacity-50" disabled={!nextPage}>
            Next
          </button>
        )}
        {nextPage && (
          <Link href={`/${basePath}/page/${currentPage + 1}`} rel="next">
            Next
          </Link>
        )}
      </nav>
    </div>
  )
}

// Helper to get tag counts for a list of posts (for DB-backed post lists)
function getTagCountsFromPosts(posts: PostData[]) {
  const tagCounts: Record<string, number> = {}
  posts.forEach((post) => {
    // Database post
    if ('tags' in post && Array.isArray(post.tags)) {
      // DatabasePost with tags: { tag: { name, slug } }[]
      // We'll use 'name' here, you may choose 'slug' instead if preferred
      post.tags.forEach((tagObj) => {
        // tagObj can be { tag: { name, ... } }
        const tagName = tagObj?.tag?.name
        if (tagName) {
          tagCounts[tagName] = (tagCounts[tagName] || 0) + 1
        }
      })
    } else if ('tags' in post && Array.isArray(post.tags)) {
      // Contentlayer post, string[]
      post.tags.forEach((tagName) => {
        tagCounts[tagName] = (tagCounts[tagName] || 0) + 1
      })
    }
  })
  return tagCounts
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const pathname = usePathname()
  const [tagCounts, setTagCounts] = useState<Record<string, number>>({})
  const [sortedTags, setSortedTags] = useState<string[]>([])

  // Always recompute tagCounts and sortedTags on posts change.
  useEffect(() => {
    // Get tag data from the posts array (which, for DB routes, is already current)
    const counts = getTagCountsFromPosts(posts)
    setTagCounts(counts)
    setSortedTags(Object.keys(counts).sort((a, b) => counts[b] - counts[a]))
  }, [posts])

  const displayPosts = initialDisplayPosts.length > 0 ? initialDisplayPosts : posts

  return (
    <>
      <div>
        <div className="pt-6 pb-6">
          <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:hidden sm:text-4xl sm:leading-10 md:text-6xl md:leading-14 dark:text-gray-100">
            {title}
          </h1>
        </div>
        <div className="flex sm:space-x-24">
          <div className="hidden h-full max-h-screen max-w-[280px] min-w-[280px] flex-wrap overflow-auto rounded-sm bg-gray-50 pt-5 shadow-md sm:flex dark:bg-gray-900/70 dark:shadow-gray-800/40">
            <div className="px-6 py-4">
              {pathname.startsWith('/blog') ? (
                <h3 className="text-primary-500 font-bold uppercase">Tất cả bài viết</h3>
              ) : (
                <Link
                  href={`/blog`}
                  className="hover:text-primary-500 dark:hover:text-primary-500 font-bold text-gray-700 uppercase dark:text-gray-300"
                >
                  Tất cả bài viết
                </Link>
              )}
              <ul>
                {sortedTags.map((t) => {
                  return (
                    <li key={t} className="my-3">
                      {decodeURI(pathname.split('/tags/')[1]) === slug(t) ? (
                        <h3 className="text-primary-500 inline px-3 py-2 text-sm font-bold uppercase">
                          {`${t} (${tagCounts[t]})`}
                        </h3>
                      ) : (
                        <Link
                          href={`/tags/${slug(t)}`}
                          className="hover:text-primary-500 dark:hover:text-primary-500 px-3 py-2 text-sm font-medium text-gray-500 uppercase dark:text-gray-300"
                          aria-label={`View posts tagged ${t}`}
                        >
                          {`${t} (${tagCounts[t]})`}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          <div>
            <ul>
              {displayPosts.map((post) => {
                // Check if it's a database post or contentlayer post
                const isDatabasePost = 'id' in post && 'authorId' in post
                
                let path: string
                let date: string
                let title: string
                let summary: string
                let tags: string[]
                
                if (isDatabasePost) {
                  // Database post
                  const dbPost = post as DatabasePost
                  path = `blog/${dbPost.slug}`
                  date = dbPost.publishedAt?.toISOString() || dbPost.createdAt.toISOString()
                  title = dbPost.title
                  summary = dbPost.excerpt || ''
                  tags = dbPost.tags.map(pt => pt.tag.name)
                } else {
                  // Contentlayer post
                  const contentlayerPost = post as CoreContent<Blog>
                  path = contentlayerPost.path
                  date = contentlayerPost.date
                  title = contentlayerPost.title
                  summary = contentlayerPost.summary || ''
                  tags = contentlayerPost.tags || []
                }
                
                return (
                  <li key={isDatabasePost ? (post as DatabasePost).id : (post as CoreContent<Blog>).path} className="py-5">
                    <article className="flex flex-col space-y-2 xl:space-y-0">
                      <dl>
                        <dt className="sr-only">Published on</dt>
                        <dd className="text-base leading-6 font-medium text-gray-500 dark:text-gray-400">
                          <time dateTime={date} suppressHydrationWarning>
                            {formatDate(date, siteMetadata.locale)}
                          </time>
                        </dd>
                      </dl>
                      <div className="space-y-3">
                        <div>
                          <h2 className="text-2xl leading-8 font-bold tracking-tight">
                            <Link href={`/${path}`} className="text-gray-900 dark:text-gray-100">
                              {title}
                            </Link>
                          </h2>
                          <div className="flex flex-wrap">
                            {tags?.map((tag) => <Tag key={tag} text={tag} />)}
                          </div>
                        </div>
                        <div className="prose max-w-none text-gray-500 dark:text-gray-400">
                          {summary}
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
            {pagination && pagination.totalPages > 1 && (
              <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
            )}
          </div>
        </div>
      </div>
    </>
  )
}
