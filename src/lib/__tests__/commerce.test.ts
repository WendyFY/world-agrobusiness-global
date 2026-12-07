import { describe, it, expect } from 'vitest'
import { computeDiscount, computeCartTotals } from '@/lib/commerce'

describe('computeDiscount', () => {
  it('retourne 0 sans promo', () => {
    expect(computeDiscount(null, 10000)).toBe(0)
    expect(computeDiscount(undefined, 10000)).toBe(0)
  })

  it('calcule un pourcentage', () => {
    expect(computeDiscount({ discountType: 'percent', discountValue: 10 }, 10000)).toBe(1000)
    expect(computeDiscount({ discountType: 'percent', discountValue: 15 }, 9999)).toBe(1500)
  })

  it('plafonne le pourcentage à 100%', () => {
    expect(computeDiscount({ discountType: 'percent', discountValue: 150 }, 5000)).toBe(5000)
  })

  it('calcule un montant fixe', () => {
    expect(computeDiscount({ discountType: 'fixed', discountValue: 2500 }, 10000)).toBe(2500)
  })

  it('ne dépasse jamais le sous-total', () => {
    expect(computeDiscount({ discountType: 'fixed', discountValue: 20000 }, 10000)).toBe(10000)
    expect(computeDiscount({ discountType: 'percent', discountValue: 100 }, 10000)).toBe(10000)
  })

  it('ignore les valeurs invalides', () => {
    expect(computeDiscount({ discountType: 'percent', discountValue: 0 }, 10000)).toBe(0)
    expect(computeDiscount({ discountType: 'percent', discountValue: -5 }, 10000)).toBe(0)
    expect(computeDiscount({ discountType: 'percent', discountValue: NaN }, 10000)).toBe(0)
    expect(computeDiscount({ discountType: 'percent', discountValue: 10 }, 0)).toBe(0)
  })
})

describe('computeCartTotals', () => {
  const items = [
    { quantity: 2, price: 50000 },
    { quantity: 1, price: null },
    { quantity: 3, price: 10000 },
  ]

  it('calcule les totaux sans promo', () => {
    const totals = computeCartTotals(items, null)
    expect(totals.totalItems).toBe(6)
    expect(totals.totalAmount).toBe(130000)
    expect(totals.discountAmount).toBe(0)
    expect(totals.finalAmount).toBe(130000)
  })

  it('applique la remise au total', () => {
    const totals = computeCartTotals(items, { discountType: 'percent', discountValue: 10 })
    expect(totals.discountAmount).toBe(13000)
    expect(totals.finalAmount).toBe(117000)
  })

  it('ignore les articles sans prix', () => {
    const totals = computeCartTotals([{ quantity: 5, price: null }], { discountType: 'percent', discountValue: 50 })
    expect(totals.totalAmount).toBe(0)
    expect(totals.discountAmount).toBe(0)
  })
})
