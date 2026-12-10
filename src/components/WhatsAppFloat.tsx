import { MessageCircle } from 'lucide-react'

type WhatsAppFloatProps = { whatsapp: string }

export function WhatsAppFloat({ whatsapp }: WhatsAppFloatProps) {
  const number = whatsapp.replace(/\D/g, '')
  if (!number) return null
  return (
    <a
      className="wa-float"
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Nous contacter sur WhatsApp"
    >
      <MessageCircle size={28} />
    </a>
  )
}
