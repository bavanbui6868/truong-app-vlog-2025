import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import { formatDate } from 'pliny/utils/formatDate'
import NewsletterForm from 'pliny/ui/NewsletterForm'

const MAX_DISPLAY = 5

// Utility: Group posts by category name string (post.categories[0]?.name for each post)
function groupPostsByCategory(posts) {
  return posts.reduce((acc, post) => {
    // Category name: assumes post.categories is an array with name property (fallback: 'Uncategorized')
    const categoryName =
      Array.isArray(post.categories) && post.categories.length > 0
        ? post.categories[0]?.name || 'Uncategorized'
        : 'Uncategorized'
    if (!acc[categoryName]) acc[categoryName] = []
    acc[categoryName].push(post)
    return acc
  }, {})
}

export default function Home({ posts }) {
  const postsByCategory = groupPostsByCategory(posts || [])

  const hasPosts =
    posts && Array.isArray(posts) && posts.length > 0 && Object.keys(postsByCategory).length > 0

  return (
    <>
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        {/* <div className="mb-10">
          <h1 className="text-4xl font-bold leading-tight text-gray-900 dark:text-white mb-2">
            Latest Posts
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            {siteMetadata.description}
          </p>
        </div> */}

        {/* Split posts by category */}
        {!hasPosts && (
          <div className="text-center text-gray-500 mb-8">No posts found.</div>
        )}

        {Object.entries(postsByCategory).map(([category, categoryPosts]) => (
          <div key={category} className="mb-14">
            <h2 className="text-2xl font-semibold tracking-tight mb-6 text-primary-600 dark:text-primary-400 flex items-center gap-4">
              <span>{category}</span>
              <span className="inline-block bg-gray-200 dark:bg-gray-700 text-xs px-2 py-0.5 rounded-full text-gray-700 dark:text-gray-200">
                {categoryPosts.length}
              </span>
            </h2>
            <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {categoryPosts.slice(0, MAX_DISPLAY).map((post) => {
                const { slug, date, title, summary, tags, thumbnail } = post
                return (
                  <div
                    key={slug}
                    className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden flex flex-col h-full transition-transform transform hover:-translate-y-1 hover:shadow-xl"
                  >
                    {thumbnail && (
                      <Link href={`/blog/${slug}`}>
                        <img
                          src={thumbnail}
                          alt={title}
                          className="w-full h-56 object-cover"
                          loading="lazy"
                        />
                      </Link>
                    )}
                    <div className="flex-1 flex flex-col px-6 py-6">
                      {/* <div className="mb-3 flex flex-wrap items-center gap-2">
                        {tags?.map((tag) => (
                          <Tag key={tag?.id} tag={tag} />
                        ))}
                      </div> */}
                      <h2 className="mb-2 text-2xl font-bold leading-tight">
                        <Link
                          href={`/blog/${slug}`}
                          className="text-gray-900 dark:text-white hover:text-primary-500 dark:hover:text-primary-400"
                        >
                          {title}
                        </Link>
                      </h2>
                      <div className="mb-4 flex items-center text-gray-500 text-sm space-x-1">
                        <span>
                          <time dateTime={date}>{formatDate(date, siteMetadata.locale)}</time>
                        </span>
                      </div>
                      <p className="mb-4 text-gray-700 dark:text-gray-300 flex-1">{summary}</p>
                      <div className="mt-auto">
                        <Link
                          href={`/blog/${slug}`}
                          className="inline-block text-primary-600 dark:text-primary-400 font-semibold hover:underline"
                          aria-label={`Xem thêm: "${title}"`}
                        >
                          Read More &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            {categoryPosts.length > MAX_DISPLAY && (
              <div className="flex justify-center mt-8">
                <Link
                  href={`/blog?category=${encodeURIComponent(category)}`}
                  className="inline-block px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-lg shadow transition"
                  aria-label={`Tất cả bài viết trong "${category}"`}
                >
                  Tất cả bài viết trong "{category}" &rarr;
                </Link>
              </div>
            )}
          </div>
        ))}

        {/* Show all posts button if any category is longer than MAX_DISPLAY */}
        {hasPosts && posts.length > MAX_DISPLAY && (
          <div className="flex justify-center mt-12">
            <Link
              href="/blog"
              className="inline-block px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-lg shadow transition"
              aria-label="Tất cả bài viết"
            >
              Tất cả bài viết &rarr;
            </Link>
          </div>
        )}

        {/* Newsletter Form */}
        {siteMetadata.newsletter?.provider && (
          <div className="flex items-center justify-center pt-12">
            <div className="w-full max-w-xl">
              <NewsletterForm />
            </div>
          </div>
        )}
        {/* Youtube Podcast iframe - like https://www.hieu.tv/podcast at bottom */}
        <div className="flex justify-center mt-16 mb-0">
          <div className="w-full max-w-3xl rounded-2xl overflow-hidden shadow-lg">
            <div className="aspect-w-16 aspect-h-9">
              <iframe
                src="https://www.youtube.com/embed/videoseries?list=PLxVRN1NHbQRJ799y3z6iFrnxIIrmKmUCd"
                title="YouTube Podcast"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-80 md:h-[440px] bg-black"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
