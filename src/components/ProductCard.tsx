'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/contexts/CartContext'
import { Eye, MessageCircle, ShoppingCart } from 'lucide-react'
import Image from 'next/image'
import type { Product } from '@/lib/types'

type ProductCardProps = {
  product: Product
  whatsapp: string
  compact?: boolean
}

export function ProductCard({ product, whatsapp, compact = false }: ProductCardProps) {
  const { addToCart } = useCart()
  const [lightbox, setLightbox] = useState<string | null>(null)

  const firstImage = product.gallery?.[0]
  const firstImageUrl = typeof firstImage?.image === 'object' && firstImage.image !== null ? firstImage.image.url : null
  const categoryName = typeof product.category === 'number' ? 'Équipement' : product.category.name
  const categorySlug = typeof product.category === 'object' && product.category !== null ? product.category.slug : null
  const productUrl = categorySlug ? `/produits/${categorySlug}/${product.slug}` : null

  const isOnPromotion = product.onPromotion === true
  const promotionalPrice = isOnPromotion && typeof product.promotionalPrice === 'number' ? product.promotionalPrice : null
  const originalPrice = typeof product.price === 'number' ? product.price : null
  const displayPrice = promotionalPrice ?? originalPrice
  const discount = isOnPromotion && originalPrice && displayPrice && originalPrice > displayPrice
    ? Math.round((1 - displayPrice / originalPrice) * 100)
    : 0

  const whatsappNumber = whatsapp.replace(/\D/g, '')
  const whatsappMessage = encodeURIComponent(`Bonjour, je souhaite avoir des informations sur ${product.name}.`)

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
    <article className="mkt-card">
      {isOnPromotion ? <span className="mkt-card-badge">{discount > 0 ? `-${discount}%` : 'PROMO'}</span> : null}
      {firstImageUrl ? (
        <button className="mkt-card-img" type="button" onClick={() => setLightbox(firstImageUrl)} aria-label={`Agrandir l'image de ${product.name}`}>
          <Image src={firstImageUrl} alt={firstImage?.alt ?? ''} fill sizes={compact ? '200px' : '240px'} />
        </button>
      ) : (
        <div className="mkt-card-img-empty" />
      )}
      <div className="mkt-card-body">
        <p className="mkt-card-cat">{categoryName}</p>
        <h3 className="mkt-card-title">{productUrl ? <Link href={productUrl}>{product.name}</Link> : product.name}</h3>
        <div className="mkt-card-price">
          {displayPrice ? (
            <div className="mkt-price-row">
              {product.priceLabel ? <span className="mkt-price-label">{product.priceLabel}</span> : null}
              <span className="mkt-price">{displayPrice.toLocaleString('fr-FR')} <small>FCFA</small></span>
              {isOnPromotion && originalPrice && originalPrice > displayPrice ? (
                <span className="mkt-price-old">{originalPrice.toLocaleString('fr-FR')} FCFA</span>
              ) : null}
            </div>
          ) : (
            <span className="mkt-card-onrequest">Prix sur demande</span>
          )}
        </div>
        <div className="mkt-card-actions">
          <button className="mkt-btn-add" type="button" onClick={handleAddToCart} disabled={!firstImageUrl} aria-label={`Ajouter ${product.name} au panier`}>
            <ShoppingCart size={15} />
            Ajouter
          </button>
          {productUrl ? (
            <Link className="mkt-btn-icon" href={productUrl} aria-label={`Voir la fiche de ${product.name}`}>
              <Eye size={16} />
            </Link>
          ) : null}
          <a className="mkt-btn-icon" href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noreferrer" aria-label={`Contacter sur WhatsApp au sujet de ${product.name}`}>
            <MessageCircle size={16} />
          </a>
        </div>
      </div>
      {lightbox ? (
        <div className="image-lightbox" role="presentation" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt={firstImage?.alt ?? product.name} />
          <button className="lightbox-close" type="button" aria-label="Fermer l’image" onClick={() => setLightbox(null)}>×</button>
        </div>
      ) : null}
    </article>
  )
}
