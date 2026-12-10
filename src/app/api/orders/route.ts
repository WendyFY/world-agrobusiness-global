import { NextRequest, NextResponse } from 'next/server'
import { getCMS } from '@/lib/payload'
import { computeDiscount } from '@/lib/commerce'

interface OrderItemInput {
  productId: string | number
  quantity: number
}

interface OrderRequestBody {
  items?: OrderItemInput[]
  customerName?: string
  customerPhone?: string
  customerEmail?: string
  promoCode?: string
}

const MAX_ITEMS = 50
const MAX_QUANTITY = 999

export async function POST(request: NextRequest) {
  try {
    const body: OrderRequestBody = await request.json()

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > MAX_ITEMS) {
      return NextResponse.json({ error: 'Le panier est vide ou invalide.' }, { status: 400 })
    }

    const payload = await getCMS()

    const productIds = [...new Set(body.items.map((item) => Number(item.productId)).filter((id) => Number.isInteger(id) && id > 0))]
    if (productIds.length === 0) {
      return NextResponse.json({ error: 'Articles invalides.' }, { status: 400 })
    }

    const products = await payload.find({
      collection: 'products',
      where: {
        and: [
          { id: { in: productIds } },
          { published: { equals: true } },
        ],
      },
      limit: productIds.length,
      depth: 0,
    })

    const productById = new Map(products.docs.map((product) => [product.id, product]))

    const items = body.items
      .map((item) => {
        const product = productById.get(Number(item.productId))
        const quantity = Math.floor(Number(item.quantity))
        if (!product || !Number.isFinite(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return null
        const promotionalPrice = product.onPromotion && typeof product.promotionalPrice === 'number' ? product.promotionalPrice : null
        const unitPrice = promotionalPrice ?? (typeof product.price === 'number' ? product.price : null)
        return {
          product: product.id,
          productName: product.name,
          quantity,
          unitPrice,
          priceLabel: product.priceLabel ?? null,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)

    if (items.length === 0) {
      return NextResponse.json({ error: 'Aucun article valide dans le panier.' }, { status: 400 })
    }

    const totalAmount = items.reduce((sum, item) => sum + (item.unitPrice ?? 0) * item.quantity, 0)

    let promoCode: string | null = null
    let discountAmount = 0
    let appliedPromo: { id: number | string; usedCount: number } | null = null
    const promoInput = body.promoCode?.trim().toUpperCase()

    if (promoInput) {
      const promoResult = await payload.find({
        collection: 'promo-codes',
        where: { code: { equals: promoInput } },
        limit: 1,
        depth: 0,
      })
      const promo = promoResult.docs[0]
      const usedCount = promo?.usedCount ?? 0
      const valid =
        promo &&
        promo.active &&
        (!promo.expiresAt || new Date(promo.expiresAt).getTime() >= Date.now()) &&
        (typeof promo.maxUses !== 'number' || usedCount < promo.maxUses) &&
        (typeof promo.minOrderAmount !== 'number' || totalAmount >= promo.minOrderAmount)

      if (!valid) {
        return NextResponse.json({ error: 'Le code promo est invalide ou expiré.' }, { status: 400 })
      }

      promoCode = promo.code
      discountAmount = computeDiscount(promo, totalAmount)
      appliedPromo = { id: promo.id, usedCount }
    }

    const finalAmount = totalAmount - discountAmount

    const order = await payload.create({
      collection: 'orders',
      data: {
        customerName: body.customerName?.trim() || undefined,
        customerPhone: body.customerPhone?.trim() || undefined,
        customerEmail: body.customerEmail?.trim() || undefined,
        items,
        totalAmount,
        promoCode,
        discountAmount,
        finalAmount: finalAmount > 0 ? finalAmount : null,
        status: 'pending',
      },
      depth: 0,
    })

    if (appliedPromo && promoCode) {
      try {
        await payload.update({
          collection: 'promo-codes',
          id: appliedPromo.id,
          data: { usedCount: appliedPromo.usedCount + 1 },
        })
      } catch {
        // La commande est créée ; l'incrément du compteur est secondaire.
      }
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      reference: order.reference ?? null,
      totalAmount,
      discountAmount,
      finalAmount,
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json({ error: 'Une erreur est survenue lors de l\'enregistrement de la commande.' }, { status: 500 })
  }
}
