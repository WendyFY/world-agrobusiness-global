import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProductBySlug, getProductsByCategory, getSiteSettings } from '@/lib/data'
import { ProductDetailClient } from '@/components/ProductDetailClient'
import { ProductCatalog } from '@/components/ProductCatalog'

type ProductPageProps = { params: Promise<{ category: string; slug: string }> }

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}
  const description = product.description?.slice(0, 160) ?? `Découvrez ${product.name} chez World Agrobusiness Global.`
  return {
    title: `${product.name} — World Agrobusiness Global`,
    description,
    openGraph: {
      title: product.name,
      description,
      type: 'website',
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const [settings, relatedProducts] = await Promise.all([
    getSiteSettings(),
    typeof product.category === 'object' && product.category !== null
      ? getProductsByCategory(product.category.id)
      : Promise.resolve([]),
  ])

  const category = typeof product.category === 'object' && product.category !== null ? product.category : null
  const categoryName = category?.name ?? 'Équipement'
  const categorySlug = category?.slug ?? null

  const isOnPromotion = product.onPromotion === true
  const promotionalPrice = isOnPromotion && typeof product.promotionalPrice === 'number' ? product.promotionalPrice : null
  const originalPrice = typeof product.price === 'number' ? product.price : null
  const price = promotionalPrice ?? originalPrice
  const firstImage = product.gallery?.[0]
  const firstMedia = firstImage && typeof firstImage.image === 'object' && firstImage.image !== null ? firstImage.image : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description ?? undefined,
    image: firstMedia?.url ? [firstMedia.url] : undefined,
    brand: { '@type': 'Brand', name: settings.companyName },
    offers: price
      ? {
          '@type': 'Offer',
          priceCurrency: 'XAF',
          price,
          availability: 'https://schema.org/InStock',
          url: `${process.env.NEXT_PUBLIC_SERVER_URL ?? ''}/produits/${categorySlug ?? ''}/${product.slug}`,
        }
      : undefined,
  }

  const similar = relatedProducts.filter((item) => item.id !== product.id).slice(0, 4)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link>
        <span>/</span>
        <Link href="/produits">Produits</Link>
        {categorySlug ? <><span>/</span><Link href={`/produits/${categorySlug}`}>{categoryName}</Link></> : null}
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <ProductDetailClient
        product={product}
        categorySlug={categorySlug}
        categoryName={categoryName}
        whatsapp={settings.whatsapp}
      />

      {similar.length > 0 ? (
        <section className="products-wrap">
          <div className="catalogue-heading">
            <div><p className="eyebrow">Catalogue</p><h2>Produits similaires</h2></div>
            {categorySlug ? <Link className="button product-catalogue-link" href={`/produits/${categorySlug}`}>Voir toute la catégorie <span>→</span></Link> : null}
          </div>
          <ProductCatalog products={similar} whatsapp={settings.whatsapp} showFilters={false} compact />
        </section>
      ) : null}
    </>
  )
}
