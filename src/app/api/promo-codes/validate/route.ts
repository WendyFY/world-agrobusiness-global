import { NextRequest, NextResponse } from 'next/server'
import { getCMS } from '@/lib/payload'
import { computeDiscount } from '@/lib/commerce'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : ''
    const subtotal = Number(body.subtotal)

    if (!code) {
      return NextResponse.json({ valid: false, message: 'Veuillez saisir un code promo.' }, { status: 400 })
    }
    if (!Number.isFinite(subtotal) || subtotal < 0) {
      return NextResponse.json({ valid: false, message: 'Montant du panier invalide.' }, { status: 400 })
    }

    const payload = await getCMS()
    const result = await payload.find({
      collection: 'promo-codes',
      where: { code: { equals: code } },
      limit: 1,
      depth: 0,
    })
    const promo = result.docs[0]

    if (!promo || !promo.active) {
      return NextResponse.json({ valid: false, message: 'Ce code promo est invalide.' }, { status: 200 })
    }
    if (promo.expiresAt && new Date(promo.expiresAt).getTime() < Date.now()) {
      return NextResponse.json({ valid: false, message: 'Ce code promo a expiré.' }, { status: 200 })
    }
    if (typeof promo.maxUses === 'number' && (promo.usedCount ?? 0) >= promo.maxUses) {
      return NextResponse.json({ valid: false, message: 'Ce code promo a atteint sa limite d’utilisation.' }, { status: 200 })
    }
    if (typeof promo.minOrderAmount === 'number' && subtotal < promo.minOrderAmount) {
      return NextResponse.json({
        valid: false,
        message: `Ce code nécessite un panier d’au moins ${promo.minOrderAmount.toLocaleString('fr-FR')} FCFA.`,
      }, { status: 200 })
    }

    const discountAmount = computeDiscount(promo, subtotal)
    if (discountAmount <= 0) {
      return NextResponse.json({ valid: false, message: 'Ce code ne donne pas de remise sur ce panier.' }, { status: 200 })
    }

    return NextResponse.json({
      valid: true,
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      discountAmount,
    })
  } catch (error) {
    console.error('Promo code validation error:', error)
    return NextResponse.json({ error: 'Une erreur est survenue.' }, { status: 500 })
  }
}
