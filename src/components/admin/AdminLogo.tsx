import Image from 'next/image'

export function AdminLogo() {
  return <div className="wag-admin-logo">
    <Image src="/assets/logo.jpeg" alt="" width={38} height={38} />
    <span><strong>WORLD</strong><small>AGROBUSINESS GLOBAL SARL</small></span>
  </div>
}
