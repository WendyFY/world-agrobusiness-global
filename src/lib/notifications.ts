import type { CollectionAfterChangeHook } from 'payload'

async function getRecipientEmail(req: Parameters<CollectionAfterChangeHook>[0]['req']): Promise<string | null> {
  if (process.env.NOTIFY_EMAIL) return process.env.NOTIFY_EMAIL
  try {
    const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0 })
    return settings.email ?? null
  } catch {
    return null
  }
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export const notifyOrderCreated: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create' || !req.payload.email) return doc
  try {
    const to = await getRecipientEmail(req)
    if (!to) return doc

    const items = Array.isArray(doc.items) ? doc.items : []
    const lines = items.map((item: { productName?: string; quantity?: number; unitPrice?: number | null }, index: number) =>
      `${index + 1}. ${item.productName} — qté ${item.quantity} — ${item.unitPrice != null ? `${item.unitPrice.toLocaleString('fr-FR')} FCFA` : 'prix sur demande'}`
    )

    const html = `
      <h2>Nouvelle commande ${escapeHtml(doc.reference)}</h2>
      <p><strong>Client :</strong> ${escapeHtml(doc.customerName) || '—'}<br/>
      <strong>Téléphone :</strong> ${escapeHtml(doc.customerPhone) || '—'}<br/>
      <strong>Email :</strong> ${escapeHtml(doc.customerEmail) || '—'}</p>
      <ul>${lines.map((line: string) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
      ${doc.promoCode ? `<p><strong>Code promo :</strong> ${escapeHtml(doc.promoCode)} (-${Number(doc.discountAmount ?? 0).toLocaleString('fr-FR')} FCFA)</p>` : ''}
      <p><strong>Total :</strong> ${Number(doc.totalAmount ?? 0).toLocaleString('fr-FR')} FCFA${doc.finalAmount != null ? ` → <strong>${Number(doc.finalAmount).toLocaleString('fr-FR')} FCFA</strong>` : ''}</p>
      <p>Statut : ${escapeHtml(doc.status)}</p>
    `

    await req.payload.sendEmail({
      to,
      subject: `Nouvelle commande ${doc.reference ?? doc.id} — World Agrobusiness`,
      html,
    })
  } catch (error) {
    req.payload.logger.error({ err: error }, 'Échec envoi email commande')
  }
  return doc
}

export const notifyContactMessage: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create' || !req.payload.email) return doc
  try {
    const to = await getRecipientEmail(req)
    if (!to) return doc

    const categoryLabels: Record<string, string> = {
      question: 'Question',
      quote: 'Demande de devis',
      partnership: 'Partenariat',
    }

    await req.payload.sendEmail({
      to,
      subject: `Nouveau message (${categoryLabels[doc.category] ?? doc.category}) : ${doc.subject} — World Agrobusiness`,
      html: `
        <h2>Nouveau message de contact</h2>
        <p><strong>De :</strong> ${escapeHtml(doc.name)} &lt;${escapeHtml(doc.email)}&gt;<br/>
        <strong>Téléphone :</strong> ${escapeHtml(doc.phone) || '—'}<br/>
        <strong>Type :</strong> ${escapeHtml(categoryLabels[doc.category] ?? doc.category)}</p>
        <p><strong>Sujet :</strong> ${escapeHtml(doc.subject)}</p>
        <p>${escapeHtml(doc.message).replace(/\n/g, '<br/>')}</p>
      `,
    })
  } catch (error) {
    req.payload.logger.error({ err: error }, 'Échec envoi email contact')
  }
  return doc
}
