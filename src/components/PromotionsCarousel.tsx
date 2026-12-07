'use client'

import { useRef, useState } from 'react'
import { useCart } from '@/contexts/CartContext'
import { Plus } from 'lucide-react'
import Image from 'next/image'
import type { Product } from '@/lib/types'

interface PromotionsCarouselProps {
  products: Product[]
  whatsapp: string
}

export function PromotionsCarousel({ products, whatsapp }: PromotionsCarouselProps) {
  const { addToCart } = useCart()
  const [isPaused, setIsPaused] = useState(false)

  // Dupliquer les produits pour créer une boucle infinie
  const duplicatedProducts = [...products, ...products, ...products]

  if (products.length === 0) return null

  return (
    <section className="promotions-carousel-section">
      <div className="promotions-carousel-header">
        <div>
          <p className="eyebrow">Offres spéciales</p>
          <h2>Produits en promotion</h2>
        </div>
      </div>

      <div
        className={`promotions-carousel ${isPaused ? 'paused' : ''}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {duplicatedProducts.map((product, index) => {
          const firstImage = product.gallery?.[0]
          const firstImageUrl = typeof firstImage?.image === 'object' && firstImage.image !== null ? firstImage.image.url : null
          const categoryName = typeof product.category === 'number' ? 'Équipement' : product.category.name
          const isOnPromotion = product.onPromotion === true
          const promotionalPrice = isOnPromotion && typeof product.promotionalPrice === 'number' ? product.promotionalPrice : null
          const originalPrice = typeof product.price === 'number' ? product.price : null
          const displayPrice = promotionalPrice ?? originalPrice

          const handleAddToCart = () => {
            if (!firstImageUrl) return
            addToCart({
              productId: product.id.toString(),
              name: product.name,
              category: categoryName,
              price: displayPrice,
              priceLabel: product.priceLabel ?? null,
              image: firstImageUrl,
              imageAlt: firstImage?.alt ?? '',
            })
          }

          return (
            <article className={`product-card carousel-card${isOnPromotion ? ' product-card-promo' : ''}`} key={`${product.id}-${index}`}>
              {isOnPromotion && <span className="promo-badge">PROMO</span>}
              {firstImageUrl ? (
                <button className="product-image" type="button">
                  <Image src={firstImageUrl} alt={firstImage?.alt ?? ''} fill sizes="300px" />
                </button>
              ) : (
                <div className="product-image product-image-empty" />
              )}
              <div className="product-body">
                <p className="product-type">{categoryName}</p>
                <h3>{product.name}</h3>
                {product.description ? <p>{product.description}</p> : null}
                {displayPrice ? (
                  <div className="price-container">
                    {isOnPromotion && originalPrice && (
                      <span className="price-original">{originalPrice.toLocaleString('fr-FR')} FCFA</span>
                    )}
                    <p className="price">
                      {product.priceLabel ? `${product.priceLabel} ` : ''}
                      <strong>{displayPrice.toLocaleString('fr-FR')} FCFA</strong>
                    </p>
                  </div>
                ) : null}
                <div className="product-actions">
                  <button className="button secondary add-to-cart" onClick={handleAddToCart}>
                    <Plus size={16} />
                    Ajouter au panier
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
