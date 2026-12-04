import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatInrAmount } from '../utils/currency.js'

function CartSummary({
  totalItems,
  subtotalInr,
  totalSavingsInr,
  onClearCart,
}) {
  const [confirmClear, setConfirmClear] = useState(false)

  function handleConfirmClear() {
    onClearCart()
    setConfirmClear(false)
  }

  return (
    <aside className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 space-y-5 lg:sticky lg:top-24">
      <div className="pb-4 border-b border-zinc-100">
        <h2 className="text-lg font-semibold text-[#18181B]">Order Summary</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {totalItems} {totalItems === 1 ? 'item' : 'items'} selected
        </p>
      </div>

      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-zinc-600">
          <dt>Subtotal</dt>
          <dd className="font-medium text-[#18181B]">
            {formatInrAmount(subtotalInr)}
          </dd>
        </div>

        {totalSavingsInr > 0 && (
          <div className="flex items-center justify-between text-emerald-700">
            <dt>Total Savings</dt>
            <dd className="font-medium">-{formatInrAmount(totalSavingsInr)}</dd>
          </div>
        )}

        <div className="flex items-center justify-between text-zinc-600">
          <dt>Shipping</dt>
          <dd className="text-xs text-zinc-500">Calculated during checkout</dd>
        </div>

        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
          <dt className="text-base font-semibold text-[#18181B]">Total</dt>
          <dd className="text-xl font-bold text-[#18181B]">
            {formatInrAmount(subtotalInr)}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] text-zinc-500 leading-relaxed">
        Prices are converted from DummyJSON USD catalog values for display only.
      </p>

      <div className="space-y-3 pt-1">
        {totalItems > 0 ? (
          <Link
            to="/checkout"
            className="block w-full text-center px-5 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-semibold shadow-sm hover:bg-[#115E59] transition-colors duration-200"
          >
            Proceed to Checkout
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="w-full px-5 py-3 rounded-xl bg-zinc-200 text-zinc-500 text-sm font-semibold cursor-not-allowed"
          >
            Proceed to Checkout
          </button>
        )}

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium text-zinc-600 hover:border-red-200 hover:text-red-600 hover:bg-red-50/60 transition-colors duration-200 cursor-pointer"
          >
            Clear Cart
          </button>
        ) : (
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-3 space-y-2.5">
            <p className="text-xs font-medium text-red-700 text-center">
              Remove all items from your cart?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleConfirmClear}
                className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors duration-200 cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 rounded-lg bg-white border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

export default CartSummary
