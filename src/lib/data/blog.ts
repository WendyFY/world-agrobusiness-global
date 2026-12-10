import { cache } from 'react'
import { getCMS } from '@/lib/payload'
import type { Blog as BlogPost, BlogCategory } from '@/payload-types'

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog',
    where: { published: { equals: true } },
    sort: '-publishedAt',
    depth: 2,
  })
  return result.docs
})

export const getBlogPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog',
    where: { slug: { equals: slug }, published: { equals: true } },
    depth: 2,
  })
  return result.docs[0] ?? null
})

export const getBlogCategories = cache(async (): Promise<BlogCategory[]> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog-categories',
    sort: 'sortOrder',
  })
  return result.docs
})

export const getBlogCategoryBySlug = cache(async (slug: string): Promise<BlogCategory | null> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'blog-categories',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  return result.docs[0] ?? null
})

export const getBlogPostsByCategory = cache(async (categorySlug: string): Promise<BlogPost[]> => {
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
})
