import type { CollectionConfig } from 'payload'
import { notifyOrderCreated } from '@/lib/notifications'

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Commande', plural: 'Commandes' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'customerName', 'customerPhone', 'totalAmount', 'status', 'createdAt'],
    group: 'Ventes',
  },
  access: {
    create: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation !== 'create' || doc.reference) return doc
        const reference = `WAG-${String(doc.id).padStart(5, '0')}`
        await req.payload.update({
          collection: 'orders',
          id: doc.id,
          data: { reference },
          req,
          depth: 0,
        })
        return { ...doc, reference }
      },
      notifyOrderCreated,
    ],
  },
  fields: [
    { name: 'reference', type: 'text', unique: true, index: true, admin: { readOnly: true, description: 'Référence générée automatiquement (WAG-00001).' } },
    { name: 'customerName', type: 'text', label: 'Nom du client' },
    { name: 'customerPhone', type: 'text', label: 'Téléphone / WhatsApp' },
    { name: 'customerEmail', type: 'email', label: 'Email' },
    {
      name: 'items',
      type: 'array',
      required: true,
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        { name: 'productName', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'quantity', type: 'number', required: true, min: 1 },
        { name: 'unitPrice', type: 'number', min: 0, admin: { description: 'Prix unitaire en FCFA au moment de la commande (null = prix sur demande).' } },
        { name: 'priceLabel', type: 'text' },
      ],
    },
    { name: 'totalAmount', type: 'number', min: 0, required: true, admin: { description: 'Total estimé en FCFA.' } },
    { name: 'promoCode', type: 'text', admin: { description: 'Code promo appliqué lors de la commande.' } },
    { name: 'discountAmount', type: 'number', min: 0, defaultValue: 0, admin: { description: 'Montant de la remise en FCFA.' } },
    { name: 'finalAmount', type: 'number', min: 0, admin: { description: 'Total après remise en FCFA.' } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'En attente', value: 'pending' },
        { label: 'Confirmée', value: 'confirmed' },
        { label: 'En préparation', value: 'preparing' },
        { label: 'Livrée', value: 'delivered' },
        { label: 'Annulée', value: 'cancelled' },
      ],
    },
    { name: 'notes', type: 'textarea', label: 'Notes internes' },
  ],
}
