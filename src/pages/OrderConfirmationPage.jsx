import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeftIcon, CheckCircleIcon } from '../components/Icons.jsx'
import ProductThumbnail from '../components/ProductThumbnail.jsx'
import { useOrders } from '../context/OrderContext.jsx'
import { formatInrAmount } from '../utils/currency.js'
import { formatDateInr } from '../utils/product.js'

function ConfirmationLineItem({ item }) {
  return (
    <li className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <Link
          to={`/product/${item.id}`}
          className="w-16 h-16 shrink-0 rounded-xl bg-[#FAFAFA] border border-zinc-200/80 p-2 flex items-center justify-center overflow-hidden hover:border-zinc-300 transition-colors duration-200"
        >
          <ProductThumbnail
            src={item.thumbnail}
            alt={item.title}
            placeholderClassName="w-6 h-6 text-zinc-300"
          />
        </Link>

        <div className="min-w-0">
          {item.category && (
            <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-2 py-0.5 rounded-full">
              {item.category.replace(/-/g, ' ')}
            </span>
          )}
          <h3 className="mt-1 text-sm font-semibold text-[#18181B] leading-snug">
            <Link
              to={`/product/${item.id}`}
              className="hover:text-[#0F766E] transition-colors duration-200"
            >
              {item.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Qty: {item.quantity} &times; {formatInrAmount(item.unitPriceInr)}
          </p>
        </div>
      </div>

      <div className="sm:text-right shrink-0">
        <p className="text-xs text-zinc-500">Line Total</p>
        <p className="text-sm sm:text-base font-bold text-[#18181B]">
          {formatInrAmount(item.lineTotalInr)}
        </p>
      </div>
    </li>
  )
}

function OrderConfirmationPage() {
  const { orderId } = useParams()
  const location = useLocation()
  const { getOrderById } = useOrders()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [orderId])

  const persistedOrder = getOrderById(orderId)
  const stateOrder =
    location.state?.order?.id === orderId ? location.state.order : null
  const order = persistedOrder || stateOrder

  if (!order) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            Order Lookup
          </p>
          <h1 className="mt-3 text-2xl sm:text-3xl font-semibold text-[#18181B]">
            Order not found
          </h1>
          <p className="mt-2 text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
            We couldn&apos;t find an order matching ID &ldquo;{orderId}&rdquo;
            in this browser&apos;s saved order history.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/orders"
              className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200"
            >
              Order History
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium text-[#18181B] hover:bg-zinc-50 transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const { shippingAddress, paymentMethod, pricing } = order

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-2.5 py-0.5 rounded-full">
                Demo Order Confirmation
              </span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">
                Order Placed Successfully
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-zinc-600">
                This is a simulated demo order for assignment demonstration. No
                real payment or physical shipment is processed.
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center shrink-0 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            {order.status}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 p-4">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Order ID
            </dt>
            <dd className="mt-1 font-semibold text-[#18181B] break-all">
              {order.id}
            </dd>
          </div>

          <div className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 p-4">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Placed On
            </dt>
            <dd className="mt-1 font-medium text-[#18181B]">
              {formatDateInr(order.createdAt, {
                dateStyle: 'medium',
                timeStyle: 'short',
              }) ?? 'Date unavailable'}
            </dd>
          </div>

          <div className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 p-4">
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Payment Method
            </dt>
            <dd className="mt-1 font-medium text-[#18181B]">
              {paymentMethod.label}
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="pb-4 border-b border-zinc-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#18181B]">
              Purchased Items ({pricing.totalItems})
            </h2>
          </div>

          <ul className="divide-y divide-zinc-100">
            {order.items.map((item) => (
              <ConfirmationLineItem key={item.id} item={item} />
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#18181B] pb-3 border-b border-zinc-100">
              Delivery Address
            </h2>
            <div className="text-sm text-zinc-700 space-y-1 leading-relaxed">
              <p className="font-semibold text-[#18181B]">
                {shippingAddress.fullName}
              </p>
              <p>{shippingAddress.addressLine1}</p>
              {shippingAddress.addressLine2 && (
                <p>{shippingAddress.addressLine2}</p>
              )}
              <p>
                {shippingAddress.city}, {shippingAddress.state} &mdash;{' '}
                {shippingAddress.pinCode}
              </p>
              <p className="pt-2 text-xs text-zinc-500">
                Phone: {shippingAddress.phone}
              </p>
              <p className="text-xs text-zinc-500">
                Email: {shippingAddress.email}
              </p>
            </div>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#18181B] pb-3 border-b border-zinc-100">
              Payment Summary
            </h2>

            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-zinc-600">
                <dt>Subtotal</dt>
                <dd className="font-medium text-[#18181B]">
                  {formatInrAmount(pricing.subtotalInr)}
                </dd>
              </div>

              {pricing.totalSavingsInr > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <dt>Savings</dt>
                  <dd className="font-medium">
                    -{formatInrAmount(pricing.totalSavingsInr)}
                  </dd>
                </div>
              )}

              <div className="flex items-center justify-between text-zinc-600">
                <dt>Demo Shipping Fee</dt>
                <dd className="font-medium text-[#18181B]">
                  {formatInrAmount(pricing.shippingInr)}
                </dd>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                <dt className="text-base font-semibold text-[#18181B]">
                  Total Paid (Demo)
                </dt>
                <dd className="text-xl font-bold text-[#18181B]">
                  {formatInrAmount(pricing.grandTotalInr)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
        <Link
          to="/orders"
          className="px-6 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200"
        >
          View Order History
        </Link>
        <Link
          to="/"
          className="px-6 py-3 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-[#18181B] hover:bg-zinc-50 transition-colors duration-200"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  )
}

export default OrderConfirmationPage
