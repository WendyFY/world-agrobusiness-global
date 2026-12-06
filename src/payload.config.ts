import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import { buildConfig } from 'payload'
import { Products } from './collections/Products'
import { ProductCategories } from './collections/ProductCategories'
import { Services } from './collections/Services'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Blog } from './collections/Blog'
import { BlogCategories } from './collections/BlogCategories'
import { Testimonials } from './collections/Testimonials'
import { Projects } from './collections/Projects'
import { ProjectCategories } from './collections/ProjectCategories'
import { SiteSettings } from './globals/SiteSettings'

const secret = process.env.PAYLOAD_SECRET
if (!secret && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET must be configured in production.')
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: process.cwd() },
    theme: 'light',
    components: {
      beforeDashboard: ['@/components/admin/AdminWelcome#AdminWelcome'],
      graphics: { Logo: '@/components/admin/AdminLogo#AdminLogo' },
      views: {
        createFirstUser: { Component: '@/components/admin/FirstAdminSetup#FirstAdminSetup' },
      },
    },
  },
  collections: [Users, Media, Pages, ProductCategories, Products, Services, BlogCategories, Blog, Testimonials, ProjectCategories, Projects],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  sharp,
  upload: {
    limits: {
      fileSize: 3_000_000,
    },
  },
  secret: secret ?? 'local-development-secret-replace-before-deploy',
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL ?? '' },
    push: process.env.NODE_ENV !== 'production',
    migrationDir: 'src/migrations',
  }),
  typescript: { outputFile: 'src/payload-types.ts' },
})
