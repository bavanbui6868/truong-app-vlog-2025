import { MenuLabelConfig } from '@/types/menu'

// Edit this configuration to manage top-level labels and their child menus.
// Child items can be:
// - type 'category': provide one or more category slugs to auto-resolve titles/links
// - type 'link': provide explicit title and href

const menuConfig: MenuLabelConfig[] = [
  {
    id: 'learn',
    label: 'Learn',
    items: [
      {
        type: 'category',
        slugs: ['javascript', 'typescript', 'react'],
        // basePath: '/categories' // optional override
      },
      { type: 'link', title: 'All posts', href: '/blog' },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    items: [
      { type: 'link', title: 'Projects', href: '/projects' },
      { type: 'link', title: 'About', href: '/about' },
    ],
  },
]

export default menuConfig


