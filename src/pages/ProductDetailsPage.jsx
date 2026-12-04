import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById, getProductsByCategory } from '../api/products.js'
import {
  ArrowLeftIcon,
  CartIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  StarIcon,
} from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductDetailsSkeleton from '../components/ProductDetailsSkeleton.jsx'
import ProductGallery from '../components/ProductGallery.jsx'
import ProductReviews from '../components/ProductReviews.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import {
  calculateOriginalPrice,
  formatInrFromUsd,
  formatUsd,
} from '../utils/currency.js'

function ProductDetailsPage() {
  const { id } = useParams()
  const { addToCart, getItemQuantity } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  const [quantity, setQuantity] = useState(1)
  const [uiNotice, setUiNotice] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [relatedLoading, setRelatedLoading] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchProductDetails() {
      setLoading(true)
      setError(null)
      setProduct(null)
      setRelatedProducts([])
      setQuantity(1)
      setUiNotice(null)

      try {
        const data = await getProductById(id, { signal: controller.signal })
        if (!data || typeof data !== 'object' || !data.id) {
          throw new Error('Product details are unavailable.')
        }
        setProduct(data)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load product details.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProductDetails()

    return () => {
      controller.abort()
    }
  }, [id, retryCount])

  useEffect(() => {
    if (!product?.id || !product?.category) {
      return undefined
    }

    const controller = new AbortController()

    async function fetchRelatedProducts() {
      setRelatedLoading(true)
      try {
        const data = await getProductsByCategory(product.category, {
          limit: 8,
          signal: controller.signal,
        })
        const items = Array.isArray(data?.products) ? data.products : []
        const filtered = items
          .filter((item) => item.id !== product.id)
          .slice(0, 4)
        setRelatedProducts(filtered)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setRelatedProducts([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setRelatedLoading(false)
        }
      }
    }

    fetchRelatedProducts()

    return () => {
      controller.abort()
    }
  }, [product?.id, product?.category])

  function handleRetry() {
    setRetryCount((prev) => prev + 1)
  }

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <ProductDetailsSkeleton />
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div
          role="alert"
          className="bg-white border border-red-200 rounded-2xl shadow-sm p-8 sm:p-12 text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
            Product Unavailable
          </p>
          <h1 className="mt-3 text-2xl sm:text-3xl font-semibold text-[#18181B]">
            Could not load this product
          </h1>
          <p className="mt-2 text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
            {error || 'The requested product could not be found.'}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200 cursor-pointer"
            >
              Retry
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium text-[#18181B] hover:bg-zinc-50 transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Back to Shop</span>
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const formattedPriceInr = formatInrFromUsd(product.price)
  const rawUsdPrice = formatUsd(product.price)
  const originalUsdPrice = calculateOriginalPrice(
    product.price,
    product.discountPercentage,
  )
  const formattedOriginalInr =
    originalUsdPrice !== null ? formatInrFromUsd(originalUsdPrice) : null
  const discountRounded = Math.round(Number(product.discountPercentage) || 0)
  const showDiscount = discountRounded > 0 && discountRounded < 100

  const ratingValue = Number(product.rating)
  const hasRating = Number.isFinite(ratingValue)

  const stockCount =
    typeof product.stock === 'number' && Number.isFinite(product.stock)
      ? Math.max(0, Math.floor(product.stock))
      : 0
  const isOutOfStock =
    stockCount <= 0 || product.availabilityStatus === 'Out of Stock'
  const existingCartQty = getItemQuantity(product.id)
  const remainingStock = Math.max(0, stockCount - existingCartQty)
  const maxSelectableQty = Math.max(1, remainingStock)
  const effectiveQty = isOutOfStock ? 0 : Math.min(quantity, maxSelectableQty)
  const savedInWishlist = isInWishlist(product.id)

  const categoryLabel = product.category
    ? String(product.category).replace(/-/g, ' ')
    : null

  const detailSpecs = [
    { label: 'SKU', value: product.sku },
    { label: 'Warranty', value: product.warrantyInformation },
    { label: 'Shipping', value: product.shippingInformation },
    { label: 'Return Policy', value: product.returnPolicy },
  ].filter((item) => typeof item.value === 'string' && item.value.trim() !== '')

  const tags = Array.isArray(product.tags)
    ? product.tags.filter((tag) => typeof tag === 'string' && tag.trim() !== '')
    : []

  function handleDecreaseQty() {
    setQuantity((prev) => Math.max(1, Math.min(prev, maxSelectableQty) - 1))
  }

  function handleIncreaseQty() {
    setQuantity((prev) => Math.min(maxSelectableQty, prev + 1))
  }

  function handleAddToCartClick() {
    if (isOutOfStock) {
      return
    }
    const result = addToCart(product, effectiveQty)
    setUiNotice({
      text: result.message,
      tone: result.ok ? 'success' : 'warning',
      actionTo: result.ok ? '/cart' : null,
      actionLabel: result.ok ? 'View Cart' : null,
    })
    if (result.ok) {
      const nextRemaining = Math.max(0, stockCount - result.quantity)
      setQuantity((prev) => Math.min(prev, Math.max(1, nextRemaining)))
    }
  }

  function handleWishlistClick() {
    const result = toggleWishlist(product)
    setUiNotice({
      text: result.message,
      tone: result.ok ? 'info' : 'warning',
      actionTo: result.ok ? '/wishlist' : null,
      actionLabel: result.ok ? 'View Wishlist' : null,
    })
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#0F766E] transition-colors duration-200"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Shop</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <ProductGallery
            images={product.images}
            thumbnail={product.thumbnail}
            title={product.title}
          />
        </div>

        <div className="lg:col-span-6 bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {categoryLabel && (
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-3 py-1 rounded-full">
                {categoryLabel}
              </span>
            )}

            {product.brand && (
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 bg-zinc-100 px-3 py-1 rounded-full">
                {product.brand}
              </span>
            )}

            <span
              className={`inline-block text-[11px] font-semibold px-3 py-1 rounded-full ${
                isOutOfStock
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {isOutOfStock
                ? 'Out of Stock'
                : `${product.availabilityStatus || 'In Stock'} (${stockCount} available)`}
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B] leading-snug">
              {product.title}
            </h1>

            {hasRating && (
              <div className="mt-3 flex items-center gap-3 text-sm text-zinc-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#18181B] bg-zinc-100 px-2.5 py-1 rounded-lg text-xs">
                  <StarIcon className="w-3.5 h-3.5 text-amber-500" />
                  {ratingValue.toFixed(1)}
                </span>
                {Array.isArray(product.reviews) && (
                  <span className="text-xs text-zinc-500">
                    {product.reviews.length}{' '}
                    {product.reviews.length === 1 ? 'review' : 'reviews'}
                  </span>
                )}
              </div>
            )}
          </div>

          {formattedPriceInr && (
            <div className="pt-4 border-t border-zinc-100 space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-bold text-[#18181B]">
                  {formattedPriceInr}
                </span>

                {showDiscount && formattedOriginalInr && (
                  <>
                    <span className="text-base text-zinc-400 line-through">
                      {formattedOriginalInr}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#18181B] text-white text-xs font-semibold">
                      -{discountRounded}% OFF
                    </span>
                  </>
                )}
              </div>

              {rawUsdPrice && (
                <p className="text-[11px] text-zinc-500">
                  Converted display price from DummyJSON USD catalog value (
                  {rawUsdPrice}); not an actual Indian retail price.
                </p>
              )}
            </div>
          )}

          {product.description && (
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="pt-4 border-t border-zinc-100 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Quantity
              </span>

              <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-[#FAFAFA]">
                <button
                  type="button"
                  onClick={handleDecreaseQty}
                  disabled={isOutOfStock || remainingStock === 0 || effectiveQty <= 1}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#18181B] hover:text-[#0F766E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
                >
                  <MinusIcon className="w-4 h-4" />
                </button>

                <span
                  aria-live="polite"
                  className="w-10 text-center text-sm font-semibold text-[#18181B]"
                >
                  {effectiveQty}
                </span>

                <button
                  type="button"
                  onClick={handleIncreaseQty}
                  disabled={
                    isOutOfStock ||
                    remainingStock === 0 ||
                    effectiveQty >= maxSelectableQty
                  }
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#18181B] hover:text-[#0F766E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>
              </div>

              {existingCartQty > 0 && (
                <span className="text-xs font-medium text-zinc-500">
                  {existingCartQty} in cart
                  {remainingStock > 0
                    ? ` (${remainingStock} more available)`
                    : ' (max stock reached)'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCartClick}
                disabled={isOutOfStock}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-semibold shadow-sm hover:bg-[#115E59] disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
              >
                <CartIcon className="w-4 h-4" />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                onClick={handleWishlistClick}
                aria-pressed={savedInWishlist}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                  savedInWishlist
                    ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] hover:bg-[#0F766E]/15'
                    : 'border-zinc-200 bg-white text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E]'
                }`}
              >
                <HeartIcon className="w-4 h-4" filled={savedInWishlist} />
                <span>
                  {savedInWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}
                </span>
              </button>
            </div>

            {uiNotice && (
              <div
                role="status"
                aria-live="polite"
                className={`flex flex-wrap items-center justify-between gap-2 text-xs rounded-xl px-3.5 py-2.5 border ${
                  uiNotice.tone === 'warning'
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-[#0F766E] bg-[#0F766E]/10 border-[#0F766E]/20'
                }`}
              >
                <span>{uiNotice.text}</span>
                {uiNotice.actionTo && (
                  <Link
                    to={uiNotice.actionTo}
                    className="font-semibold underline underline-offset-2 hover:text-[#115E59]"
                  >
                    {uiNotice.actionLabel}
                  </Link>
                )}
              </div>
            )}
          </div>

          {detailSpecs.length > 0 && (
            <dl className="pt-4 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {detailSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 px-4 py-3"
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    {spec.label}
                  </dt>
                  <dd className="mt-1 text-xs sm:text-sm font-medium text-[#18181B]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {tags.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-zinc-500 mr-1">
                Tags:
              </span>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200/70"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <ProductReviews reviews={product.reviews} />

      {(relatedLoading || relatedProducts.length > 0) && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#18181B]">
                Related Products
              </h2>
              {categoryLabel && (
                <p className="mt-1 text-xs sm:text-sm text-zinc-500 capitalize">
                  More from {categoryLabel}
                </p>
              )}
            </div>
          </div>

          {relatedLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white border border-zinc-200/80 rounded-2xl h-80 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          )}
        </section>
      )}
    </section>
  )
}

export default ProductDetailsPage
