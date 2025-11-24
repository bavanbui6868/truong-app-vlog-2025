import { slug } from 'github-slugger'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayoutWithTags'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'
import { tagService, postService } from '../../../lib/services'
import { notFound } from 'next/navigation'

const POSTS_PER_PAGE = 5

export async function generateMetadata(props: {
  params: Promise<{ tag: string }>
}): Promise<Metadata> {
  const params = await props.params
  const tag = decodeURI(params.tag)
  return genPageMetadata({
    title: tag,
    description: `${siteMetadata.title} ${tag} tagged content`,
    alternates: {
      canonical: './',
      types: {
        'application/rss+xml': `${siteMetadata.siteUrl}/tags/${tag}/feed.xml`,
      },
    },
  })
}

export const generateStaticParams = async () => {
  // Fetch all tags from the database using service
  const tags = await tagService.getAllTags()
  return tags.map((tag) => ({
    tag: encodeURI(tag.slug),
  }))
}

export default async function TagPage(props: { params: Promise<{ tag: string }> }) {
  const params = await props.params
  const tagParam = decodeURI(params.tag)

  // Get posts by tag using service
  const tagPosts = await postService.getPostsByTag(tagParam)

  if (tagPosts.length === 0) {
    return notFound()
  }
  
  const totalPages = Math.ceil(tagPosts.length / POSTS_PER_PAGE)
  const initialDisplayPosts = tagPosts.slice(0, POSTS_PER_PAGE)
  const pagination = {
    currentPage: 1,
    totalPages,
  }

  const title =
    tagParam.length > 0
      ? tagParam[0].toUpperCase() + tagParam.split(' ').join('-').slice(1)
      : tagParam

  return (
    <ListLayout
      posts={tagPosts}
      initialDisplayPosts={initialDisplayPosts}
      pagination={pagination}
      title={title}
    />
  )
}
