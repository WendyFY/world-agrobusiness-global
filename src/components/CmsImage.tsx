'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

type CmsImageProps = Omit<ImageProps, 'src'> & { src: string }

export function CmsImage({ src, alt, className, style, fill, onLoad, ...props }: CmsImageProps) {
  const [loaded, setLoaded] = useState(false)
  return (
    <span className={`cms-image${fill ? ' cms-image-fill' : ''}`}>
      {!loaded ? <span className="cms-image-skeleton" aria-hidden="true" /> : null}
      <Image
        src={src}
        alt={alt}
        fill={fill}
        unoptimized={src.startsWith('data:')}
        className={className}
        style={{
          ...style,
          ...(fill ? {} : { position: 'relative' as const, zIndex: 1 }),
          opacity: loaded ? 1 : 0,
          transition: 'opacity .35s ease',
        }}
        onLoad={(event) => {
          setLoaded(true)
          onLoad?.(event)
        }}
        {...props}
      />
    </span>
  )
}
