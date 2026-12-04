import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import { formatInrFromUsd } from '../utils/currency.js'
import { resolveProductThumbnail } from '../utils/product.js'
import { CartIcon, HeartIcon, StarIcon } from './Icons.jsx'
import ProductThumbnail from './ProductThumbnail.jsx'

function ProductCard({ product }) {
  const { addToCart, getItemQuantity } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const [feedback, setFeedback] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const imageSrc = resolveProductThumbnail(product)
  const discount = Math.round(Number(product.discountPercentage) || 0)
  const showDiscount = discount > 0 && discount < 100
  const formattedPrice = formatInrFromUsd(product.price)
  const productUrl = `/product/${product.id}`

  const ratingValue = Number(product.rating)
  const hasRating = Number.isFinite(ratingValue)
  const categoryLabel =
    typeof product.category === 'string' && product.category.trim()
      ? product.category.trim().replace(/-/g, ' ')
      : null

  const stockCount =
    typeof product.stock === 'number' && Number.isFinite(product.stock)
      ? Math.max(0, Math.floor(product.stock))
      : null
  const isOutOfStock =
    (stockCount !== null && stockCount <= 0) ||
    product.availabilityStatus === 'Out of Stock'
  const cartQuantity = getItemQuantity(product.id)
  const atStockLimit = stockCount !== null && cartQuantity >= stockCount
  const savedInWishlist = isInWishlist(product.id)

  function showTemporaryFeedback(text, tone) {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
    }
    setFeedback({ text, tone })
    timerRef.current = window.setTimeout(() => {
      setFeedback(null)
    }, 1800)
  }

  function handleAddToCart() {
    if (isOutOfStock) {
      return
    }
    const result = addToCart(product, 1)
    if (result.ok) {
      showTemporaryFeedback('Added!', 'success')
    } else if (result.status === 'max_reached') {
      showTemporaryFeedback('Max stock in cart', 'limit')
    } else {
      showTemporaryFeedback('Unavailable', 'limit')
    }
  }

  return (
    <article className="group bg-white border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-zinc-300 transition-all duration-200 overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-[#FAFAFA] border-b border-zinc-100 p-5 flex items-center justify-center overflow-hidden">
        {showDiscount && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[11px] font-semibold tracking-wide pointer-events-none">
            -{discount}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            savedInWishlist
              ? `Remove ${product.title} from wishlist`
              : `Add ${product.title} to wishlist`
          }
          aria-pressed={savedInWishlist}
          title={savedInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 border shadow-sm flex items-center justify-center transition-colors duration-200 cursor-pointer ${
            savedInWishlist
              ? 'border-[#0F766E]/40 text-[#0F766E] hover:bg-[#0F766E]/10'
              : 'border-zinc-200 text-zinc-600 hover:text-[#0F766E] hover:border-[#0F766E]/40'
          }`}
        >
          <HeartIcon className="w-4 h-4" filled={savedInWishlist} />
        </button>

        <Link
          to={productUrl}
          aria-label={`View ${product.title || 'product'}`}
          className="w-full h-full flex items-center justify-center"
        >
          <ProductThumbnail
            src={imageSrc}
            alt={product.title || 'Product image'}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            placeholderClassName="w-10 h-10 text-zinc-300"
          />
        </Link>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {categoryLabel && (
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-2.5 py-0.5 rounded-full">
              {categoryLabel}
            </span>
          )}

          <h3 className="mt-2.5 text-sm font-semibold text-[#18181B] leading-snug line-clamp-2">
            <Link
              to={productUrl}
              className="hover:text-[#0F766E] transition-colors duration-200"
            >
              {product.title || 'Untitled Product'}
            </Link>
          </h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
            <span className="text-base font-semibold text-[#18181B]">
              {formattedPrice ?? '—'}
            </span>

            {hasRating && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 bg-zinc-100 px-2 py-1 rounded-lg">
                <StarIcon className="w-3.5 h-3.5 text-amber-500" />
                {ratingValue.toFixed(1)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={productUrl}
              className="px-3 py-2 rounded-xl border border-zinc-200 text-xs font-medium text-[#18181B] text-center hover:bg-zinc-50 hover:border-zinc-300 transition-colors duration-200"
            >
              View Details
            </Link>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label={
                isOutOfStock
                  ? `${product.title} is out of stock`
                  : `Add ${product.title} to cart`
              }
              title={
                isOutOfStock
                  ? 'Out of stock'
                  : atStockLimit
                    ? `Maximum stock (${stockCount}) in cart`
                    : 'Add to Cart'
              }
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors duration-200 ${
                isOutOfStock
                  ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                  : feedback?.tone === 'limit'
                    ? 'bg-amber-600 text-white cursor-pointer'
                    : 'bg-[#0F766E] text-white hover:bg-[#115E59] cursor-pointer'
              }`}
            >
              <CartIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {isOutOfStock
                  ? 'Out of Stock'
                  : feedback
                    ? feedback.text
                    : atStockLimit
                      ? 'Max in Cart'
                      : 'Add to Cart'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
