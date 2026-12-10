import { NextRequest, NextResponse } from 'next/server'
import type { Where } from 'payload'
import { getCMS } from '@/lib/payload'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1)
    const limit = 20
    const categorySlug = searchParams.get('category')

    const payload = await getCMS()
    const where: Where[] = [
      { published: { equals: true } },
      { onPromotion: { equals: true } },
    ]
    if (categorySlug) {
      const categories = await payload.find({
        collection: 'product-categories',
        where: { slug: { equals: categorySlug } },
        limit: 1,
        depth: 0,
      })
      const category = categories.docs[0]
      if (!category) {
        return NextResponse.json({ products: [], total: 0, page, limit, hasMore: false })
      }
      where.push({ category: { equals: category.id } })
    }

    const result = await payload.find({
      collection: 'products',
      where: { and: where },
      sort: 'sortOrder',
      limit,
      page,
      depth: 1,
    })

    return NextResponse.json({
      products: result.docs,
      total: result.totalDocs,
      page,
      limit,
      hasMore: page < result.totalPages,
    })
  } catch (error) {
    console.error('Error fetching promotional products:', error)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}
