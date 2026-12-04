import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon, HeartIcon } from '../components/Icons.jsx'
import WishlistItem from '../components/WishlistItem.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'

function WishlistPage() {
  const { items, totalItems, removeFromWishlist, clearWishlist } = useWishlist()
  const { addToCart, getItemQuantity } = useCart()

  const [pageNotice, setPageNotice] = useState(null)
  const [itemFeedbackById, setItemFeedbackById] = useState({})
  const [confirmClear, setConfirmClear] = useState(false)

  function handleMoveToCart(item) {
    if (typeof item.stock !== 'number' || item.stock <= 0) {
      const message = `"${item.title}" is out of stock and cannot be moved to cart.`
      setItemFeedbackById((prev) => ({
        ...prev,
        [item.id]: { tone: 'warning', text: message },
      }))
      setPageNotice({ tone: 'warning', text: message, showCartLink: false })
      return
    }

    const previousQty = getItemQuantity(item.id)
    const result = addToCart(item, 1)
    const nextQty =
      typeof result?.quantity === 'number' ? result.quantity : previousQty
    const didIncrease = Boolean(result?.ok) && nextQty > previousQty

    if (didIncrease) {
      removeFromWishlist(item.id)
      setItemFeedbackById((prev) => {
        const next = { ...prev }
        delete next[item.id]
        return next
      })
      setPageNotice({
        tone: 'success',
        text: `Moved "${item.title}" to your cart (${nextQty} in cart).`,
        showCartLink: true,
      })
      return
    }

    const warningMessage =
      result?.message ||
      `Could not move "${item.title}" to cart. It remains in your wishlist.`
    setItemFeedbackById((prev) => ({
      ...prev,
      [item.id]: { tone: 'warning', text: warningMessage },
    }))
    setPageNotice({
      tone: 'warning',
      text: warningMessage,
      showCartLink: previousQty > 0,
    })
  }

  function handleRemoveItem(productId) {
    const result = removeFromWishlist(productId)
    setItemFeedbackById((prev) => {
      const next = { ...prev }
      delete next[productId]
      return next
    })
    if (result.ok) {
      setPageNotice({
        tone: 'info',
        text: result.message,
        showCartLink: false,
      })
    }
  }

  function handleConfirmClear() {
    clearWishlist()
    setConfirmClear(false)
    setItemFeedbackById({})
    setPageNotice({
      tone: 'info',
      text: 'Cleared all items from your wishlist.',
      showCartLink: false,
    })
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#0F766E] transition-colors duration-200"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">
            My Wishlist
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-zinc-500">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} saved
          </p>

          {items.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-3.5 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-600 hover:border-red-200 hover:text-red-600 hover:bg-red-50/70 transition-colors duration-200 cursor-pointer"
            >
              Clear Wishlist
            </button>
          )}
        </div>
      </div>

      {confirmClear && items.length > 0 && (
        <div className="bg-red-50/80 border border-red-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-red-800">
            Remove all {totalItems} saved {totalItems === 1 ? 'item' : 'items'}{' '}
            from your wishlist?
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmClear}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors duration-200 cursor-pointer"
            >
              Confirm Clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-4 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors duration-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {pageNotice && (
        <div
          role="status"
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs sm:text-sm border ${
            pageNotice.tone === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-[#0F766E]/10 border-[#0F766E]/20 text-[#0F766E]'
          }`}
        >
          <span>{pageNotice.text}</span>
          {pageNotice.showCartLink && (
            <Link
              to="/cart"
              className="font-semibold underline underline-offset-2 hover:text-[#115E59]"
            >
              View Cart
            </Link>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-16 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
            <HeartIcon className="w-8 h-8" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-[#18181B]">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            Save products you love while browsing so you can revisit them or
            move them to your cart anytime.
          </p>
          <div className="mt-8">
            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <WishlistItem
              key={item.id}
              item={item}
              cartQuantity={getItemQuantity(item.id)}
              feedback={itemFeedbackById[item.id] ?? null}
              onMoveToCart={handleMoveToCart}
              onRemove={handleRemoveItem}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default WishlistPage
