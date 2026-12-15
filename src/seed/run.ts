import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '@payload-config'
import { pageSeeds, productCategorySeeds, productSeeds, serviceSeeds } from './data'

const assetDirectory = path.resolve(process.cwd(), 'assets')

type Payload = Awaited<ReturnType<typeof getPayload>>

const mimeTypes: Record<string, string> = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
}

function mimeTypeFor(filename: string): string {
  const extension = path.extname(filename).toLowerCase()
  return mimeTypes[extension] ?? 'image/jpeg'
}

async function imageToBase64(filename: string): Promise<string> {
  const filePath = path.join(assetDirectory, filename)
  const data = await readFile(filePath)
  return `data:${mimeTypeFor(filename)};base64,${data.toString('base64')}`
}

async function upsertPage(payload: Payload, seed: (typeof pageSeeds)[number]): Promise<void> {
  const heroImages: Record<string, string> = {
    accueil: 'agriculture-hero.png',
    'a-propos': 'agriculture-hero.png',
  }
  const imageAssets: Record<string, string> = {
    irrigation: 'irrigation-drip.png',
  }
  const imageCache = new Map<string, string>()
  const imageData = async (filename: string): Promise<string> => {
    if (!imageCache.has(filename)) imageCache.set(filename, await imageToBase64(filename))
    return imageCache.get(filename) as string
  }

  const blocks = await Promise.all(seed.blocks.map(async (block) => {
    if (block.blockType === 'hero' && heroImages[seed.slug]) {
      return { ...block, image: await imageData(heroImages[seed.slug]) }
    }
    if (block.blockType === 'image' && imageAssets[seed.slug]) {
      return { ...block, image: await imageData(imageAssets[seed.slug]) }
    }
    return block
  }))
  const data = { ...seed, blocks }
  const found = await payload.find({ collection: 'pages', where: { slug: { equals: seed.slug } }, limit: 1 })
  if (found.docs[0]) {
    await payload.update({ collection: 'pages', id: found.docs[0].id, data })
  } else {
    await payload.create({ collection: 'pages', data })
  }
}

async function upsertProduct(payload: Payload, seed: (typeof productSeeds)[number]): Promise<void> {
  const category = await payload.find({ collection: 'product-categories', where: { slug: { equals: seed.category } }, limit: 1 })
  if (!category.docs[0]) throw new Error(`Catégorie introuvable pour le produit ${seed.slug}.`)
  const gallery = await Promise.all(seed.images.map(async (image) => ({
    image: await imageToBase64(image.file),
    alt: image.alt,
  })))
  const data = {
    name: seed.name,
    slug: seed.slug,
    category: category.docs[0].id,
    description: seed.description,
    price: seed.price,
    priceLabel: seed.priceLabel,
    specifications: seed.specifications,
    gallery,
    featuredOnHome: seed.featuredOnHome,
    sortOrder: seed.sortOrder,
    published: true,
  }
  const found = await payload.find({ collection: 'products', where: { slug: { equals: seed.slug } }, limit: 1 })
  if (found.docs[0]) {
    await payload.update({ collection: 'products', id: found.docs[0].id, data })
  } else {
    await payload.create({ collection: 'products', data })
  }
}

async function upsertProductCategory(payload: Payload, seed: (typeof productCategorySeeds)[number]): Promise<void> {
  const data = {
    name: seed.name,
    slug: seed.slug,
    description: seed.description,
    image: await imageToBase64(seed.image),
    sortOrder: seed.sortOrder,
    published: true,
  }
  const found = await payload.find({ collection: 'product-categories', where: { slug: { equals: seed.slug } }, limit: 1 })
  if (found.docs[0]) await payload.update({ collection: 'product-categories', id: found.docs[0].id, data })
  else await payload.create({ collection: 'product-categories', data })
}

async function upsertService(payload: Payload, seed: (typeof serviceSeeds)[number]): Promise<void> {
  const gallery = await Promise.all(seed.images.map(async (image) => ({
    image: await imageToBase64(image.file),
    alt: image.alt,
  })))
  const data = { name: seed.name, slug: seed.slug, description: seed.description, gallery, sortOrder: seed.sortOrder, published: true }
  const found = await payload.find({ collection: 'services', where: { slug: { equals: seed.slug } }, limit: 1 })
  if (found.docs[0]) await payload.update({ collection: 'services', id: found.docs[0].id, data })
  else await payload.create({ collection: 'services', data })
}

async function ensureInitialAdmin(payload: Payload): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim()
  const password = process.env.ADMIN_PASSWORD
  if (Boolean(email) !== Boolean(password)) {
    throw new Error('Configurez ensemble ADMIN_EMAIL et ADMIN_PASSWORD pour créer le premier administrateur.')
  }

  if (email && password) {
    const configuredAdmin = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })

    if (configuredAdmin.docs[0]) {
      await payload.update({
        collection: 'users',
        id: configuredAdmin.docs[0].id,
        data: { email, password },
        overrideAccess: true,
      })
      console.info(`Identifiants administrateur synchronisés pour ${email}.`)
      return
    }

    await payload.create({ collection: 'users', data: { email, password }, overrideAccess: true })
    console.info(`Compte administrateur initial créé pour ${email}.`)
    return
  }

  const existingUsers = await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
  if (existingUsers.docs.length === 0) {
    throw new Error('Aucun administrateur trouvé. Définissez ADMIN_EMAIL et ADMIN_PASSWORD dans .env, puis relancez le seed.')
  }
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required to seed the database.')
  const payload = await getPayload({ config })
  try {
    await ensureInitialAdmin(payload)
    for (const seed of productCategorySeeds) await upsertProductCategory(payload, seed)
    for (const seed of productSeeds) await upsertProduct(payload, seed)
    for (const seed of serviceSeeds) await upsertService(payload, seed)
    for (const seed of pageSeeds) await upsertPage(payload, seed)
    const logo = await imageToBase64('logo.jpeg')
    await payload.updateGlobal({ slug: 'site-settings', data: {
      companyName: 'World Agrobusiness Global SARL',
      tagline: 'Votre partenaire en équipements agro-pastoraux, irrigation et accompagnement de projets.',
      whatsapp: '+237 655 17 09 73',
      phone: '+237 653 03 35 59',
      email: 'worldagrobusiness8@gmail.com',
      address: 'Yaoundé, Biyem-Assi Biscuiterie\nFace Vatican Express Voyage',
      mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3980.879067039607!2d11.481679274988082!3d3.83612554854571!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x108bcfe67c17ff73%3A0xfa5edb199d8a2ca0!2sWORLD%20AGROBUSINESS%20GLOBAL!5e0!3m2!1sfr!2scm!4v1792802707115!5m2!1sfr!2scm',
      logo,
    } })
    console.info(`Seed terminé : ${pageSeeds.length} pages, ${productCategorySeeds.length} catégories, ${productSeeds.length} produits, ${serviceSeeds.length} services et paramètres du site.`)
  } finally {
    await payload.destroy()
  }
}

main().then(
  () => process.exit(0),
  (error: unknown) => {
    console.error('Échec du seed :')
    console.dir(error, { depth: 6 })
    process.exit(1)
  },
)
