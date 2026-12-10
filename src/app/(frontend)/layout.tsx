import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { CartProvider } from '@/contexts/CartContext'
import { CartDrawer } from '@/components/CartDrawer'
import { Analytics } from '@/components/Analytics'
import { TrustBar } from '@/components/TrustBar'
import { WhatsAppFloat } from '@/components/WhatsAppFloat'
import { getPages, getProductCategories, getSiteSettings } from '@/lib/data'
import './site.css'
import './cart.css'

export const revalidate = 300

const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'World Agrobusiness Global SARL',
    template: '%s — World Agrobusiness Global',
  },
  description: 'Équipements agro-pastoraux, irrigation et accompagnement de projets à Yaoundé.',
  openGraph: {
    siteName: 'World Agrobusiness Global SARL',
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [pages, settings, categories] = await Promise.all([getPages(), getSiteSettings(), getProductCategories()])
  const navigation = pages.filter((page) => page.showInNavigation && page.slug !== 'accueil')
  const logo = typeof settings.logo === 'object' && settings.logo !== null ? settings.logo : null
  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.companyName,
    description: settings.tagline,
    url: baseUrl,
    telephone: settings.phone,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address,
      addressLocality: 'Yaoundé',
      addressCountry: 'CM',
    },
    image: logo?.url ?? undefined,
  }
  return (
    <html lang="fr">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />
        <CartProvider>
          <Header pages={navigation} settings={settings} categories={categories} />
          <TrustBar />
          <main>{children}</main>
          <Footer pages={navigation} settings={settings} />
          <CartDrawer />
          <WhatsAppFloat whatsapp={settings.whatsapp} />
          <Analytics />
        </CartProvider>
      </body>
    </html>
  )
}
