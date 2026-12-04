import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { calculateOriginalPrice, convertUsdToInr } from '../utils/currency.js'
import {
  DEFAULT_FALLBACK_STOCK,
  resolveProductStock,
  resolveProductThumbnail,
} from '../utils/product.js'

const CART_STORAGE_KEY = 'atelier_cart_v1'

const CartContext = createContext(null)

function normalizeProductSnapshot(product, quantity) {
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
    quantity,
  }
}

function sanitizeStoredItems(parsed) {
  if (!Array.isArray(parsed)) {
    return []
  }

  const seenIds = new Set()
  const validItems = []

  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const { id, price, quantity } = entry
    if (
      (typeof id !== 'number' && typeof id !== 'string') ||
      id === '' ||
      seenIds.has(id)
    ) {
      continue
    }

    const numericPrice = Number(price)
    const numericQty = Number(quantity)
    const stock = resolveProductStock(entry)

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      !Number.isFinite(numericQty) ||
      numericQty < 1 ||
      stock <= 0
    ) {
      continue
    }

    const clampedQty = Math.min(stock, Math.floor(numericQty))
    seenIds.add(id)
    validItems.push(normalizeProductSnapshot(entry, clampedQty))
  }

  return validItems
}

function loadCartFromStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return []
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return sanitizeStoredItems(parsed)
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCartFromStorage)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) {
      return
    }
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota or private-browsing write errors
    }
  }, [items])

  const getItemQuantity = useCallback(
    (productId) => {
      const match = items.find((item) => item.id === productId)
      return match ? match.quantity : 0
    },
    [items],
  )

  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (
        !product ||
        typeof product !== 'object' ||
        (typeof product.id !== 'number' && typeof product.id !== 'string') ||
        product.id === ''
      ) {
        return {
          ok: false,
          status: 'rejected',
          message: 'Invalid product cannot be added to cart.',
          quantity: 0,
        }
      }

      const numericPrice = Number(product.price)
      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return {
          ok: false,
          status: 'rejected',
          message: 'Product price is unavailable.',
          quantity: 0,
        }
      }

      const parsedQty = Number(quantity)
      if (!Number.isFinite(parsedQty) || Math.floor(parsedQty) < 1) {
        return {
          ok: false,
          status: 'rejected',
          message: 'Quantity must be at least 1.',
          quantity: 0,
        }
      }
      const requestedQty = Math.floor(parsedQty)

      const maxStock = resolveProductStock(product)
      if (maxStock <= 0) {
        return {
          ok: false,
          status: 'rejected',
          message: 'This product is currently out of stock.',
          quantity: 0,
        }
      }

      const existingItem = items.find((item) => item.id === product.id)

      if (existingItem) {
        if (existingItem.quantity >= maxStock) {
          return {
            ok: false,
            status: 'max_reached',
            message: `Maximum available stock (${maxStock}) is already in your cart.`,
            quantity: existingItem.quantity,
          }
        }

        const nextQty = Math.min(maxStock, existingItem.quantity + requestedQty)
        const addedCount = nextQty - existingItem.quantity
        const capped = existingItem.quantity + requestedQty > maxStock

        setItems((prev) =>
          prev.map((item) => {
            if (item.id !== product.id) {
              return item
            }
            const itemMax = resolveProductStock(product)
            const updatedQty = Math.min(itemMax, item.quantity + requestedQty)
            return normalizeProductSnapshot(product, updatedQty)
          }),
        )

        return {
          ok: true,
          status: 'updated',
          capped,
          message: capped
            ? `Added ${addedCount} more. Maximum available stock (${maxStock}) reached.`
            : `Updated quantity to ${nextQty} in cart.`,
          quantity: nextQty,
        }
      }

      const initialQty = Math.min(maxStock, requestedQty)
      const capped = requestedQty > maxStock

      setItems((prev) => {
        const alreadyPresent = prev.find((item) => item.id === product.id)
        if (alreadyPresent) {
          const updatedQty = Math.min(
            maxStock,
            alreadyPresent.quantity + requestedQty,
          )
          return prev.map((item) =>
            item.id === product.id
              ? normalizeProductSnapshot(product, updatedQty)
              : item,
          )
        }
        return [...prev, normalizeProductSnapshot(product, initialQty)]
      })

      return {
        ok: true,
        status: 'added',
        capped,
        message: capped
          ? `Added maximum available stock (${initialQty}) to cart.`
          : `Added ${initialQty} to cart.`,
        quantity: initialQty,
      }
    },
    [items],
  )

  const updateQuantity = useCallback((productId, nextQuantity) => {
    const parsedQty = Number(nextQuantity)
    if (!Number.isFinite(parsedQty)) {
      return
    }
    const targetQty = Math.floor(parsedQty)

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) {
          return item
        }
        const maxStock = item.stock > 0 ? item.stock : DEFAULT_FALLBACK_STOCK
        const clampedQty = Math.max(1, Math.min(maxStock, targetQty))
        return { ...item, quantity: clampedQty }
      }),
    )
  }, [])

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totals = useMemo(() => {
    let totalItems = 0
    let subtotalUsd = 0
    let subtotalInr = 0
    let totalSavingsInr = 0

    for (const item of items) {
      totalItems += item.quantity
      subtotalUsd += item.price * item.quantity

      const unitInr = convertUsdToInr(item.price) ?? 0
      subtotalInr += unitInr * item.quantity

      const originalUsd = calculateOriginalPrice(
        item.price,
        item.discountPercentage,
      )
      if (originalUsd !== null) {
        const originalUnitInr = convertUsdToInr(originalUsd)
        if (originalUnitInr !== null && originalUnitInr > unitInr) {
          totalSavingsInr += (originalUnitInr - unitInr) * item.quantity
        }
      }
    }

    return {
      totalItems,
      subtotalUsd: Number(subtotalUsd.toFixed(2)),
      subtotalInr,
      totalSavingsInr,
    }
  }, [items])

  const value = useMemo(
    () => ({
      items,
      totalItems: totals.totalItems,
      subtotalUsd: totals.subtotalUsd,
      subtotalInr: totals.subtotalInr,
      totalSavingsInr: totals.totalSavingsInr,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      totals,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
