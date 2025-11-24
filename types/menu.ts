export type MenuItemLink = {
  type: 'link'
  title: string
  href: string
}

export type MenuItemCategoryGroup = {
  type: 'category'
  // one or many category slugs to include under this label
  slugs: string[]
  // optional base path to build links, defaults to '/categories'
  basePath?: string
}

export type MenuItemConfig = MenuItemLink | MenuItemCategoryGroup

export type MenuLabelConfig = {
  id: string
  label: string
  items: MenuItemConfig[]
}

export type ResolvedMenuItem = {
  title: string
  href: string
}

export type ResolvedMenuLabel = {
  id: string
  label: string
  items: ResolvedMenuItem[]
}


