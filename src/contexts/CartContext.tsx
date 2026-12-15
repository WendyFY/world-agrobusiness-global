'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { trackEvent } from '@/lib/analytics'
import { computeCartTotals } from '@/lib/commerce'
import type { CartContextType, CartItem, CartState, AppliedPromo } from '@/lib/types/cart'

const CartContext = createContext<CartContextType | null>(null)

const CART_STORAGE_KEY = 'world-agrobusiness-cart'
const PROMO_STORAGE_KEY = 'world-agrobusiness-promo'

function loadCartFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function loadPromoFromStorage(): AppliedPromo | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = localStorage.getItem(PROMO_STORAGE_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

function saveCartToStorage(items: CartItem[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage errors
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setItems(loadCartFromStorage())
    setAppliedPromo(loadPromoFromStorage())
  }, [])

  const totals = computeCartTotals(items, appliedPromo)
  const cart: CartState = {
    items,
    totalItems: totals.totalItems,
    totalAmount: totals.totalAmount,
    discountAmount: totals.discountAmount,
    finalAmount: totals.finalAmount,
  }

  useEffect(() => {
    saveCartToStorage(items)
  }, [items])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      if (appliedPromo) {
        localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(appliedPromo))
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [appliedPromo])

  const addToCart = useCallback((item: Omit<CartItem, 'quantity'>) => {
    trackEvent('add_to_cart', {
      currency: 'XAF',
      value: item.price ?? 0,
      items: [{
        item_id: item.productId,
        item_name: item.name,
        price: item.price ?? 0,
        quantity: 1,
      }],
    })
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((i) => i.productId === item.productId)
      if (existingIndex >= 0) {
        const updated = [...prevItems]
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        }
        return updated
      }
      return [...prevItems, { ...item, quantity: 1 }]
    })
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.productId !== productId))
  }, [])

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    )
  }, [removeFromCart])

  const clearCart = useCallback(() => {
    setItems([])
    setAppliedPromo(null)
  }, [])

  const applyPromo = useCallback((promo: AppliedPromo | null) => {
    setAppliedPromo(promo)
  }, [])

  const generateWhatsAppMessage = useCallback((whatsappNumber: string, reference?: string | null): string => {
    if (items.length === 0) return ''

    const lines: string[] = [
      'Bonjour, je souhaite passer commande pour les équipements suivants :',
      '',
    ]

    if (reference) {
      lines.push(`Référence commande : ${reference}`)
      lines.push('')
    }

    items.forEach((item, index) => {
      const priceText = item.price
        ? `${item.priceLabel || ''} ${item.price.toLocaleString('fr-FR')} FCFA`.trim()
        : 'Prix sur demande'
      lines.push(
        `${index + 1}. ${item.name} (${item.category})`
      )
      lines.push(`   Quantité : ${item.quantity}`)
      lines.push(`   Prix : ${priceText}`)
      lines.push('')
    })

    if (cart.discountAmount > 0) {
      lines.push(`Sous-total : ${cart.totalAmount.toLocaleString('fr-FR')} FCFA`)
      lines.push(`Remise${appliedPromo ? ` (${appliedPromo.code})` : ''} : -${cart.discountAmount.toLocaleString('fr-FR')} FCFA`)
    }

    if (cart.totalAmount > 0) {
      lines.push(`Total estimé : ${cart.finalAmount.toLocaleString('fr-FR')} FCFA`)
    }

    lines.push('')
    lines.push('Merci de me confirmer la disponibilité et les modalités de livraison.')

    return encodeURIComponent(lines.join('\n'))
  }, [items, cart.discountAmount, cart.totalAmount, cart.finalAmount, appliedPromo])

  return (
    <CartContext.Provider
      value={{
        cart,
        appliedPromo,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyPromo,
        isOpen,
        setIsOpen,
        generateWhatsAppMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextType {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
