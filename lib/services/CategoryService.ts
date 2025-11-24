import { Prisma } from '@prisma/client'
import { BaseService } from './BaseService'

export interface CategorySimple {
  id: string
  name: string
  slug: string
  description: string | null
}

export class CategoryService extends BaseService {
  async getAllCategories(): Promise<CategorySimple[]> {
    return this.safeExecute(
      () => this.prisma.category.findMany({
        select: { id: true, name: true, slug: true, description: true },
        orderBy: { name: 'asc' },
      }),
      'getAllCategories'
    )
  }

  async getCategoriesBySlugs(slugs: string[]): Promise<CategorySimple[]> {
    if (!slugs.length) return []
    return this.safeExecute(
      () => this.prisma.category.findMany({
        where: { slug: { in: slugs } },
        select: { id: true, name: true, slug: true, description: true },
        orderBy: { name: 'asc' },
      }),
      'getCategoriesBySlugs'
    )
  }
}


