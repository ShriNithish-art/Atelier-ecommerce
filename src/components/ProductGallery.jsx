import { useEffect, useMemo, useState } from 'react'
import { ImagePlaceholderIcon } from './Icons.jsx'

function ProductGallery({ images, thumbnail, title }) {
  const galleryImages = useMemo(() => {
    const valid = []
    if (Array.isArray(images)) {
      for (const src of images) {
        if (typeof src === 'string' && src.trim() && !valid.includes(src)) {
          valid.push(src)
        }
      }
    }
    if (
      valid.length === 0 &&
      typeof thumbnail === 'string' &&
      thumbnail.trim()
    ) {
      valid.push(thumbnail)
    }
    return valid
  }, [images, thumbnail])

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [brokenIndices, setBrokenIndices] = useState(() => new Set())

  useEffect(() => {
    setSelectedIndex(0)
    setBrokenIndices(new Set())
  }, [galleryImages])

  const activeSrc = galleryImages[selectedIndex]
  const isActiveBroken = !activeSrc || brokenIndices.has(selectedIndex)

  function handleImageError(index) {
    setBrokenIndices((prev) => {
      const next = new Set(prev)
      next.add(index)
      return next
    })
  }

  return (
    <div className="space-y-4">
      <div className="aspect-square bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-8 flex items-center justify-center overflow-hidden">
        {isActiveBroken ? (
          <div className="flex flex-col items-center justify-center text-zinc-400 text-center px-4">
            <ImagePlaceholderIcon className="w-12 h-12" />
            <p className="mt-2 text-xs font-medium text-zinc-500">
              Product image unavailable
            </p>
          </div>
        ) : (
          <img
            src={activeSrc}
            alt={title || 'Product image'}
            onError={() => handleImageError(selectedIndex)}
            className="w-full h-full object-contain transition-opacity duration-200"
          />
        )}
      </div>

      {galleryImages.length > 0 && (
        <div
          className="flex items-center gap-3 overflow-x-auto pb-1"
          role="list"
          aria-label="Product image thumbnails"
        >
          {galleryImages.map((src, index) => {
            const isSelected = index === selectedIndex
            const isBroken = brokenIndices.has(index)

            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View product image ${index + 1}`}
                aria-pressed={isSelected}
                className={`shrink-0 w-20 h-20 rounded-xl bg-white p-2 flex items-center justify-center overflow-hidden border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#0F766E] ring-2 ring-[#0F766E]/20 shadow-sm'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {isBroken ? (
                  <ImagePlaceholderIcon className="w-6 h-6 text-zinc-300" />
                ) : (
                  <img
                    src={src}
                    alt={`${title || 'Product'} thumbnail ${index + 1}`}
                    onError={() => handleImageError(index)}
                    className="w-full h-full object-contain"
                  />
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ProductGallery
