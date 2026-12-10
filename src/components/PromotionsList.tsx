'use client'

import { useEffect, useState, useRef } from 'react'
import { ProductCatalog } from '@/components/ProductCatalog'
import type { Product } from '@/lib/types'

interface PromotionsListProps {
  initialProducts: Product[]
  whatsapp: string
  categories: Array<{ id: number; name: string; slug: string }>
  categorySlug?: string | null
}

export function PromotionsList({ initialProducts, whatsapp, categories, categorySlug }: PromotionsListProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [isLoading, setIsLoading] = useState(false)
  const [hasMore, setHasMore] = useState(initialProducts.length >= 20)
  const [page, setPage] = useState(1)
  const loaderRef = useRef<HTMLDivElement>(null)

  const loadMore = async () => {
    if (isLoading || !hasMore) return
    setIsLoading(true)

    try {
      const categoryParam = categorySlug ? `&category=${encodeURIComponent(categorySlug)}` : ''
      const response = await fetch(`/api/promotions?page=${page + 1}${categoryParam}`)
      if (!response.ok) throw new Error('Failed to load')
      const data = await response.json()
      
      if (data.products.length === 0) {
        setHasMore(false)
      } else {
        setProducts((prev) => [...prev, ...data.products])
        setPage((prev) => prev + 1)
        if (data.products.length < 20) setHasMore(false)
      }
    } catch (error) {
      console.error('Error loading more products:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore()
        }
      },
      { threshold: 0.1 }
    )

    if (loaderRef.current) {
      observer.observe(loaderRef.current)
    }

    return () => observer.disconnect()
  }, [hasMore, isLoading, page, categorySlug])

  return (
    <>
      <ProductCatalog products={products} whatsapp={whatsapp} showFilters={false} />
      {hasMore && (
        <div ref={loaderRef} className="load-more-container">
          {isLoading ? <p className="loading-text">Chargement...</p> : <p className="loading-text">Scroll pour voir plus</p>}
        </div>
      )}
    </>
  )
}
