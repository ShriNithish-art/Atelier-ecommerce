import { DEMO_SHIPPING_FEE_INR } from '../context/OrderContext.jsx'
import { convertUsdToInr, formatInrAmount } from '../utils/currency.js'
import ProductThumbnail from './ProductThumbnail.jsx'

function CheckoutSummaryItem({ item }) {
  const unitPriceInr = convertUsdToInr(item.price) ?? 0
  const lineSubtotalInr = unitPriceInr * item.quantity

  return (
    <li className="flex items-start gap-3 py-3">
      <div className="w-14 h-14 shrink-0 rounded-xl bg-[#FAFAFA] border border-zinc-200/80 p-1.5 flex items-center justify-center overflow-hidden">
        <ProductThumbnail
          src={item.thumbnail}
          alt={item.title}
          placeholderClassName="w-5 h-5 text-zinc-300"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs sm:text-sm font-semibold text-[#18181B] line-clamp-2 leading-snug">
          {item.title}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Qty: {item.quantity} &times; {formatInrAmount(unitPriceInr)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-xs sm:text-sm font-semibold text-[#18181B]">
          {formatInrAmount(lineSubtotalInr)}
        </p>
      </div>
    </li>
  )
}

function CheckoutSummary({
  items,
  totalItems,
  subtotalInr,
  totalSavingsInr,
}) {
  const grandTotalInr = subtotalInr + DEMO_SHIPPING_FEE_INR

  return (
    <aside className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 space-y-5 lg:sticky lg:top-24">
      <div className="pb-4 border-b border-zinc-100">
        <h2 className="text-lg font-semibold text-[#18181B]">Order Summary</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {totalItems} {totalItems === 1 ? 'item' : 'items'} in your order
        </p>
      </div>

      <ul className="divide-y divide-zinc-100 max-h-80 overflow-y-auto pr-1">
        {items.map((item) => (
          <CheckoutSummaryItem key={item.id} item={item} />
        ))}
      </ul>

      <dl className="pt-4 border-t border-zinc-100 space-y-3 text-sm">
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
          <dt>Demo Shipping Fee (Simulated)</dt>
          <dd className="font-medium text-[#18181B]">
            {formatInrAmount(DEMO_SHIPPING_FEE_INR)}
          </dd>
        </div>

        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
          <dt className="text-base font-semibold text-[#18181B]">
            Order Total
          </dt>
          <dd className="text-xl font-bold text-[#18181B]">
            {formatInrAmount(grandTotalInr)}
          </dd>
        </div>
      </dl>

      <div className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 p-3 text-[11px] text-zinc-500 leading-relaxed space-y-1">
        <p>
          Fixed {formatInrAmount(DEMO_SHIPPING_FEE_INR)} simulated shipping fee
          for demo checkout only — not a real delivery charge.
        </p>
        <p>
          Prices are converted from DummyJSON USD catalog values for display
          only.
        </p>
      </div>
    </aside>
  )
}

export default CheckoutSummary
