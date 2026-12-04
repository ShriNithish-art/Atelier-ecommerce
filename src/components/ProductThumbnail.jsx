import { useEffect, useState } from 'react'
import { ImagePlaceholderIcon } from './Icons.jsx'

function ProductThumbnail({
  src,
  alt = 'Product image',
  className = 'w-full h-full object-contain',
  placeholderClassName = 'w-8 h-8 text-zinc-300',
  loading = 'lazy',
}) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [src])

  const trimmedSrc = typeof src === 'string' ? src.trim() : ''

  if (!trimmedSrc || hasError) {
    return <ImagePlaceholderIcon className={placeholderClassName} />
  }

  return (
    <img
      src={trimmedSrc}
      alt={alt}
      loading={loading}
      onError={() => setHasError(true)}
      className={className}
    />
  )
}

export default ProductThumbnail
