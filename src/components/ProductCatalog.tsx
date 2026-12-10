'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { ProductCard } from './ProductCard'
import type { Product } from '@/lib/types'

export type CatalogCategory = { id: number; name: string; slug: string }

type ProductCatalogProps = {
  products: Product[]
  whatsapp: string
  categories?: CatalogCategory[]
  initialQuery?: string
  initialCategorySlug?: string | null
  showFilters?: boolean
  compact?: boolean
}

type SortMode = 'default' | 'price-asc' | 'price-desc' | 'name'

const displayPriceOf = (product: Product): number | null => {
  if (product.onPromotion === true && typeof product.promotionalPrice === 'number') return product.promotionalPrice
  return typeof product.price === 'number' ? product.price : null
}

const productCategorySlug = (product: Product): string | null =>
  typeof product.category === 'object' && product.category !== null ? product.category.slug : null

export function ProductCatalog({
  products,
  whatsapp,
  categories = [],
  initialQuery = '',
  initialCategorySlug = null,
  showFilters = true,
  compact = false,
}: ProductCatalogProps) {
  const [query, setQuery] = useState(initialQuery)
  const [categorySlug, setCategorySlug] = useState<string>(
    initialCategorySlug && categories.some((category) => category.slug === initialCategorySlug) ? initialCategorySlug : ''
  )
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState<SortMode>('default')

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    products.forEach((product) => {
      const slug = productCategorySlug(product)
      if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1)
    })
    return counts
  }, [products])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr')
    const min = minPrice.trim() === '' ? null : Number(minPrice)
    const max = maxPrice.trim() === '' ? null : Number(maxPrice)

    const result = products.filter((product) => {
      if (categorySlug && productCategorySlug(product) !== categorySlug) return false
      const price = displayPriceOf(product)
      if (min !== null && !Number.isNaN(min) && (price === null || price < min)) return false
      if (max !== null && !Number.isNaN(max) && (price === null || price > max)) return false
      if (!normalized) return true
      return [
        product.name,
        typeof product.category === 'number' ? '' : product.category.name,
        product.description ?? '',
        ...((product.specifications ?? []).flatMap((spec) => [spec.label, spec.value])),
      ].join(' ').toLocaleLowerCase('fr').includes(normalized)
    })

    if (sort === 'price-asc') {
      result.sort((a, b) => (displayPriceOf(a) ?? Infinity) - (displayPriceOf(b) ?? Infinity))
    } else if (sort === 'price-desc') {
      result.sort((a, b) => (displayPriceOf(b) ?? -Infinity) - (displayPriceOf(a) ?? -Infinity))
    } else if (sort === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    }
    return result
  }, [products, query, categorySlug, minPrice, maxPrice, sort])

  const hasActiveFilters = Boolean(query.trim() || categorySlug || minPrice.trim() || maxPrice.trim() || sort !== 'default')

  const resetFilters = () => {
    setQuery('')
    setCategorySlug('')
    setMinPrice('')
    setMaxPrice('')
    setSort('default')
  }

  const filtersCard = showFilters ? (
    <aside className="catalog-filters-card">
      <div className="filter-section">
        <h4>Recherche</h4>
        <div className="filter-price-row">
          <Search size={15} color="#6b6b6b" />
          <input
            className="filter-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Mot-clé, modèle…"
            autoComplete="off"
          />
        </div>
      </div>
      {categories.length > 0 ? (
        <div className="filter-section">
          <h4>Catégorie</h4>
          <div className="filter-cat-list">
            <button type="button" className={`filter-cat-btn${categorySlug === '' ? ' active' : ''}`} onClick={() => setCategorySlug('')}>
              <span>Tous les produits</span>
              <span className="count">{products.length}</span>
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`filter-cat-btn${categorySlug === category.slug ? ' active' : ''}`}
                onClick={() => setCategorySlug(category.slug === categorySlug ? '' : category.slug)}
              >
                <span>{category.name}</span>
                <span className="count">{categoryCounts.get(category.slug) ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="filter-section">
        <h4>Prix (FCFA)</h4>
        <div className="filter-price-row">
          <input type="number" min="0" inputMode="numeric" placeholder="Min" value={minPrice} onChange={(event) => setMinPrice(event.currentTarget.value)} aria-label="Prix minimum" />
          <span>à</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Max" value={maxPrice} onChange={(event) => setMaxPrice(event.currentTarget.value)} aria-label="Prix maximum" />
        </div>
      </div>
      <div className="filter-section">
        <h4>Trier par</h4>
        <select className="filter-sort-select" value={sort} onChange={(event) => setSort(event.currentTarget.value as SortMode)} aria-label="Trier les produits">
          <option value="default">Pertinence</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
          <option value="name">Nom A → Z</option>
        </select>
      </div>
      {hasActiveFilters ? <button type="button" className="filter-reset" onClick={resetFilters}>Réinitialiser les filtres</button> : null}
    </aside>
  ) : null

  const results = (
    <div className="catalog-results">
      {showFilters ? (
        <div className="catalog-results-head">
          <p className="catalog-results-count"><strong>{filtered.length}</strong> équipement{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}</p>
        </div>
      ) : null}
      <div className={`product-grid${compact ? ' product-grid-compact' : ''}`}>
        {filtered.map((product) => <ProductCard key={product.id} product={product} whatsapp={whatsapp} compact={compact} />)}
      </div>
      {filtered.length === 0 ? <p className="promotions-empty">Aucun équipement ne correspond à ces critères.</p> : null}
    </div>
  )

  if (!showFilters) return results

  return (
    <div className="catalog-layout">
      {filtersCard}
      {results}
    </div>
  )
}
