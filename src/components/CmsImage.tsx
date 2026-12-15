import Image from 'next/image'
import type { ImageProps } from 'next/image'

type CmsImageProps = Omit<ImageProps, 'src'> & { src: string }

export function CmsImage({ src, ...props }: CmsImageProps) {
  return <Image src={src} unoptimized={src.startsWith('data:')} {...props} />
}
