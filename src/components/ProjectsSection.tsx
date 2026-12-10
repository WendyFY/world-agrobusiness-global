import Link from 'next/link'
import Image from 'next/image'
import { getProjects } from '@/lib/data/projects'
import { MapPin, Users } from 'lucide-react'

type ProjectsSectionProps = {
  eyebrow?: string | null
  heading: string
  intro?: string | null
}

export async function ProjectsSection({ eyebrow, heading, intro }: ProjectsSectionProps) {
  const projects = await getProjects()
  if (projects.length === 0) return null

  return (
    <section className="section-cards projects-section">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2>{heading}</h2>
      {intro ? <p>{intro}</p> : null}
      <div className="projects-grid">
        {projects.slice(0, 6).map((project) => {
          const firstImage = project.gallery?.[0]
          const media = firstImage && typeof firstImage.image === 'object' && firstImage.image !== null ? firstImage.image : null
          return (
            <article className="project-card" key={project.id}>
              {media?.url ? (
                <div className="project-card-image">
                  <Image src={media.url} alt={firstImage?.alt || project.title} width={media.width ?? 800} height={media.height ?? 500} />
                </div>
              ) : null}
              <div className="project-card-body">
                <h3>{project.title}</h3>
                {project.description ? <p>{project.description}</p> : null}
                <div className="project-card-meta">
                  {project.location ? <span><MapPin size={14} /> {project.location}</span> : null}
                  {project.client ? <span><Users size={14} /> {project.client}</span> : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <p className="projects-cta">
        <Link className="button primary" href="/contact">Discuter de votre projet</Link>
      </p>
    </section>
  )
}
