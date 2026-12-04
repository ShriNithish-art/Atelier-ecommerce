import { Link } from 'react-router-dom'
import {
  calculateOriginalPrice,
  formatInrFromUsd,
} from '../utils/currency.js'
import { CartIcon, TrashIcon } from './Icons.jsx'
import ProductThumbnail from './ProductThumbnail.jsx'

function WishlistItem({
  item,
  cartQuantity = 0,
  feedback = null,
  onMoveToCart,
  onRemove,
}) {
  const productUrl = `/product/${item.id}`
  const isOutOfStock = typeof item.stock !== 'number' || item.stock <= 0
  const discount = Math.round(Number(item.discountPercentage) || 0)
  const showDiscount = discount > 0 && discount < 100
  const formattedPrice = formatInrFromUsd(item.price)
  const originalUsd = calculateOriginalPrice(item.price, item.discountPercentage)
  const formattedOriginal =
    originalUsd !== null ? formatInrFromUsd(originalUsd) : null

  return (
    <article className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-zinc-300 transition-all duration-200 overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-[#FAFAFA] border-b border-zinc-100 p-5 flex items-center justify-center overflow-hidden">
        {showDiscount && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[11px] font-semibold tracking-wide pointer-events-none">
            -{discount}%
          </span>
        )}

        <span
          className={`absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            isOutOfStock
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          }`}
        >
          {isOutOfStock ? 'Out of Stock' : `In Stock (${item.stock})`}
        </span>

        <Link
          to={productUrl}
          aria-label={`View ${item.title}`}
          className="w-full h-full flex items-center justify-center"
        >
          <ProductThumbnail
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
            placeholderClassName="w-10 h-10 text-zinc-300"
          />
        </Link>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {item.category && (
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-2.5 py-0.5 rounded-full">
              {item.category.replace(/-/g, ' ')}
            </span>
          )}

          <h2 className="mt-2.5 text-sm font-semibold text-[#18181B] leading-snug line-clamp-2">
            <Link
              to={productUrl}
              className="hover:text-[#0F766E] transition-colors duration-200"
            >
              {item.title}
            </Link>
          </h2>
        </div>

        <div className="space-y-3">
          <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-[#18181B]">
                {formattedPrice ?? '—'}
              </span>
              {showDiscount && formattedOriginal && (
                <span className="text-xs text-zinc-400 line-through">
                  {formattedOriginal}
                </span>
              )}
            </div>

            {cartQuantity > 0 && (
              <span className="text-[11px] font-medium text-zinc-500">
                {cartQuantity} in cart
              </span>
            )}
          </div>

          {feedback && (
            <p
              role="status"
              aria-live="polite"
              className={`text-xs rounded-xl px-3 py-2 border ${
                feedback.tone === 'warning'
                  ? 'text-amber-800 bg-amber-50 border-amber-200'
                  : 'text-[#0F766E] bg-[#0F766E]/10 border-[#0F766E]/20'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onMoveToCart(item)}
              disabled={isOutOfStock}
              aria-label={
                isOutOfStock
                  ? `${item.title} is out of stock`
                  : `Move ${item.title} to cart`
              }
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors duration-200 ${
                isOutOfStock
                  ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                  : 'bg-[#0F766E] text-white hover:bg-[#115E59] cursor-pointer'
              }`}
            >
              <CartIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{isOutOfStock ? 'Out of Stock' : 'Move to Cart'}</span>
            </button>

            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.title} from wishlist`}
              title="Remove from wishlist"
              className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium text-zinc-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50/70 transition-colors duration-200 cursor-pointer"
            >
              <TrashIcon className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default WishlistItem
