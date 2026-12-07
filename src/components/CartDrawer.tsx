'use client'

import { useState } from 'react'
import { useCart } from '@/contexts/CartContext'
import { trackEvent } from '@/lib/analytics'
import { X, Plus, Minus, ShoppingBag } from 'lucide-react'

export function CartDrawer() {
  const { cart, appliedPromo, removeFromCart, updateQuantity, clearCart, applyPromo, isOpen, setIsOpen, generateWhatsAppMessage } = useCart()
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [promoInput, setPromoInput] = useState('')
  const [promoMessage, setPromoMessage] = useState<string | null>(null)
  const [promoLoading, setPromoLoading] = useState(false)

  const whatsappNumber = '+237655170973'

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase()
    if (!code || promoLoading) return
    setPromoLoading(true)
    setPromoMessage(null)
    try {
      const response = await fetch('/api/promo-codes/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal: cart.totalAmount }),
      })
      const data = await response.json()
      if (data.valid) {
        applyPromo({ code: data.code, discountType: data.discountType, discountValue: data.discountValue })
        setPromoMessage(`Code appliqué : -${data.discountAmount.toLocaleString('fr-FR')} FCFA`)
        setPromoInput('')
      } else {
        applyPromo(null)
        setPromoMessage(data.message || 'Code promo invalide.')
      }
    } catch {
      setPromoMessage('Impossible de vérifier le code, réessayez.')
    } finally {
      setPromoLoading(false)
    }
  }

  const handleRemovePromo = () => {
    applyPromo(null)
    setPromoMessage(null)
    setPromoInput('')
  }

  const handleOrder = async () => {
    if (isSubmitting || cart.items.length === 0) return
    setIsSubmitting(true)

    trackEvent('begin_checkout', {
      currency: 'XAF',
      value: cart.finalAmount,
      items: cart.items.map((item) => ({
        item_id: item.productId,
        item_name: item.name,
        price: item.price ?? 0,
        quantity: item.quantity,
      })),
    })

    let reference: string | null = null
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
          customerName: customerName || undefined,
          customerPhone: customerPhone || undefined,
          promoCode: appliedPromo?.code,
        }),
      })
      if (response.ok) {
        const data = await response.json()
        reference = data.reference ?? null
      }
    } catch {
      // La commande sera tout de même envoyée via WhatsApp sans référence.
    } finally {
      setIsSubmitting(false)
    }

    const message = generateWhatsAppMessage(whatsappNumber, reference)
    window.open(`https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${message}`, '_blank', 'noreferrer')
    setIsOpen(false)
    clearCart()
    setCustomerName('')
    setCustomerPhone('')
  }

  return (
    <>
      {/* Cart Button */}
      <button
        className="cart-button"
        onClick={() => setIsOpen(true)}
        aria-label={`Ouvrir le panier (${cart.totalItems} article${cart.totalItems > 1 ? 's' : ''})`}
      >
        <ShoppingBag size={24} />
        {cart.totalItems > 0 && (
          <span className="cart-badge">{cart.totalItems}</span>
        )}
      </button>

      {/* Drawer Overlay */}
      {isOpen && (
        <div className="cart-overlay" onClick={() => setIsOpen(false)} />
      )}

      {/* Drawer */}
      <div className={`cart-drawer ${isOpen ? 'is-open' : ''}`}>
        <div className="cart-header">
          <h2>Mon panier</h2>
          <button
            className="cart-close"
            onClick={() => setIsOpen(false)}
            aria-label="Fermer le panier"
          >
            <X size={24} />
          </button>
        </div>

        <div className="cart-content">
          {cart.items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={48} />
              <p>Votre panier est vide</p>
              <button className="button secondary" onClick={() => setIsOpen(false)}>
                Continuer mes achats
              </button>
            </div>
          ) : (
            <>
              <ul className="cart-items">
                {cart.items.map((item) => (
                  <li key={item.productId} className="cart-item">
                    <div className="cart-item-image">
                      <img src={item.image} alt={item.imageAlt} />
                    </div>
                    <div className="cart-item-details">
                      <h3>{item.name}</h3>
                      <p className="cart-item-category">{item.category}</p>
                      <p className="cart-item-price">
                        {item.price
                          ? `${item.priceLabel || ''} ${item.price.toLocaleString('fr-FR')} FCFA`.trim()
                          : 'Prix sur demande'}
                      </p>
                      <div className="cart-item-quantity">
                        <button
                          className="quantity-button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Diminuer la quantité"
                        >
                          <Minus size={16} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          className="quantity-button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Augmenter la quantité"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                    <button
                      className="cart-item-remove"
                      onClick={() => removeFromCart(item.productId)}
                      aria-label="Supprimer l'article"
                    >
                      <X size={18} />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="cart-footer">
                <div className="cart-promo">
                  {appliedPromo ? (
                    <div className="cart-promo-applied">
                      <span>Code {appliedPromo.code} appliqué</span>
                      <button type="button" onClick={handleRemovePromo} aria-label="Retirer le code promo">×</button>
                    </div>
                  ) : (
                    <div className="cart-promo-form">
                      <input
                        type="text"
                        placeholder="Code promo"
                        value={promoInput}
                        onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                      />
                      <button
                        type="button"
                        className="button secondary"
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoInput.trim()}
                      >
                        {promoLoading ? '…' : 'Appliquer'}
                      </button>
                    </div>
                  )}
                  {promoMessage && <p className="cart-promo-message">{promoMessage}</p>}
                </div>
                {cart.totalAmount > 0 && (
                  <div className="cart-total">
                    {cart.discountAmount > 0 && (
                      <>
                        <span className="cart-total-row">
                          <span>Sous-total</span>
                          <span>{cart.totalAmount.toLocaleString('fr-FR')} FCFA</span>
                        </span>
                        <span className="cart-total-row discount">
                          <span>Remise{appliedPromo ? ` (${appliedPromo.code})` : ''}</span>
                          <span>-{cart.discountAmount.toLocaleString('fr-FR')} FCFA</span>
                        </span>
                      </>
                    )}
                    <span className="cart-total-row grand">
                      <span>Total estimé</span>
                      <strong>{cart.finalAmount.toLocaleString('fr-FR')} FCFA</strong>
                    </span>
                  </div>
                )}
                <div className="cart-customer">
                  <input
                    type="text"
                    placeholder="Votre nom (optionnel)"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    autoComplete="name"
                  />
                  <input
                    type="tel"
                    placeholder="Votre téléphone (optionnel)"
                    value={customerPhone}
                    onChange={(event) => setCustomerPhone(event.target.value)}
                    autoComplete="tel"
                  />
                </div>
                <button
                  className="button primary cart-whatsapp"
                  onClick={handleOrder}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enregistrement…' : 'Commander via WhatsApp'}
                </button>
                <button
                  className="button secondary cart-clear"
                  onClick={() => {
                    if (confirm('Voulez-vous vraiment vider votre panier ?')) {
                      clearCart()
                    }
                  }}
                >
                  Vider le panier
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
