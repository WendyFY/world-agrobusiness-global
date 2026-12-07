import { cache } from 'react'
import { getCMS } from '@/lib/payload'
import type { Project, ProjectCategory } from '@/payload-types'

export const getProjects = cache(async (): Promise<Project[]> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'projects',
    where: { published: { equals: true } },
    sort: 'sortOrder',
    depth: 2,
  })
  return result.docs
})

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'projects',
    where: { slug: { equals: slug }, published: { equals: true } },
    depth: 2,
  })
  return result.docs[0] ?? null
})

export const getProjectCategories = cache(async (): Promise<ProjectCategory[]> => {
  const cms = await getCMS()
  const result = await cms.find({
    collection: 'project-categories',
    sort: 'sortOrder',
  })
  return result.docs
})

export const getProjectsByCategory = cache(async (categorySlug: string): Promise<Project[]> => {
  const cms = await getCMS()
  const categories = await cms.find({
    collection: 'project-categories',
    where: { slug: { equals: categorySlug } },
    limit: 1,
  })
  const category = categories.docs[0]
  if (!category) return []
  const result = await cms.find({
    collection: 'projects',
    where: {
      published: { equals: true },
      category: { equals: category.id },
    },
    sort: 'sortOrder',
    depth: 2,
  })
  return result.docs
})
