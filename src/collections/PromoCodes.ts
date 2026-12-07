import type { CollectionConfig } from 'payload'

export const PromoCodes: CollectionConfig = {
  slug: 'promo-codes',
  labels: { singular: 'Code promo', plural: 'Codes promo' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'discountType', 'discountValue', 'active', 'usedCount', 'expiresAt'],
    group: 'Ventes',
  },
  access: {
    create: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'code', type: 'text', required: true, unique: true, index: true, admin: { description: 'Code saisi par le client (ex. AGRO10).' } },
    {
      name: 'discountType',
      type: 'select',
      required: true,
      defaultValue: 'percent',
      options: [
        { label: 'Pourcentage', value: 'percent' },
        { label: 'Montant fixe (FCFA)', value: 'fixed' },
      ],
    },
    { name: 'discountValue', type: 'number', required: true, min: 0, admin: { description: 'Pourcentage (0-100) ou montant en FCFA.' } },
    { name: 'minOrderAmount', type: 'number', min: 0, admin: { description: 'Montant minimum du panier pour appliquer le code.' } },
    { name: 'maxUses', type: 'number', min: 1, admin: { description: 'Nombre maximal d’utilisations (vide = illimité).' } },
    { name: 'usedCount', type: 'number', defaultValue: 0, min: 0, admin: { readOnly: true } },
    { name: 'expiresAt', type: 'date', admin: { description: 'Date d’expiration du code (vide = sans expiration).' } },
    { name: 'active', type: 'checkbox', defaultValue: true, required: true },
  ],
}
