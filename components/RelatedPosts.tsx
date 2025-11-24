import Link from '@/components/Link';

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
}

interface RelatedPostsProps {
  posts: RelatedPost[];
  previousPost?: { id: string; title: string; slug: string };
  nextPost?: { id: string; title: string; slug: string };
}

export default function RelatedPosts({ posts, previousPost, nextPost }: RelatedPostsProps) {
  return (
    <div className="space-y-8 mt-12">
      {/* Previous/Next Navigation */}
      {(previousPost || nextPost) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-8 border-t border-gray-200 dark:border-gray-700">
          {previousPost && (
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Bài viết trước</p>
              <Link
                href={`/blog/${previousPost.slug}`}
                className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <p className="font-medium text-gray-900 dark:text-gray-100">{previousPost.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">← Xem bài viết trước</p>
              </Link>
            </div>
          )}
          {nextPost && (
            <div className={previousPost ? '' : 'md:col-start-2'}>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Bài viết tiếp theo</p>
              <Link
                href={`/blog/${nextPost.slug}`}
                className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-right"
              >
                <p className="font-medium text-gray-900 dark:text-gray-100">{nextPost.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Xem bài viết tiếp →</p>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Related Posts */}
      {posts && posts.length > 0 && (
        <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Bài viết liên quan
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="block p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <p className="font-medium text-gray-900 dark:text-gray-100">{post.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

