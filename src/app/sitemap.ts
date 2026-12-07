import type { MetadataRoute } from 'next'
import { getPages, getProductCategories, getProducts, getServices } from '@/lib/data'
import { getBlogPosts, getBlogCategories } from '@/lib/data/blog'

const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, categories, products, services, posts, blogCategories] = await Promise.all([
    getPages(),
    getProductCategories(),
    getProducts(),
    getServices(),
    getBlogPosts(),
    getBlogCategories(),
  ])

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/catalogue`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/produits`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/services`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/promotions`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly', priority: 0.7 },
  ]

  const pageRoutes: MetadataRoute.Sitemap = pages
    .filter((page) => !['accueil', 'produits', 'services'].includes(page.slug))
    .map((page) => ({
      url: `${baseUrl}/${page.slug === 'accueil' ? '' : page.slug}`,
      lastModified: page.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${baseUrl}/produits/${category.slug}`,
    lastModified: category.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => {
    const categorySlug = typeof product.category === 'object' && product.category !== null ? product.category.slug : ''
    return {
      url: `${baseUrl}/produits/${categorySlug}/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.9,
    }
  })

  const serviceRoutes: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: service.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const blogRoutes: MetadataRoute.Sitemap = [
    ...posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...blogCategories.map((category) => ({
      url: `${baseUrl}/blog/categorie/${category.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
  ]

  return [...staticRoutes, ...pageRoutes, ...categoryRoutes, ...productRoutes, ...serviceRoutes, ...blogRoutes]
}
