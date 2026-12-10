'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ProductCard } from './ProductCard'
import type { Product } from '@/lib/types'

interface PromotionsCarouselProps {
  products: Product[]
  whatsapp: string
}

const CARD_WIDTH = 244

export function PromotionsCarousel({ products, whatsapp }: PromotionsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)

  if (products.length === 0) return null

  const scrollByCards = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * CARD_WIDTH * 2, behavior: 'smooth' })
  }

  return (
    <section className="promo-carousel-section">
      <div className="promo-carousel-head">
        <div>
          <p className="eyebrow">Offres spéciales</p>
          <h2>Produits en promotion</h2>
        </div>
        <Link className="promo-carousel-all" href="/promotions">Voir toutes les promos →</Link>
      </div>
      <div className="promo-carousel">
        <button className="promo-carousel-nav promo-carousel-prev" type="button" onClick={() => scrollByCards(-1)} aria-label="Promotions précédentes"><ChevronLeft size={18} /></button>
        <div className="promo-carousel-track" ref={trackRef}>
          {products.map((product) => <ProductCard key={product.id} product={product} whatsapp={whatsapp} compact />)}
        </div>
        <button className="promo-carousel-nav promo-carousel-next" type="button" onClick={() => scrollByCards(1)} aria-label="Promotions suivantes"><ChevronRight size={18} /></button>
      </div>
    </section>
  )
}
