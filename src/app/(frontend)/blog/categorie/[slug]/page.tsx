import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBlogPostsByCategory, getBlogCategories, getBlogCategoryBySlug } from '@/lib/data/blog'
import { BlogCard } from '@/components/BlogCard'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const category = await getBlogCategoryBySlug(slug)
  return category
    ? { title: `${category.name} — Blog World Agrobusiness Global`, description: category.description ?? undefined }
    : {}
}

export default async function BlogCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [category, posts, categories] = await Promise.all([
    getBlogCategoryBySlug(slug),
    getBlogPostsByCategory(slug),
    getBlogCategories(),
  ])
  if (!category) notFound()

  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Blog</p>
        <h1>{category.name}</h1>
        {category.description ? <p className="lead">{category.description}</p> : null}
      </section>

      <section className="content-wrap">
        <div className="blog-page-header">
          <h2>Articles — {category.name}</h2>
          {categories.length > 0 && (
            <div className="blog-categories">
              <span>Filtrer par :</span>
              <Link href="/blog" className="blog-category-link">Tous</Link>
              {categories.map((item) => (
                <Link
                  key={item.id}
                  href={`/blog/categorie/${item.slug}`}
                  className={`blog-category-link${item.id === category.id ? ' active' : ''}`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {posts.length === 0 ? (
          <p className="blog-empty">Aucun article dans cette catégorie pour le moment.</p>
        ) : (
          <div className="blog-grid">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
