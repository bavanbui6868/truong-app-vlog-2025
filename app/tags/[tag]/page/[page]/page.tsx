import { slug } from 'github-slugger'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { notFound } from 'next/navigation'
import { tagService, postService } from '../../../../../lib/services'

const POSTS_PER_PAGE = 5

export const generateStaticParams = async () => {
  // Fetch tag and post counts from database using service
  const tagParams = await tagService.getTagPostCountsForPagination(POSTS_PER_PAGE)
  return tagParams
}

export default async function TagPage(props: { params: Promise<{ tag: string; page: string }> }) {
  const params = await props.params
  const tagParam = decodeURI(params.tag)
  const pageNumber = parseInt(params.page)

  // Get posts by tag with pagination using service
  const { posts: tagPosts, pagination: tagPagination } = await postService.getPostsByTagPaginated(tagParam, pageNumber, POSTS_PER_PAGE)

  if (tagPosts.length === 0) {
    return notFound()
  }

  // Return 404 for invalid page numbers or empty pages
  if (pageNumber <= 0 || pageNumber > tagPagination.totalPages || isNaN(pageNumber)) {
    return notFound()
  }

  // Get tag info for title
  const tag = await tagService.getTagBySlug(tagParam)
  const title = tag ? tag.name[0].toUpperCase() + tag.name.split(' ').join('-').slice(1) : tagParam

  return (
    <ListLayout
      posts={tagPosts}
      initialDisplayPosts={tagPosts}
      pagination={tagPagination}
      title={title}
    />
  )
}
