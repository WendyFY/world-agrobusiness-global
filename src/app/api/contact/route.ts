import { NextRequest, NextResponse } from 'next/server'
import { getCMS } from '@/lib/payload'

interface ContactFormData {
  name: string
  email: string
  phone?: string
  category?: string
  subject: string
  message: string
  website?: string
}

const rateLimit = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 5

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimit.get(ip)
  if (!entry || entry.resetAt < now) {
    rateLimit.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > RATE_LIMIT_MAX
}

export async function POST(request: NextRequest) {
  try {
    const body: ContactFormData = await request.json()

    // Honeypot anti-spam : les robots remplissent ce champ invisible.
    if (body.website) {
      return NextResponse.json({ success: true }, { status: 200 })
    }

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Trop de messages envoyés. Réessayez dans quelques minutes.' },
        { status: 429 }
      )
    }

    if (!body.name || !body.email || !body.subject || !body.message) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être remplis.' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json(
        { error: 'Adresse email invalide.' },
        { status: 400 }
      )
    }

    const payload = await getCMS()
    await payload.create({
      collection: 'contact-messages',
      data: {
        name: body.name.trim(),
        email: body.email.trim(),
        phone: body.phone?.trim() || undefined,
        category: (['question', 'quote', 'partnership'].includes(body.category ?? '') ? body.category : 'question') as 'question' | 'quote' | 'partnership',
        subject: body.subject.trim(),
        message: body.message.trim(),
        status: 'unread',
      },
      depth: 0,
    })

    return NextResponse.json(
      { success: true, message: 'Votre message a été envoyé avec succès.' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l\'envoi du message.' },
      { status: 500 }
    )
  }
}
