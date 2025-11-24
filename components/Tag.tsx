import Link from 'next/link'
import { slug } from 'github-slugger'
interface Props {
  tag: any
}

const Tag = ({ tag }: Props) => {
  console.log(tag)
  return (
    <Link
      href={`/tags/${slug(tag.name)}`}
      className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 mr-3 text-sm font-medium uppercase"
    >
      {tag.name}
    </Link>
  )
}

export default Tag
