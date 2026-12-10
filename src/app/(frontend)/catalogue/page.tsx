import type { Metadata } from 'next'
import { getProducts, getProductCategories, getSiteSettings } from '@/lib/data'
import { ProductCatalog } from '@/components/ProductCatalog'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Catalogue complet — World Agrobusiness Global',
    description: 'Découvrez tous nos équipements agro-pastoraux disponibles.',
  }
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category: categorySlug } = await searchParams
  const [products, categories, settings] = await Promise.all([getProducts(), getProductCategories(), getSiteSettings()])

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Catalogue</p>
        <h1>Tous nos équipements</h1>
        <p className="lead">Explorez notre gamme complète d’équipements agro-pastoraux et filtrez par catégorie, prix ou mot-clé.</p>
      </section>
      <ProductCatalog
        products={products}
        categories={categories}
        whatsapp={settings.whatsapp}
        initialQuery={q ?? ''}
        initialCategorySlug={categorySlug ?? null}
        showFilters
      />
    </>
  )
}
