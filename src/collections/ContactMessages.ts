import type { CollectionConfig } from 'payload'
import { notifyContactMessage } from '@/lib/notifications'

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  labels: { singular: 'Message de contact', plural: 'Messages de contact' },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['name', 'email', 'subject', 'status', 'createdAt'],
    group: 'Ventes',
  },
  access: {
    create: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    afterChange: [notifyContactMessage],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'question',
      options: [
        { label: 'Question', value: 'question' },
        { label: 'Demande de devis', value: 'quote' },
        { label: 'Partenariat', value: 'partnership' },
      ],
    },
    { name: 'subject', type: 'text', required: true },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'unread',
      options: [
        { label: 'Non lu', value: 'unread' },
        { label: 'Lu', value: 'read' },
        { label: 'Répondu', value: 'replied' },
      ],
    },
  ],
}
