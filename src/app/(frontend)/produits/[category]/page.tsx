import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ProductCatalog } from '@/components/ProductCatalog'
import { getProductCategoryBySlug, getProductsByCategory, getSiteSettings } from '@/lib/data'

type CategoryPageProps = { params: Promise<{ category: string }>; searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params
  const productCategory = await getProductCategoryBySlug(category)
  return productCategory ? { title: `${productCategory.name} — World Agrobusiness Global`, description: productCategory.description ?? undefined } : {}
}

export default async function CategoryProductsPage({ params, searchParams }: CategoryPageProps) {
  const { category: categorySlug } = await params
  const { q } = await searchParams
  const category = await getProductCategoryBySlug(categorySlug)
  if (!category) notFound()
  const [products, settings] = await Promise.all([getProductsByCategory(category.id), getSiteSettings()])
  const categoryImage = typeof category.image === 'object' && category.image !== null ? category.image : null
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Catégorie de produits</p>
        <h1>{category.name}</h1>
        {category.description ? <p className="lead">{category.description}</p> : null}
      </section>
      {categoryImage?.url ? (
        <div className="catalog-banner">
          <Image src={categoryImage.url} alt={categoryImage.alt || category.name} width={categoryImage.width ?? 1200} height={categoryImage.height ?? 500} />
        </div>
      ) : null}
      <ProductCatalog products={products} whatsapp={settings.whatsapp} initialQuery={q ?? ''} showFilters />
    </>
  )
}
