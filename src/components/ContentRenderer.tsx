import Link from 'next/link'
import Image from 'next/image'
import { Fragment } from 'react'
import type { ContentBlock, SiteSettings } from '@/lib/types'
import { ProductGrid } from './ProductGrid'
import { PromotionsCarousel } from './PromotionsCarousel'
import { TestimonialsSection } from './TestimonialsSection'
import { ProjectsSection } from './ProjectsSection'
import type { Product } from '@/lib/types'

type ContentRendererProps = { blocks: ContentBlock[]; settings: SiteSettings; promotionalProducts?: Product[] }

export function ContentRenderer({ blocks, settings, promotionalProducts }: ContentRendererProps) {
  let heroRendered = false
  return <>
    {blocks.map((block, index) => {
      const key = block.id ?? `${block.blockType}-${index}`
      if (block.blockType === 'hero') {
        const imageUrl = typeof block.image === 'object' && block.image !== null ? block.image.url : null
        heroRendered = true
        return (
          <Fragment key={key}>
            <section className="page-hero">
              {block.eyebrow ? <p className="eyebrow">{block.eyebrow}</p> : null}
              <h1>{block.heading}</h1>
              {block.lead ? <p className="lead">{block.lead}</p> : null}
              {imageUrl ? <figure className="page-image"><Image src={imageUrl} alt={block.alt ?? ''} width={block.image && typeof block.image === 'object' && block.image !== null ? block.image.width ?? 1200 : 1200} height={block.image && typeof block.image === 'object' && block.image !== null ? block.image.height ?? 700 : 700} /></figure> : null}
            </section>
            {promotionalProducts && promotionalProducts.length > 0 && (
              <PromotionsCarousel products={promotionalProducts} whatsapp={settings.whatsapp} />
            )}
          </Fragment>
        )
      }
      if (block.blockType === 'textSection') {
        return <section className="section-copy" key={key}>
          {block.eyebrow ? <p className="eyebrow">{block.eyebrow}</p> : null}
          <h2>{block.heading}</h2>
          {block.paragraphs?.map((paragraph, paragraphIndex) => <p key={paragraph.id ?? paragraphIndex}>{paragraph.text}</p>)}
          {block.quote ? <blockquote>{block.quote}</blockquote> : null}
        </section>
      }
      if (block.blockType === 'cards' || block.blockType === 'values') {
        const intro = block.blockType === 'cards' ? block.intro : null
        return <section className="section-cards" key={key}>
          {block.eyebrow ? <p className="eyebrow">{block.eyebrow}</p> : null}
          <h2>{block.heading}</h2>
          {intro ? <p>{intro}</p> : null}
          <div className="section-cards-grid">{block.items?.map((item, itemIndex) => <article className="section-card" key={item.id ?? itemIndex}>
            <h3>{item.title}</h3>{item.description ? <p>{item.description}</p> : null}
            {item.href && item.label ? <Link href={item.href}>{item.label} <span>→</span></Link> : null}
          </article>)}</div>
        </section>
      }
      if (block.blockType === 'productHighlights') {
        return <section className="products-wrap" key={key}>
          <div className="catalogue-heading"><div>{block.eyebrow ? <p className="eyebrow">{block.eyebrow}</p> : null}<h2>{block.heading}</h2></div>
            <Link className="button product-catalogue-link" href="/produits">Voir tout le catalogue <span>→</span></Link>
          </div>
          {block.intro ? <p>{block.intro}</p> : null}<ProductGrid featuredOnly whatsapp={settings.whatsapp} />
        </section>
      }
      if (block.blockType === 'testimonials') {
        return <TestimonialsSection key={key} eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
      }
      if (block.blockType === 'projects') {
        return <ProjectsSection key={key} eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
      }
      if (block.blockType === 'contactCallout') {
        return <section className="cms-cta" key={key}>
          {block.eyebrow ? <p className="eyebrow">{block.eyebrow}</p> : null}<h2>{block.heading}</h2>
          {block.description ? <p>{block.description}</p> : null}
          <a className="button primary" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}>WhatsApp : {settings.whatsapp}</a>
        </section>
      }
      if (block.blockType === 'image') {
        const imageUrl = typeof block.image === 'object' && block.image !== null ? block.image.url : null
        if (imageUrl) {
          return <figure className="page-image" key={key}><Image src={imageUrl} alt={block.alt ?? ''} width={block.image && typeof block.image === 'object' && block.image !== null ? block.image.width ?? 1200 : 1200} height={block.image && typeof block.image === 'object' && block.image !== null ? block.image.height ?? 700 : 700} />{block.caption ? <figcaption>{block.caption}</figcaption> : null}</figure>
        }
        return null
      }
      if (block.blockType === 'video' && block.sourceUrl) {
        return <figure className="page-image" key={key}><video controls muted loop playsInline aria-label={block.label ?? 'Vidéo de présentation'}><source src={block.sourceUrl} type="video/mp4" /></video></figure>
      }
      if (block.blockType === 'map' && settings.mapEmbedUrl) {
        return <figure className="page-image" key={key}><iframe title={block.heading ?? 'Localisation de World Agrobusiness Global'} src={settings.mapEmbedUrl} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></figure>
      }
      return null
    })}
  </>
}
