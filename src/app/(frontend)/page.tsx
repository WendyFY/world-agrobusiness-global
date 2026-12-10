import { ContentRenderer } from '@/components/ContentRenderer'
import { PromotionsCarousel } from '@/components/PromotionsCarousel'
import { HeroCarousel, type HeroSlide } from '@/components/HeroCarousel'
import { CategoryTiles } from '@/components/CategoryTiles'
import { getPageBySlug, getSiteSettings, getPromotionalProducts, getProductCategories, getProducts } from '@/lib/data'

export default async function HomePage() {
  const [page, settings, promotionalProducts, categories, allProducts] = await Promise.all([
    getPageBySlug('accueil'),
    getSiteSettings(),
    getPromotionalProducts(8),
    getProductCategories(),
    getProducts(),
  ])

  const blocks = page?.blocks ?? []
  const heroBlock = blocks.find((block) => block.blockType === 'hero')
  const restBlocks = blocks.filter((block) => block.blockType !== 'hero')

  const slides: HeroSlide[] = []
  if (heroBlock && heroBlock.blockType === 'hero') {
    const heroImage = typeof heroBlock.image === 'object' && heroBlock.image !== null ? heroBlock.image : null
    slides.push({
      image: heroImage?.url ?? null,
      badge: heroBlock.eyebrow ?? undefined,
      title: heroBlock.heading,
      subtitle: heroBlock.lead ?? undefined,
      href: '/produits',
      ctaLabel: 'Découvrir le catalogue',
    })
  }
  categories
    .filter((category) => typeof category.image === 'object' && category.image !== null && category.image.url)
    .slice(0, 3)
    .forEach((category) => {
      const image = category.image as { url: string }
      slides.push({
        image: image.url,
        badge: 'Catégorie',
        title: category.name,
        subtitle: category.description ?? undefined,
        href: `/produits/${category.slug}`,
        ctaLabel: 'Voir la catégorie',
      })
    })
  if (slides.length === 0) {
    slides.push({
      title: 'Faire grandir vos projets, durablement.',
      subtitle: 'Nous accompagnons vos projets agro-pastoraux avec des équipements adaptés, des solutions d’irrigation et un savoir-faire de terrain.',
      href: '/produits',
      ctaLabel: 'Découvrir nos produits',
    })
  }

  return (
    <>
      <HeroCarousel slides={slides} />
      <CategoryTiles categories={categories} products={allProducts} />
      {promotionalProducts.length > 0 ? <PromotionsCarousel products={promotionalProducts} whatsapp={settings.whatsapp} /> : null}
      {page ? (
        <ContentRenderer blocks={restBlocks} settings={settings} promotionalProducts={promotionalProducts} />
      ) : null}
    </>
  )
}
