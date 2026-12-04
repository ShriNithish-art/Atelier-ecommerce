export const DEFAULT_FALLBACK_STOCK = 99

/**
 * Resolves available integer stock for a product, respecting "Out of Stock" status
 * and falling back to DEFAULT_FALLBACK_STOCK when stock is omitted.
 * @param {object} product
 * @returns {number}
 */
export function resolveProductStock(product) {
  if (!product || typeof product !== 'object') {
    return 0
  }
  if (product.availabilityStatus === 'Out of Stock') {
    return 0
  }
  if (typeof product.stock === 'number' && Number.isFinite(product.stock)) {
    return Math.max(0, Math.floor(product.stock))
  }
  return DEFAULT_FALLBACK_STOCK
}

/**
 * Resolves the best available thumbnail URL for a product.
 * @param {object} product
 * @returns {string}
 */
export function resolveProductThumbnail(product) {
  if (!product || typeof product !== 'object') {
    return ''
  }
  if (typeof product.thumbnail === 'string' && product.thumbnail.trim()) {
    return product.thumbnail
  }
  if (
    Array.isArray(product.images) &&
    typeof product.images[0] === 'string' &&
    product.images[0].trim()
  ) {
    return product.images[0]
  }
  return ''
}

/**
 * Formats a date string or timestamp using the en-IN locale.
 * Returns null if the input is missing or invalid.
 * @param {string|number|Date} dateValue
 * @param {Intl.DateTimeFormatOptions} [options={ dateStyle: 'medium' }]
 * @returns {string|null}
 */
export function formatDateInr(dateValue, options = { dateStyle: 'medium' }) {
  if (!dateValue) {
    return null
  }
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }
  return new Intl.DateTimeFormat('en-IN', options).format(parsed)
}
