import 'css/prism.css'
import 'katex/dist/katex.css'

import PageTitle from '@/components/PageTitle'
import { components } from '@/components/MDXComponents'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import PostSimple from '@/layouts/PostSimple'
import PostLayout from '@/layouts/PostLayout'
import PostBanner from '@/layouts/PostBanner'
import SeriesPost from '@/components/SeriesPost'
import RelatedPosts from '@/components/RelatedPosts'
import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { notFound } from 'next/navigation'
import { postService, userService } from '../../../lib/services'

const defaultLayout = 'PostLayout'
const layouts = {
  PostSimple,
  PostLayout,
  PostBanner,
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  const slug = decodeURI(params.slug.join('/'))
  
  const post = await postService.getPostForMetadata(slug)
  
  if (!post) {
    return
  } 

  const publishedAt = post.publishedAt?.toISOString() || post.createdAt?.toISOString()
  const modifiedAt = post.updatedAt?.toISOString() || post.createdAt.toISOString()
  const authors = [post.author.name]
  let imageList = [siteMetadata.socialBanner]
  if (post.featuredImage) {
    imageList = [post.featuredImage]
  }
  const ogImages = imageList.map((img) => {
    return {
      url: img && img.includes('http') ? img : siteMetadata.siteUrl + img,
    }
  })

  return {
    title: post.title,
    description: post.excerpt || '',
    openGraph: {
      title: post.title,
      description: post.excerpt || '',
      siteName: siteMetadata.title,
      locale: 'en_US',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: './',
      images: ogImages,
      authors: authors.length > 0 ? authors : [siteMetadata.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt || '',
      images: imageList,
    },
  }
}

export const generateStaticParams = async () => {
  const posts = await postService.getAllPostSlugs()
  
  return posts.map((p) => ({ slug: p.slug.split('/').map((name) => decodeURI(name)) }))
}

export default async function Page(props: { params: Promise<{ slug: string[] }> }) {
  const params = await props.params
  const slug = decodeURI(params.slug.join('/'))
  
  const post = await postService.getPostBySlug(slug)
  
  if (!post) {
    return notFound()
  }

  // Transform post to match layout expectations
  const authorDetails = [userService.transformUserForFrontend(post.author)]

  const mainContent = {
    slug: post.slug,
    date: post.publishedAt?.toISOString() || post.createdAt?.toISOString(),
    title: post.title,
    summary: post.excerpt || '',
    tags: post.tags.map(pt => pt.tag.name),
    images: post.thumbnail ? [post.thumbnail] : (post.featuredImage ? [post.featuredImage] : []),
    authors: [post.author.name],
    layout: defaultLayout
  }

  // Get navigation and related posts for CONTENT type
  let prevPost: { slug: string; title: string } | undefined
  let nextPost: { slug: string; title: string } | undefined
  let relatedPosts: Array<{ id: string; title: string; slug: string }> = []

  if (post.type === 'CONTENT') {
    // Use configured previous/next posts if available
    if ((post as any).previousPost) {
      const prev = (post as any).previousPost
      prevPost = { slug: prev.slug, title: prev.title }
    } else {
      // Fallback to chronological
      const postDate = post.publishedAt || post.createdAt
      const chronological = await postService.getPreviousPost(postDate)
      if (chronological) prevPost = chronological
    }

    if ((post as any).nextPost) {
      const next = (post as any).nextPost
      nextPost = { slug: next.slug, title: next.title }
    } else {
      // Fallback to chronological
      const postDate = post.publishedAt || post.createdAt
      const chronological = await postService.getNextPost(postDate)
      if (chronological) nextPost = chronological
    }

    // Get related posts
    if ((post as any).relatedPosts && Array.isArray((post as any).relatedPosts)) {
      relatedPosts = (post as any).relatedPosts.map((rp: any) => ({
        id: rp.id || rp,
        title: rp.title || '',
        slug: rp.slug || ''
      }))
    }
  } else {
    // For SERIES, get chronological navigation
    const postDate = post.publishedAt || post.createdAt
    const [chronologicalPrev, chronologicalNext] = await Promise.all([
      postService.getPreviousPost(postDate),
      postService.getNextPost(postDate)
    ])
    if (chronologicalPrev) prevPost = chronologicalPrev
    if (chronologicalNext) nextPost = chronologicalNext
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || '',
    image: post.featuredImage || siteMetadata.socialBanner,
    datePublished: post.publishedAt?.toISOString() || post.createdAt?.toISOString(),
    dateModified: post.updatedAt?.toISOString() || post.createdAt?.toISOString(),
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: siteMetadata.title,
      logo: {
        '@type': 'ImageObject',
        url: siteMetadata.siteUrl + siteMetadata.logo,
      },
    },
  }

  const Layout = layouts[defaultLayout]

  // Get lessons for SERIES type
  const lessons = (post as any).lessons || []

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Layout 
        content={mainContent} 
        authorDetails={authorDetails} 
        next={nextPost ? { slug: nextPost.slug, title: nextPost.title } : undefined}
        prev={prevPost ? { slug: prevPost.slug, title: prevPost.title } : undefined}
      >
        {post.type === 'SERIES' ? (
          <SeriesPost lessons={lessons} postSlug={post.slug} />
        ) : (
          <>
            <div className="prose max-w-none dark:prose-invert">
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </div>
            <RelatedPosts 
              posts={relatedPosts}
              previousPost={prevPost ? { id: '', slug: prevPost.slug, title: prevPost.title } : undefined}
              nextPost={nextPost ? { id: '', slug: nextPost.slug, title: nextPost.title } : undefined}
            />
          </>
        )}
      </Layout>
    </>
  )
}
