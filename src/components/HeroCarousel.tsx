'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export type HeroSlide = {
  image?: string | null
  badge?: string
  title: string
  subtitle?: string | null
  href?: string
  ctaLabel?: string
}

type HeroCarouselProps = { slides: HeroSlide[] }

const AUTOPLAY_MS = 6000

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const goTo = useCallback((index: number) => {
    setActive((index + slides.length) % slides.length)
  }, [slides.length])

  const next = useCallback(() => goTo(active + 1), [active, goTo])
  const prev = useCallback(() => goTo(active - 1), [active, goTo])

  useEffect(() => {
    if (paused || slides.length <= 1) return
    const timer = setInterval(next, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [paused, slides.length, next])

  if (slides.length === 0) return null

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label="Présentation"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, index) => (
        <div key={`${slide.title}-${index}`} className={`hero-slide${index === active ? ' is-active' : ''}`} aria-hidden={index !== active}>
          {slide.image ? <div className="hero-slide-bg" style={{ backgroundImage: `url(${slide.image})` }} /> : null}
          <div className="hero-slide-shade" />
          <div className="hero-slide-content">
            {slide.badge ? <span className="hero-slide-badge">{slide.badge}</span> : null}
            <h1>{slide.title}</h1>
            {slide.subtitle ? <p>{slide.subtitle}</p> : null}
            {slide.href ? (
              <div className="hero-slide-cta">
                <Link className="button primary" href={slide.href}>{slide.ctaLabel ?? 'En savoir plus'} <span>→</span></Link>
              </div>
            ) : null}
          </div>
        </div>
      ))}
      {slides.length > 1 ? (
        <>
          <button className="hero-carousel-arrow hero-carousel-prev" type="button" onClick={prev} aria-label="Slide précédente"><ChevronLeft size={22} /></button>
          <button className="hero-carousel-arrow hero-carousel-next" type="button" onClick={next} aria-label="Slide suivante"><ChevronRight size={22} /></button>
          <div className="hero-carousel-dots">
            {slides.map((slide, index) => (
              <button key={index} type="button" className={index === active ? 'is-active' : ''} onClick={() => goTo(index)} aria-label={`Aller à la slide ${index + 1}`} />
            ))}
          </div>
        </>
      ) : null}
    </section>
  )
}
