const BASE_URL = 'https://dummyjson.com/products'

/**
 * Performs a GET request against the DummyJSON products API and returns parsed JSON.
 * Handles network errors, non-OK HTTP responses, and malformed JSON payloads.
 * @param {string} endpoint - Relative path and query string appended to BASE_URL.
 * @param {AbortSignal} [signal] - Optional AbortSignal for request cancellation.
 * @returns {Promise<any>}
 */
async function fetchJson(endpoint, signal) {
  let response

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, { signal })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error
    }
    throw new Error(
      `Network error while connecting to DummyJSON API: ${error.message || 'Unable to reach server'}`,
    )
  }

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`
    try {
      const errorData = await response.json()
      if (errorData?.message) {
        errorMessage = errorData.message
      }
    } catch {
      // Keep status-based message when error body is not JSON
    }
    throw new Error(errorMessage)
  }

  try {
    return await response.json()
  } catch {
    throw new Error('Invalid JSON response received from DummyJSON API')
  }
}

/**
 * Fetch a paginated list of products.
 * @param {number} [limit=12] - Number of products per request.
 * @param {number} [skip=0] - Number of products to skip.
 * @param {object} [options]
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for cancellation.
 * @returns {Promise<{ products: Array, total: number, skip: number, limit: number }>}
 */
export async function getProducts(limit = 12, skip = 0, options = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  })
  return fetchJson(`?${params.toString()}`, options.signal)
}

/**
 * Fetch a single product by its ID.
 * @param {number|string} id - Product ID.
 * @param {object} [options]
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for cancellation.
 * @returns {Promise<object>}
 */
export async function getProductById(id, options = {}) {
  if (id === undefined || id === null || String(id).trim() === '') {
    throw new Error('A valid product ID is required')
  }

  return fetchJson(`/${encodeURIComponent(id)}`, options.signal)
}

/**
 * Fetch all available product categories.
 * @param {object} [options]
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for cancellation.
 * @returns {Promise<Array<{ slug: string, name: string, url: string }>>}
 */
export async function getCategories(options = {}) {
  return fetchJson('/categories', options.signal)
}

/**
 * Search products by query string.
 * @param {string} query - Search query text.
 * @param {object} [options]
 * @param {number} [options.limit] - Optional page size.
 * @param {number} [options.skip] - Optional number of items to skip.
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for cancellation.
 * @returns {Promise<{ products: Array, total: number, skip: number, limit: number }>}
 */
export async function searchProducts(query, options = {}) {
  if (typeof query !== 'string' || !query.trim()) {
    throw new Error('A non-empty search query is required')
  }

  const params = new URLSearchParams({ q: query.trim() })
  if (options.limit !== undefined) {
    params.set('limit', String(options.limit))
  }
  if (options.skip !== undefined) {
    params.set('skip', String(options.skip))
  }

  return fetchJson(`/search?${params.toString()}`, options.signal)
}

/**
 * Fetch products belonging to a specific category.
 * @param {string} category - Category slug (e.g., "smartphones").
 * @param {object} [options]
 * @param {number} [options.limit] - Optional page size.
 * @param {number} [options.skip] - Optional number of items to skip.
 * @param {AbortSignal} [options.signal] - Optional AbortSignal for cancellation.
 * @returns {Promise<{ products: Array, total: number, skip: number, limit: number }>}
 */
export async function getProductsByCategory(category, options = {}) {
  if (typeof category !== 'string' || !category.trim()) {
    throw new Error('A valid category slug is required')
  }

  const params = new URLSearchParams()
  if (options.limit !== undefined) {
    params.set('limit', String(options.limit))
  }
  if (options.skip !== undefined) {
    params.set('skip', String(options.skip))
  }

  const queryString = params.toString()
  return fetchJson(
    `/category/${encodeURIComponent(category.trim())}${queryString ? `?${queryString}` : ''}`,
    options.signal,
  )
}
