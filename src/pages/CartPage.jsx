import { Link } from 'react-router-dom'
import CartItem from '../components/CartItem.jsx'
import CartSummary from '../components/CartSummary.jsx'
import { ArrowLeftIcon, ShoppingBagIcon } from '../components/Icons.jsx'
import { useCart } from '../context/CartContext.jsx'

function CartPage() {
  const {
    items,
    totalItems,
    subtotalInr,
    totalSavingsInr,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart()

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
            Shopping Cart
          </h1>
        </div>

        <p className="text-sm font-medium text-zinc-500">
          {totalItems} {totalItems === 1 ? 'item' : 'items'} in cart
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-16 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
            <ShoppingBagIcon className="w-8 h-8" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-[#18181B]">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            Looks like you haven&apos;t added anything to your cart yet. Browse
            our curated catalog to find everyday essentials.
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </div>

          <div className="lg:col-span-4">
            <CartSummary
              totalItems={totalItems}
              subtotalInr={subtotalInr}
              totalSavingsInr={totalSavingsInr}
              onClearCart={clearCart}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export default CartPage
