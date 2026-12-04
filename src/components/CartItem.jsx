import { Link } from 'react-router-dom'
import { convertUsdToInr, formatInrAmount } from '../utils/currency.js'
import { DEFAULT_FALLBACK_STOCK } from '../utils/product.js'
import { MinusIcon, PlusIcon, TrashIcon } from './Icons.jsx'
import ProductThumbnail from './ProductThumbnail.jsx'

function CartItem({ item, onUpdateQuantity, onRemove }) {
  const productUrl = `/product/${item.id}`
  const unitPriceInr = convertUsdToInr(item.price) ?? 0
  const lineSubtotalInr = unitPriceInr * item.quantity
  const maxStock = item.stock > 0 ? item.stock : DEFAULT_FALLBACK_STOCK
  const atMaxStock = item.quantity >= maxStock

  return (
    <article className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
      <Link
        to={productUrl}
        aria-label={`View ${item.title}`}
        className="w-full sm:w-28 aspect-square shrink-0 rounded-xl bg-[#FAFAFA] border border-zinc-100 p-3 flex items-center justify-center overflow-hidden hover:border-zinc-300 transition-colors duration-200"
      >
        <ProductThumbnail
          src={item.thumbnail}
          alt={item.title}
          placeholderClassName="w-8 h-8 text-zinc-300"
        />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div className="min-w-0">
            {item.category && (
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-2.5 py-0.5 rounded-full">
                {item.category.replace(/-/g, ' ')}
              </span>
            )}

            <h2 className="mt-2 text-base font-semibold text-[#18181B] leading-snug">
              <Link
                to={productUrl}
                className="hover:text-[#0F766E] transition-colors duration-200"
              >
                {item.title}
              </Link>
            </h2>

            <p className="mt-1 text-xs sm:text-sm text-zinc-500">
              Unit price: {formatInrAmount(unitPriceInr)}
            </p>
          </div>

          <div className="sm:text-right shrink-0">
            <p className="text-xs text-zinc-500">Line Subtotal</p>
            <p className="text-lg font-bold text-[#18181B]">
              {formatInrAmount(lineSubtotalInr)}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-[#FAFAFA]">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1}
                aria-label={`Decrease quantity of ${item.title}`}
                className="w-9 h-9 flex items-center justify-center text-[#18181B] hover:text-[#0F766E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
              >
                <MinusIcon className="w-3.5 h-3.5" />
              </button>

              <span
                aria-live="polite"
                aria-label={`Quantity of ${item.title}`}
                className="w-9 text-center text-sm font-semibold text-[#18181B]"
              >
                {item.quantity}
              </span>

              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                disabled={atMaxStock}
                aria-label={`Increase quantity of ${item.title}`}
                className="w-9 h-9 flex items-center justify-center text-[#18181B] hover:text-[#0F766E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
              >
                <PlusIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-xs text-zinc-500">
              {atMaxStock
                ? `Max stock (${maxStock})`
                : `${maxStock} available`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from cart`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-600 hover:text-red-600 hover:bg-red-50 transition-colors duration-200 cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export default CartItem
