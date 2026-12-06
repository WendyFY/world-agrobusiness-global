import type { Metadata } from 'next'
import { getProducts, getProductCategories, getProductCategoryBySlug, getSiteSettings } from '@/lib/data'
import { ProductCatalog } from '@/components/ProductCatalog'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Catalogue complet — World Agrobusiness Global',
    description: 'Découvrez tous nos équipements agro-pastoraux disponibles.',
  }
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: categorySlug } = await searchParams
  const [allProducts, categories, settings] = await Promise.all([getProducts(), getProductCategories(), getSiteSettings()])
  const activeCategory = categorySlug ? await getProductCategoryBySlug(categorySlug) : null
  const products = activeCategory
    ? allProducts.filter((product) => typeof product.category === 'object' && product.category !== null && product.category.id === activeCategory.id)
    : allProducts

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Catalogue</p>
        <h1>{activeCategory ? activeCategory.name : 'Tous nos équipements'}</h1>
        <p className="lead">{activeCategory?.description ?? 'Explorez notre gamme complète d\'équipements agro-pastoraux.'}</p>
      </section>

      <section className="content-wrap">
        <div className="catalogue-page-header">
          <h2>Catalogue{activeCategory ? ` — ${activeCategory.name}` : ' complet'}</h2>
          <div className="catalogue-filters">
            <span>Filtrer par :</span>
            <a href="/catalogue" className={`filter-link${!activeCategory ? ' active' : ''}`}>
              Tous
            </a>
            {categories.map((category) => (
              <a
                key={category.id}
                href={`/catalogue?category=${category.slug}`}
                className={`filter-link${activeCategory?.id === category.id ? ' active' : ''}`}
              >
                {category.name}
              </a>
            ))}
          </div>
        </div>

        <ProductCatalog products={products} whatsapp={settings.whatsapp} searchable />
      </section>
    </>
  )
}
