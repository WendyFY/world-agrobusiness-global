import { getFeaturedTestimonials } from '@/lib/data/testimonials'
import { Star } from 'lucide-react'
import Image from 'next/image'

type TestimonialsSectionProps = {
  eyebrow?: string | null
  heading: string
  intro?: string | null
}

export async function TestimonialsSection({ eyebrow, heading, intro }: TestimonialsSectionProps) {
  const testimonials = await getFeaturedTestimonials(6)
  if (testimonials.length === 0) return null

  return (
    <section className="section-cards testimonials-section">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2>{heading}</h2>
      {intro ? <p>{intro}</p> : null}
      <div className="testimonials-grid">
        {testimonials.map((testimonial) => {
          const avatar = typeof testimonial.avatar === 'object' && testimonial.avatar !== null ? testimonial.avatar : null
          const rating = typeof testimonial.rating === 'number' ? testimonial.rating : 5
          return (
            <figure className="testimonial-card" key={testimonial.id}>
              <div className="testimonial-rating" aria-label={`${rating} étoiles sur 5`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} size={16} fill={index < rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <blockquote>{testimonial.content}</blockquote>
              <figcaption>
                {avatar?.url ? <Image className="testimonial-avatar" src={avatar.url} alt={testimonial.authorName} width={44} height={44} /> : null}
                <div>
                  <strong>{testimonial.authorName}</strong>
                  {testimonial.role || testimonial.company ? (
                    <span>{[testimonial.role, testimonial.company].filter(Boolean).join(' · ')}</span>
                  ) : null}
                </div>
              </figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}
