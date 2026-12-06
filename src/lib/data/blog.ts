import { getCMS } from '@/lib/payload'
import type { Blog as BlogPost, BlogCategory } from '@/payload-types'

export async function getBlogPosts(): Promise<BlogPost[]> {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog',
    where: { published: { equals: true } },
    sort: '-publishedAt',
    depth: 2,
  })
  return result.docs
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog',
    where: { slug: { equals: slug }, published: { equals: true } },
    depth: 2,
  })
  return result.docs[0] ?? null
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog-categories',
    sort: 'sortOrder',
  })
  return result.docs
}

export async function getBlogCategoryBySlug(slug: string): Promise<BlogCategory | null> {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog-categories',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  return result.docs[0] ?? null
}

export async function getBlogPostsByCategory(categorySlug: string): Promise<BlogPost[]> {
  const category = await getBlogCategoryBySlug(categorySlug)
  if (!category) return []
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog',
    where: {
      published: { equals: true },
      category: { equals: category.id },
    },
    sort: '-publishedAt',
    depth: 2,
  })
  return result.docs
}
