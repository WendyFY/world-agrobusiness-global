'use client'

import { useState } from 'react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (status === 'loading') return
    setStatus('loading')
    setMessage('')

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer' }),
      })
      const data = await response.json()
      if (response.ok) {
        setStatus('success')
        setMessage(data.alreadySubscribed ? 'Vous êtes déjà inscrit(e).' : 'Merci pour votre inscription !')
        setEmail('')
      } else {
        setStatus('error')
        setMessage(data.error || 'Une erreur est survenue.')
      }
    } catch {
      setStatus('error')
      setMessage('Une erreur est survenue. Réessayez.')
    }
  }

  return (
    <form className="newsletter-form" onSubmit={handleSubmit}>
      <label htmlFor="newsletter-email" className="newsletter-label">
        Recevez nos actualités et offres
      </label>
      <div className="newsletter-row">
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="Votre adresse email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={status === 'loading'}
        />
        <button type="submit" className="button primary" disabled={status === 'loading'}>
          {status === 'loading' ? '…' : 'S’inscrire'}
        </button>
      </div>
      {message && (
        <p className={`newsletter-message ${status === 'success' ? 'success' : 'error'}`}>{message}</p>
      )}
    </form>
  )
}
