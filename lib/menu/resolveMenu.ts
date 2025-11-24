import { CategoryService } from '@/lib/services/CategoryService'
import { MenuLabelConfig, ResolvedMenuLabel, ResolvedMenuItem } from '@/types/menu'

function buildCategoryLink(basePath: string | undefined, slug: string): string {
  const base = basePath ?? '/categories'
  // Ensure single leading slash and no trailing slash issues
  return `${base.replace(/\/$/, '')}/${slug}`
}

export async function resolveMenuLabels(config: MenuLabelConfig[]): Promise<ResolvedMenuLabel[]> {
  const categoryService = new CategoryService()
  const resolved: ResolvedMenuLabel[] = []

  for (const label of config) {
    const items: ResolvedMenuItem[] = []

    for (const item of label.items) {
      if (item.type === 'link') {
        items.push({ title: item.title, href: item.href })
      } else if (item.type === 'category') {
        const categories = await categoryService.getCategoriesBySlugs(item.slugs)
        for (const cat of categories) {
          items.push({
            title: cat.name,
            href: buildCategoryLink(item.basePath, cat.slug),
          })
        }
      }
    }

    resolved.push({ id: label.id, label: label.label, items })
  }

  return resolved
}


