import type { Metadata } from 'next'
import Link from 'next/link'
import { getPromotionalProductsByCategory, getPromotionalProducts, getProductCategories, getSiteSettings } from '@/lib/data'
import { PromotionsList } from '@/components/PromotionsList'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Promotions — World Agrobusiness Global',
    description: 'Découvrez nos équipements agro-pastoraux en promotion.',
  }
}

export default async function PromotionsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: categorySlug } = await searchParams
  const [products, categories, settings] = await Promise.all([
    categorySlug ? getPromotionalProductsByCategory(categorySlug) : getPromotionalProducts(20),
    getProductCategories(),
    getSiteSettings(),
  ])
  const activeCategory = categorySlug ? categories.find((category) => category.slug === categorySlug) ?? null : null

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Promotions</p>
        <h1>Offres spéciales</h1>
        <p className="lead">Profitez de nos réductions sur une sélection d’équipements agro-pastoraux.</p>
      </section>

      <section className="content-wrap">
        <div className="promotions-page-header">
          <h2>Produits en promotion</h2>
          <div className="promotions-filters">
            <span>Filtrer par catégorie :</span>
            <Link href="/promotions" className={`filter-link${!activeCategory ? ' active' : ''}`}>
              Toutes
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/promotions?category=${category.slug}`}
                className={`filter-link${activeCategory?.id === category.id ? ' active' : ''}`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        {products.length === 0 ? (
          <p className="promotions-empty">Aucune promotion en cours pour le moment.</p>
        ) : (
          <PromotionsList initialProducts={products} whatsapp={settings.whatsapp} categories={categories} categorySlug={categorySlug ?? null} />
        )}
      </section>
    </>
  )
}
