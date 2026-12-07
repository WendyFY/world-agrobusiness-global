import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ProductCatalog } from '@/components/ProductCatalog'
import { getProductCategoryBySlug, getProductsByCategory, getSiteSettings } from '@/lib/data'

type CategoryPageProps = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params
  const productCategory = await getProductCategoryBySlug(category)
  return productCategory ? { title: `${productCategory.name} — World Agrobusiness Global`, description: productCategory.description ?? undefined } : {}
}

export default async function CategoryProductsPage({ params }: CategoryPageProps) {
  const { category: categorySlug } = await params
  const category = await getProductCategoryBySlug(categorySlug)
  if (!category) notFound()
  const [products, settings] = await Promise.all([getProductsByCategory(category.id), getSiteSettings()])
  const categoryImage = typeof category.image === 'object' && category.image !== null ? category.image : null
  return <>
    <section className="page-hero">{categoryImage?.url ? <figure className="page-image"><Image src={categoryImage.url} alt={categoryImage.alt || category.name} width={categoryImage.width ?? 1200} height={categoryImage.height ?? 700} /></figure> : null}<p className="eyebrow">Catégorie de produits</p><h1>{category.name}</h1>{category.description ? <p className="lead">{category.description}</p> : null}</section>
    <section className="products-wrap"><div className="catalogue-heading"><div><p className="eyebrow">Catalogue</p><h2>Produits de la catégorie</h2></div></div><ProductCatalog products={products} whatsapp={settings.whatsapp} searchable /></section>
  </>
}
