import { cache } from 'react'
import { getCMS } from '@/lib/payload'
import type { Testimonial } from '@/payload-types'

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'testimonials',
    where: { published: { equals: true } },
    sort: 'sortOrder',
    depth: 1,
  })
  return result.docs
})

export const getFeaturedTestimonials = cache(async (limit: number = 3): Promise<Testimonial[]> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'testimonials',
    where: { published: { equals: true } },
    sort: 'sortOrder',
    limit,
    depth: 1,
  })
  return result.docs
})
