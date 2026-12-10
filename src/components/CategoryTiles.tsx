import Link from 'next/link'
import Image from 'next/image'
import type { Product, ProductCategory } from '@/lib/types'

type CategoryTilesProps = {
  categories: ProductCategory[]
  products: Product[]
}

export function CategoryTiles({ categories, products }: CategoryTilesProps) {
  if (categories.length === 0) return null

  const countByCategory = new Map<number, number>()
  products.forEach((product) => {
    if (typeof product.category === 'object' && product.category !== null) {
      countByCategory.set(product.category.id, (countByCategory.get(product.category.id) ?? 0) + 1)
    }
  })

  return (
    <section className="cat-tiles-section" aria-label="Catégories de produits">
      <div className="cat-tiles">
        {categories.map((category) => {
          const image = typeof category.image === 'object' && category.image !== null ? category.image : null
          const count = countByCategory.get(category.id) ?? 0
          return (
            <Link className="cat-tile" href={`/produits/${category.slug}`} key={category.id}>
              <span className="cat-tile-img">
                {image?.url ? <Image src={image.url} alt={category.name} width={96} height={96} /> : null}
              </span>
              <span className="cat-tile-name">{category.name}</span>
              <span className="cat-tile-count">{count} équipement{count > 1 ? 's' : ''}</span>
            </Link>
          )
        })}
        <Link className="cat-tile" href="/catalogue">
          <span className="cat-tile-img" style={{ background: '#e3f4e9', display: 'grid', placeItems: 'center', fontSize: 26, color: '#0e8a4d' }}>→</span>
          <span className="cat-tile-name">Tout le catalogue</span>
          <span className="cat-tile-count">{products.length} produits</span>
        </Link>
      </div>
    </section>
  )
}
