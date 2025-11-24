import Main from './Main'
import { postService } from '@/lib/services'

export default async function Page() {
  // Fetch published posts from post service
  const posts = await postService.getAllPosts()
  console.log('posts1', posts)

  return <Main posts={posts} />
}
