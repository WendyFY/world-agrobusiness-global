import { Headset, MapPin, ShieldCheck, Truck } from 'lucide-react'

const items = [
  { icon: Truck, label: 'Livraison', sub: 'Yaoundé & région' },
  { icon: ShieldCheck, label: 'Matériel vérifié', sub: 'Conseil avant achat' },
  { icon: Headset, label: 'Support WhatsApp', sub: 'Réponse rapide' },
  { icon: MapPin, label: 'Showroom', sub: 'Biyem-Assi, Yaoundé' },
]

export function TrustBar() {
  return (
    <div className="trust-bar">
      <div className="trust-bar-inner">
        {items.map(({ icon: Icon, label, sub }) => (
          <span className="trust-item" key={label}>
            <Icon size={20} />
            <span>{label}<small>{sub}</small></span>
          </span>
        ))}
      </div>
    </div>
  )
}
