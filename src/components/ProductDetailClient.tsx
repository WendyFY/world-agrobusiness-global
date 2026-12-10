'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/contexts/CartContext'
import { Plus, MessageCircle } from 'lucide-react'
import Image from 'next/image'
import { trackEvent } from '@/lib/analytics'
import type { Product } from '@/lib/types'

type ProductDetailClientProps = {
  product: Product
  categorySlug: string | null
  categoryName: string
  whatsapp: string
}

export function ProductDetailClient({ product, categorySlug, categoryName, whatsapp }: ProductDetailClientProps) {
  const { addToCart, setIsOpen } = useCart()
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [lightbox, setLightbox] = useState<string | null>(null)

  const gallery = (product.gallery ?? [])
    .map((item) => {
      const media = typeof item.image === 'object' && item.image !== null ? item.image : null
      return media?.url ? { url: media.url, alt: item.alt || media.alt || product.name } : null
    })
    .filter((item): item is { url: string; alt: string } => item !== null)

  const isOnPromotion = product.onPromotion === true
  const promotionalPrice = isOnPromotion && typeof product.promotionalPrice === 'number' ? product.promotionalPrice : null
  const originalPrice = typeof product.price === 'number' ? product.price : null
  const displayPrice = promotionalPrice ?? originalPrice

  const handleAddToCart = () => {
    const firstImage = gallery[0]
    addToCart({
      productId: product.id.toString(),
      name: product.name,
      category: categoryName,
      price: displayPrice,
      priceLabel: product.priceLabel ?? null,
      image: firstImage?.url ?? '',
      imageAlt: firstImage?.alt ?? '',
    })
    setIsOpen(true)
  }

  const whatsappNumber = whatsapp.replace(/\D/g, '')
  const whatsappMessage = encodeURIComponent(`Bonjour, je suis intéressé par le produit « ${product.name} » et je souhaite avoir des informations.`)

  useEffect(() => {
    trackEvent('view_item', {
      currency: 'XAF',
      value: displayPrice ?? 0,
      items: [{
        item_id: product.id.toString(),
        item_name: product.name,
        price: displayPrice ?? 0,
      }],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="product-detail">
      <div className="product-detail-gallery">
        {gallery.length > 0 ? (
          <>
            <button className="product-detail-main" type="button" onClick={() => setLightbox(gallery[activeImageIndex].url)}>
              <Image src={gallery[activeImageIndex].url} alt={gallery[activeImageIndex].alt} fill sizes="(max-width: 960px) 100vw, 50vw" priority />
            </button>
            {gallery.length > 1 ? (
              <div className="product-detail-thumbs">
                {gallery.map((image, index) => (
                  <button
                    key={`${image.url}-${index}`}
                    type="button"
                    className={index === activeImageIndex ? 'active' : ''}
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={`Voir l'image ${index + 1}`}
                  >
                    <img src={image.url} alt={image.alt} loading="lazy" />
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <div className="product-image product-image-empty product-detail-empty" />
        )}
      </div>

      <div className="product-detail-info">
        <p className="product-type">
          {categorySlug ? <Link href={`/produits/${categorySlug}`}>{categoryName}</Link> : categoryName}
        </p>
        <h1>{product.name}</h1>
        {isOnPromotion ? <span className="promo-badge">PROMO</span> : null}

        {displayPrice ? (
          <div className="price-container product-detail-price">
            {isOnPromotion && originalPrice ? (
              <span className="price-original">{originalPrice.toLocaleString('fr-FR')} FCFA</span>
            ) : null}
            <p className="price">
              {product.priceLabel ? `${product.priceLabel} ` : ''}
              <strong>{displayPrice.toLocaleString('fr-FR')} FCFA</strong>
            </p>
          </div>
        ) : (
          <p className="product-detail-onrequest">Prix sur demande — contactez-nous pour un devis.</p>
        )}

        {product.description ? <div className="product-detail-description">{product.description}</div> : null}

        {product.specifications?.length ? (
          <div className="product-detail-specs">
            <h2>Caractéristiques</h2>
            <table>
              <tbody>
                {product.specifications.map((spec, index) => (
                  <tr key={`${spec.label}-${index}`}>
                    <th>{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        <div className="product-actions">
          <button className="button primary add-to-cart" onClick={handleAddToCart}>
            <Plus size={16} />
            Ajouter au panier
          </button>
          <a className="button secondary product-detail-whatsapp" href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noreferrer">
            <MessageCircle size={16} />
            Poser une question sur WhatsApp
          </a>
        </div>

        <ul className="product-detail-reassurance">
          <li>Conseil personnalisé avant achat</li>
          <li>Disponibilité confirmée sur WhatsApp</li>
          <li>Livraison à convenir dans la ville de Yaoundé et ses environs</li>
        </ul>
      </div>

      {lightbox ? (
        <div className="image-lightbox" role="presentation" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt={product.name} />
          <button className="lightbox-close" type="button" aria-label="Fermer l’image" onClick={() => setLightbox(null)}>×</button>
        </div>
      ) : null}
    </div>
  )
}
