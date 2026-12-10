import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBlogPostBySlug } from '@/lib/data/blog'
import { getSiteSettings } from '@/lib/data'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug)
  if (!post) return {}
  return {
    title: `${post.title} — World Agrobusiness Global`,
    description: post.metaDescription ?? post.excerpt ?? undefined,
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [post, settings] = await Promise.all([getBlogPostBySlug(slug), getSiteSettings()])
  if (!post) notFound()

  const category = typeof post.category === 'object' && post.category !== null ? post.category : null
  const featuredImage = typeof post.featuredImage === 'object' && post.featuredImage !== null ? post.featuredImage : null
  const date = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const paragraphs = post.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  const whatsappNumber = settings.whatsapp.replace(/\D/g, '')
  const whatsappMessage = encodeURIComponent(`Bonjour, j'ai lu votre article « ${post.title} » et j'aimerais en savoir plus.`)

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Blog{category ? ` · ${category.name}` : ''}</p>
        <h1>{post.title}</h1>
        <p className="lead">
          {date}{post.author ? ` · Par ${post.author}` : ''}
          {category ? <> · <Link href={`/blog/categorie/${category.slug}`}>{category.name}</Link></> : null}
        </p>
      </section>

      <article className="content-wrap blog-article">
        {post.excerpt ? <p className="blog-article-excerpt">{post.excerpt}</p> : null}
        {featuredImage?.url ? (
          <figure className="page-image">
            <Image src={featuredImage.url} alt={featuredImage.alt || post.title} width={featuredImage.width ?? 1200} height={featuredImage.height ?? 700} />
          </figure>
        ) : null}
        <div className="section-copy">
          {paragraphs.map((paragraph, index) => (
            <p key={index} style={{ whiteSpace: 'pre-line' }}>{paragraph}</p>
          ))}
        </div>
        <section className="cms-cta">
          <h2>Un projet en tête ?</h2>
          <p>Notre équipe vous répond sur WhatsApp pour étudier votre besoin.</p>
          <a className="button primary" href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noreferrer">
            Nous contacter sur WhatsApp
          </a>
        </section>
        <p><Link href="/blog">← Retour au blog</Link></p>
      </article>
    </>
  )
}
