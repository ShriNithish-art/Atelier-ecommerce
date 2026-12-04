import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ReceiptIcon,
} from '../components/Icons.jsx'
import ProductThumbnail from '../components/ProductThumbnail.jsx'
import { useOrders } from '../context/OrderContext.jsx'
import { formatInrAmount } from '../utils/currency.js'
import { formatDateInr } from '../utils/product.js'

function OrderThumbnail({ item }) {
  return (
    <div
      title={item.title}
      className="w-12 h-12 rounded-xl bg-[#FAFAFA] border border-zinc-200/80 p-1.5 flex items-center justify-center overflow-hidden shrink-0"
    >
      <ProductThumbnail
        src={item.thumbnail}
        alt={item.title}
        placeholderClassName="w-5 h-5 text-zinc-300"
      />
    </div>
  )
}

function OrdersPage() {
  const { orders, clearOrders } = useOrders()
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearError, setClearError] = useState(null)

  function handleConfirmClear() {
    const result = clearOrders()
    if (!result.ok) {
      setClearError(result.message)
      return
    }
    setClearError(null)
    setConfirmClear(false)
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
            <span>Back to Shop</span>
          </Link>
          <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">
            Order History
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-zinc-500">
            Demo orders saved locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-zinc-500">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>

          {orders.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-3.5 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-600 hover:border-red-200 hover:text-red-600 hover:bg-red-50/70 transition-colors duration-200 cursor-pointer"
            >
              Clear Order History
            </button>
          )}
        </div>
      </div>

      {confirmClear && orders.length > 0 && (
        <div className="bg-red-50/80 border border-red-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-red-800">
            Permanently delete all {orders.length} saved demo{' '}
            {orders.length === 1 ? 'order' : 'orders'}?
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

      {clearError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-red-700"
        >
          {clearError}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-16 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
            <ReceiptIcon className="w-8 h-8" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-[#18181B]">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            When you place a demo order through checkout, it will appear here
            for easy tracking and receipt review.
          </p>
          <div className="mt-8">
            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const visibleItems = order.items.slice(0, 4)
            const extraCount = order.items.length - visibleItems.length

            return (
              <article
                key={order.id}
                className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-zinc-300 transition-all duration-200 p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-sm sm:text-base font-bold text-[#18181B]">
                        {order.id}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      Placed on{' '}
                      {formatDateInr(order.createdAt, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }) ?? 'Date unavailable'}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-zinc-500">Order Total</p>
                    <p className="text-lg font-bold text-[#18181B]">
                      {formatInrAmount(order.pricing.grandTotalInr)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-5 flex items-center gap-2 overflow-x-auto">
                    {visibleItems.map((item) => (
                      <OrderThumbnail key={item.id} item={item} />
                    ))}
                    {extraCount > 0 && (
                      <span className="w-12 h-12 rounded-xl bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-600 flex items-center justify-center shrink-0">
                        +{extraCount}
                      </span>
                    )}
                  </div>

                  <div className="md:col-span-4 text-xs text-zinc-600 space-y-1">
                    <p>
                      <span className="font-semibold text-[#18181B]">
                        Items:
                      </span>{' '}
                      {order.pricing.totalItems}{' '}
                      {order.pricing.totalItems === 1 ? 'unit' : 'units'}
                    </p>
                    <p>
                      <span className="font-semibold text-[#18181B]">
                        Payment:
                      </span>{' '}
                      {order.paymentMethod.label}
                    </p>
                    <p className="truncate">
                      <span className="font-semibold text-[#18181B]">
                        Ship to:
                      </span>{' '}
                      {order.shippingAddress.fullName} &bull;{' '}
                      {order.shippingAddress.city},{' '}
                      {order.shippingAddress.state}
                    </p>
                  </div>

                  <div className="md:col-span-3 flex md:justify-end">
                    <Link
                      to={`/order-confirmation/${order.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#115E59] transition-colors duration-200"
                    >
                      <span>View Details</span>
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default OrdersPage
