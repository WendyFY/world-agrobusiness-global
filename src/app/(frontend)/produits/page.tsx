import Link from 'next/link'
import Image from 'next/image'
import { getProductCategories } from '@/lib/data'

export const metadata = { title: 'Catégories de produits — World Agrobusiness Global' }

export default async function ProductsPage() {
  const categories = await getProductCategories()
  return <>
    <section className="page-hero"><p className="eyebrow">Nos produits</p><h1>Choisissez une catégorie</h1><p className="lead">Parcourez nos équipements agro-pastoraux par catégorie.</p></section>
    <section className="products-wrap"><div className="product-category-grid">
      {categories.map((category) => {
        const categoryImage = typeof category.image === 'object' && category.image !== null ? category.image : null
        return <Link className="product-category-card" href={`/produits/${category.slug}`} key={category.id}>
          {categoryImage?.url ? <Image src={categoryImage.url} alt={category.name} width={categoryImage.width ?? 800} height={categoryImage.height ?? 500} /> : <div className="product-category-image-empty" />}
          <div><h2>{category.name}</h2>{category.description ? <p>{category.description}</p> : null}<span>Voir les produits →</span></div>
        </Link>
      })}
    </div>{categories.length === 0 ? <p>Les catégories de produits seront bientôt disponibles.</p> : null}</section>
  </>
}
