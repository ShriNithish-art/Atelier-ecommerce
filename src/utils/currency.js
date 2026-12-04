export const USD_TO_INR_RATE = 85

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Converts a DummyJSON USD catalog value to an integer INR display amount.
 * Display conversion only; not actual Indian retail pricing.
 * @param {number|string} usdPrice
 * @returns {number|null}
 */
export function convertUsdToInr(usdPrice) {
  const numeric = Number(usdPrice)
  if (!Number.isFinite(numeric) || numeric < 0) {
    return null
  }
  return Math.round(numeric * USD_TO_INR_RATE)
}

/**
 * Formats an already-converted INR amount.
 * @param {number|string} inrAmount
 * @returns {string|null}
 */
export function formatInrAmount(inrAmount) {
  const numeric = Number(inrAmount)
  if (!Number.isFinite(numeric) || numeric < 0) {
    return null
  }
  return inrFormatter.format(Math.round(numeric))
}

/**
 * Converts a DummyJSON USD catalog value to an approximate INR display value.
 * Display conversion only; not actual Indian retail pricing.
 * @param {number|string} usdPrice
 * @returns {string|null}
 */
export function formatInrFromUsd(usdPrice) {
  const inrAmount = convertUsdToInr(usdPrice)
  return inrAmount === null ? null : inrFormatter.format(inrAmount)
}

/**
 * Formats a raw DummyJSON USD catalog price.
 * @param {number|string} usdPrice
 * @returns {string|null}
 */
export function formatUsd(usdPrice) {
  const numeric = Number(usdPrice)
  if (!Number.isFinite(numeric) || numeric < 0) {
    return null
  }
  return usdFormatter.format(numeric)
}

/**
 * Calculates the original pre-discount price from a discounted price and discount percentage.
 * @param {number|string} discountedPrice
 * @param {number|string} discountPercentage
 * @returns {number|null}
 */
export function calculateOriginalPrice(discountedPrice, discountPercentage) {
  const price = Number(discountedPrice)
  const discount = Number(discountPercentage)

  if (
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(discount) ||
    discount <= 0 ||
    discount >= 100
  ) {
    return null
  }

  return price / (1 - discount / 100)
}
