import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  resolveProductStock,
  resolveProductThumbnail,
} from '../utils/product.js'

const WISHLIST_STORAGE_KEY = 'atelier_wishlist_v1'

const WishlistContext = createContext(null)

function normalizeWishlistSnapshot(product) {
  const price = Number(product.price)
  const discount = Number(product.discountPercentage)
  const stock = resolveProductStock(product)
  const thumbnail = resolveProductThumbnail(product)

  return {
    id: product.id,
    title:
      typeof product.title === 'string' && product.title.trim()
        ? product.title.trim()
        : 'Untitled Product',
    price,
    discountPercentage:
      Number.isFinite(discount) && discount >= 0 && discount < 100
        ? discount
        : 0,
    thumbnail,
    category:
      typeof product.category === 'string' ? product.category.trim() : '',
    stock,
  }
}

function isValidProductInput(product) {
  if (!product || typeof product !== 'object') {
    return false
  }
  const { id, price } = product
  if ((typeof id !== 'number' && typeof id !== 'string') || id === '') {
    return false
  }
  const numericPrice = Number(price)
  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    return false
  }
  return true
}

function sanitizeStoredWishlist(parsed) {
  if (!Array.isArray(parsed)) {
    return []
  }

  const seenIds = new Set()
  const validItems = []

  for (const entry of parsed) {
    if (!isValidProductInput(entry) || seenIds.has(entry.id)) {
      continue
    }
    seenIds.add(entry.id)
    validItems.push(normalizeWishlistSnapshot(entry))
  }

  return validItems
}

function loadWishlistFromStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return []
  }

  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return sanitizeStoredWishlist(parsed)
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(loadWishlistFromStorage)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) {
      return
    }
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota or private-browsing write errors
    }
  }, [items])

  const isInWishlist = useCallback(
    (productId) => items.some((item) => item.id === productId),
    [items],
  )

  const addToWishlist = useCallback(
    (product) => {
      if (!isValidProductInput(product)) {
        return {
          ok: false,
          status: 'rejected',
          message: 'Invalid product cannot be added to wishlist.',
        }
      }

      if (items.some((item) => item.id === product.id)) {
        return {
          ok: true,
          status: 'already_exists',
          message: `"${product.title || 'Product'}" is already in your wishlist.`,
        }
      }

      const snapshot = normalizeWishlistSnapshot(product)
      setItems((prev) => {
        if (prev.some((item) => item.id === snapshot.id)) {
          return prev
        }
        return [...prev, snapshot]
      })

      return {
        ok: true,
        status: 'added',
        message: `Saved "${snapshot.title}" to your wishlist.`,
      }
    },
    [items],
  )

  const removeFromWishlist = useCallback(
    (productId) => {
      const existing = items.find((item) => item.id === productId)
      if (!existing) {
        return {
          ok: false,
          status: 'not_found',
          message: 'Product was not found in your wishlist.',
        }
      }

      setItems((prev) => prev.filter((item) => item.id !== productId))

      return {
        ok: true,
        status: 'removed',
        message: `Removed "${existing.title}" from your wishlist.`,
      }
    },
    [items],
  )

  const toggleWishlist = useCallback(
    (product) => {
      if (!isValidProductInput(product)) {
        return {
          ok: false,
          status: 'rejected',
          inWishlist: false,
          message: 'Invalid product cannot be saved to wishlist.',
        }
      }

      if (items.some((item) => item.id === product.id)) {
        const result = removeFromWishlist(product.id)
        return {
          ...result,
          inWishlist: false,
        }
      }

      const result = addToWishlist(product)
      return {
        ...result,
        inWishlist: result.ok,
      }
    },
    [items, addToWishlist, removeFromWishlist],
  )

  const clearWishlist = useCallback(() => {
    setItems([])
  }, [])

  const value = useMemo(
    () => ({
      items,
      totalItems: items.length,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    }),
    [
      items,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      clearWishlist,
    ],
  )

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
