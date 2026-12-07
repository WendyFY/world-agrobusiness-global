export type PromoDiscountType = 'percent' | 'fixed'

export interface PromoLike {
  discountType: PromoDiscountType | string
  discountValue: number
}

export interface CartTotals {
  totalItems: number
  totalAmount: number
  discountAmount: number
  finalAmount: number
}

export function computeDiscount(promo: PromoLike | null | undefined, subtotal: number): number {
  if (!promo || subtotal <= 0) return 0
  const value = Number(promo.discountValue)
  if (!Number.isFinite(value) || value <= 0) return 0
  if (promo.discountType === 'percent') {
    return Math.min(subtotal, Math.round(subtotal * Math.min(value, 100) / 100))
  }
  return Math.min(subtotal, Math.round(value))
}

export function computeCartTotals(items: { quantity: number; price: number | null }[], promo: PromoLike | null | undefined): CartTotals {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalAmount = items.reduce((sum, item) => sum + (item.price === null ? 0 : item.price * item.quantity), 0)
  const discountAmount = computeDiscount(promo, totalAmount)
  return { totalItems, totalAmount, discountAmount, finalAmount: totalAmount - discountAmount }
}
