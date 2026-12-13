'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ChevronDown, Mail, MapPin, Menu, MessageCircle, Phone, Search, ShoppingBag, X } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import type { CatalogCategory } from '@/components/ProductCatalog'
import type { SitePage, SiteSettings } from '@/lib/types'

type HeaderProps = {
  pages: SitePage[]
  settings: SiteSettings
  categories: CatalogCategory[]
}

const routeFor = (slug: string): string => slug === 'accueil' ? '/' : `/${slug}`

export function Header({ pages, settings, categories }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [catsOpen, setCatsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    setMenuOpen(false)
    setCatsOpen(false)
  }, [pathname])

  const closeMenu = () => {
    setMenuOpen(false)
    setCatsOpen(false)
  }

  const { cart, setIsOpen } = useCart()

  const whatsappNumber = settings.whatsapp.replace(/\D/g, '')
  const whatsappHref = `https://wa.me/${whatsappNumber}`
  const logoUrl = typeof settings.logo === 'object' && settings.logo !== null ? settings.logo.url : null

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (category) params.set('category', category)
    const suffix = params.toString()
    router.push(suffix ? `/catalogue?${suffix}` : '/catalogue')
    closeMenu()
  }

  const navPages = pages.filter((page) => !['a-propos', 'contact', 'services'].includes(page.slug))

  return (
    <>
      <div className="mkt-topbar">
        <div className="mkt-topbar-inner">
          <div className="mkt-topbar-left">
            <a href={`tel:${settings.phone.replace(/\s/g, '')}`}><Phone size={13} /> {settings.phone}</a>
            <a href={`mailto:${settings.email}`}><Mail size={13} /> {settings.email}</a>
            <span className="mkt-topbar-hide-mobile"><MapPin size={13} /> Yaoundé, Cameroun</span>
          </div>
          <div className="mkt-topbar-right">
            <a className="mkt-topbar-hide-mobile" href={whatsappHref} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp : {settings.whatsapp}</a>
          </div>
        </div>
      </div>

      <header className="mkt-header">
        <div className="mkt-header-row">
          <Link className="mkt-brand" href="/" aria-label="Accueil World Agrobusiness Global">
            {logoUrl ? <img src={logoUrl} alt={settings.companyName} /> : null}
            <span className="mkt-brand-text">
              World Agrobusiness
              <small>Global SARL</small>
            </span>
          </Link>

          <form className="mkt-search" onSubmit={handleSearch} role="search">
            <select value={category} onChange={(event) => setCategory(event.currentTarget.value)} aria-label="Catégorie de recherche">
              <option value="">catégories</option>
              {categories.map((cat) => <option key={cat.id} value={cat.slug}>{cat.name}</option>)}
            </select>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Rechercher un équipement, une marque, un modèle…"
              autoComplete="off"
              aria-label="Rechercher un produit"
            />
            <button type="submit" aria-label="Lancer la recherche"><Search size={17} /></button>
          </form>

          <div className="mkt-header-actions">
            <button
              className="cart-button"
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={`Ouvrir le panier (${cart.totalItems} article${cart.totalItems > 1 ? 's' : ''})`}
            >
              <ShoppingBag size={21} />
              {cart.totalItems > 0 ? <span className="cart-badge">{cart.totalItems}</span> : null}
            </button>
            <a className="mkt-wa-btn" href={whatsappHref} target="_blank" rel="noreferrer">
              <MessageCircle size={17} />
              <span>WhatsApp</span>
            </a>
            <button
              className="mkt-menu-toggle"
              type="button"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((isOpen) => !isOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav
          className={`mkt-nav${menuOpen ? ' open' : ''}`}
          aria-label="Navigation principale"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) closeMenu()
          }}
        >
          <div className="mkt-nav-inner">
            <Link href="/catalogue">Tous les produits</Link>
            <div className="mkt-nav-cats">
              <button
                className="mkt-nav-cats-toggle"
                type="button"
                aria-expanded={catsOpen}
                onClick={() => setCatsOpen((isOpen) => !isOpen)}
              >
                Catégories
                <ChevronDown size={14} />
              </button>
              <div className={`mkt-nav-cats-list${catsOpen ? ' open' : ''}`}>
                {categories.map((cat) => <Link key={cat.id} href={`/produits/${cat.slug}`}>{cat.name}</Link>)}
              </div>
            </div>
            <Link href="/services">Tous les services</Link>
            {navPages.map((page) => <Link key={page.id} href={routeFor(page.slug)}>{page.title}</Link>)}
            <Link href="/a-propos">À propos</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/promotions" className="mkt-nav-promo">Promotions</Link>
          </div>
        </nav>
      </header>
    </>
  )
}
