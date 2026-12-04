import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { calculateOriginalPrice, convertUsdToInr } from '../utils/currency.js'

const ORDERS_STORAGE_KEY = 'atelier_orders_v1'
export const DEMO_SHIPPING_FEE_INR = 49

export const DEMO_PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery (Demo)',
    description: 'Pay on delivery simulation (no real order dispatch).',
  },
  {
    id: 'upi-demo',
    label: 'UPI Simulation (Demo)',
    description: 'Instant simulated UPI confirmation (no UPI PIN required).',
  },
  {
    id: 'card-demo',
    label: 'Card Simulation (Demo)',
    description: 'Simulated card workflow (no card number or CVV collected).',
  },
]

const VALID_PAYMENT_MAP = new Map(
  DEMO_PAYMENT_METHODS.map((method) => [method.id, method.label]),
)

const OrderContext = createContext(null)

function generateUniqueOrderId(existingOrders) {
  const existingIds = new Set(existingOrders.map((order) => order.id))
  const now = new Date()
  const year = String(now.getFullYear())
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const datePart = `${year}${month}${day}`
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

  for (let attempt = 0; attempt < 25; attempt += 1) {
    let suffix = ''
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)]
    }
    const candidate = `ATL-${datePart}-${suffix}`
    if (!existingIds.has(candidate)) {
      return candidate
    }
  }

  return `ATL-${datePart}-${Date.now().toString(36).toUpperCase()}`
}

function sanitizeAddress(address) {
  if (!address || typeof address !== 'object') {
    return null
  }

  const fullName =
    typeof address.fullName === 'string' ? address.fullName.trim() : ''
  const phone =
    typeof address.phone === 'string'
      ? address.phone.replace(/[\s-]/g, '').trim()
      : ''
  const email = typeof address.email === 'string' ? address.email.trim() : ''
  const addressLine1 =
    typeof address.addressLine1 === 'string'
      ? address.addressLine1.trim()
      : ''
  const addressLine2 =
    typeof address.addressLine2 === 'string'
      ? address.addressLine2.trim()
      : ''
  const city = typeof address.city === 'string' ? address.city.trim() : ''
  const state = typeof address.state === 'string' ? address.state.trim() : ''
  const pinCode =
    typeof address.pinCode === 'string' ? address.pinCode.trim() : ''

  if (
    fullName.length < 2 ||
    !/^[6-9]\d{9}$/.test(phone) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
    !addressLine1 ||
    !city ||
    !state ||
    !/^\d{6}$/.test(pinCode)
  ) {
    return null
  }

  return {
    fullName,
    phone,
    email,
    addressLine1,
    addressLine2,
    city,
    state,
    pinCode,
  }
}

function buildOrderItemSnapshots(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return null
  }

  const snapshots = []
  let totalItems = 0
  let subtotalInr = 0
  let totalSavingsInr = 0

  for (const item of rawItems) {
    if (!item || typeof item !== 'object') {
      return null
    }
    if (
      (typeof item.id !== 'number' && typeof item.id !== 'string') ||
      item.id === ''
    ) {
      return null
    }

    const quantity = Number(item.quantity)
    const unitPriceUsd = Number(
      item.unitPriceUsd !== undefined ? item.unitPriceUsd : item.price,
    )

    if (
      !Number.isFinite(quantity) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !Number.isFinite(unitPriceUsd) ||
      unitPriceUsd < 0
    ) {
      return null
    }

    const unitPriceInr =
      typeof item.unitPriceInr === 'number' &&
      Number.isFinite(item.unitPriceInr) &&
      item.unitPriceInr >= 0
        ? Math.round(item.unitPriceInr)
        : convertUsdToInr(unitPriceUsd)

    if (unitPriceInr === null) {
      return null
    }

    const lineTotalInr = unitPriceInr * quantity
    totalItems += quantity
    subtotalInr += lineTotalInr

    const discount = Number(item.discountPercentage)
    const originalUsd = calculateOriginalPrice(unitPriceUsd, discount)
    if (originalUsd !== null) {
      const originalUnitInr = convertUsdToInr(originalUsd)
      if (originalUnitInr !== null && originalUnitInr > unitPriceInr) {
        totalSavingsInr += (originalUnitInr - unitPriceInr) * quantity
      }
    }

    snapshots.push({
      id: item.id,
      title:
        typeof item.title === 'string' && item.title.trim()
          ? item.title.trim()
          : 'Untitled Product',
      category:
        typeof item.category === 'string' ? item.category.trim() : '',
      thumbnail:
        typeof item.thumbnail === 'string' ? item.thumbnail.trim() : '',
      quantity,
      unitPriceUsd,
      unitPriceInr,
      lineTotalInr,
    })
  }

  return {
    items: snapshots,
    totalItems,
    subtotalInr,
    totalSavingsInr,
  }
}

function sanitizeStoredOrder(entry) {
  if (!entry || typeof entry !== 'object') {
    return null
  }
  if (typeof entry.id !== 'string' || !entry.id.trim()) {
    return null
  }

  const createdAt =
    typeof entry.createdAt === 'string' &&
    !Number.isNaN(new Date(entry.createdAt).getTime())
      ? entry.createdAt
      : null
  if (!createdAt) {
    return null
  }

  const paymentId = entry.paymentMethod?.id
  if (!VALID_PAYMENT_MAP.has(paymentId)) {
    return null
  }

  const shippingAddress = sanitizeAddress(entry.shippingAddress)
  if (!shippingAddress) {
    return null
  }

  const built = buildOrderItemSnapshots(entry.items)
  if (!built) {
    return null
  }

  const pricing = entry.pricing
  if (
    !pricing ||
    typeof pricing !== 'object' ||
    !Number.isFinite(Number(pricing.grandTotalInr)) ||
    !Number.isFinite(Number(pricing.subtotalInr)) ||
    !Number.isFinite(Number(pricing.shippingInr))
  ) {
    return null
  }

  return {
    id: entry.id.trim(),
    createdAt,
    status:
      typeof entry.status === 'string' && entry.status.trim()
        ? entry.status.trim()
        : 'Confirmed (Demo)',
    paymentMethod: {
      id: paymentId,
      label: VALID_PAYMENT_MAP.get(paymentId),
    },
    shippingAddress,
    items: built.items,
    pricing: {
      totalItems:
        Number.isFinite(Number(pricing.totalItems)) &&
        Number(pricing.totalItems) > 0
          ? Math.floor(Number(pricing.totalItems))
          : built.totalItems,
      subtotalInr: Math.round(Number(pricing.subtotalInr)),
      totalSavingsInr: Math.max(
        0,
        Math.round(Number(pricing.totalSavingsInr) || 0),
      ),
      shippingInr: Math.max(0, Math.round(Number(pricing.shippingInr))),
      grandTotalInr: Math.round(Number(pricing.grandTotalInr)),
    },
    isDemo: true,
  }
}

function sanitizeStoredOrders(parsed) {
  if (!Array.isArray(parsed)) {
    return []
  }

  const seenIds = new Set()
  const validOrders = []

  for (const entry of parsed) {
    const clean = sanitizeStoredOrder(entry)
    if (!clean || seenIds.has(clean.id)) {
      continue
    }
    seenIds.add(clean.id)
    validOrders.push(clean)
  }

  validOrders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  return validOrders
}

function loadOrdersFromStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return []
  }

  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return sanitizeStoredOrders(parsed)
  } catch {
    return []
  }
}

function persistOrdersToStorage(nextOrders) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      ok: false,
      message: 'Browser storage is unavailable. Unable to save your order.',
    }
  }

  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
    return { ok: true }
  } catch {
    return {
      ok: false,
      message:
        'Unable to persist order to browser storage. Your cart has not been cleared.',
    }
  }
}

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(loadOrdersFromStorage)

  const getOrderById = useCallback(
    (orderId) => {
      if (typeof orderId !== 'string' || !orderId.trim()) {
        return null
      }
      return orders.find((order) => order.id === orderId.trim()) || null
    },
    [orders],
  )

  const placeOrder = useCallback(
    (orderData) => {
      if (!orderData || typeof orderData !== 'object') {
        return {
          ok: false,
          message: 'Order details are missing.',
        }
      }

      const paymentId =
        typeof orderData.paymentMethod === 'string'
          ? orderData.paymentMethod
          : orderData.paymentMethod?.id

      if (!VALID_PAYMENT_MAP.has(paymentId)) {
        return {
          ok: false,
          message: 'Please select a valid demo payment method.',
        }
      }

      const cleanAddress = sanitizeAddress(orderData.shippingAddress)
      if (!cleanAddress) {
        return {
          ok: false,
          message: 'Please complete all required delivery address fields.',
        }
      }

      const built = buildOrderItemSnapshots(orderData.items)
      if (!built || built.items.length === 0) {
        return {
          ok: false,
          message: 'Your cart is empty or contains invalid product data.',
        }
      }

      const shippingInr = DEMO_SHIPPING_FEE_INR
      const grandTotalInr = built.subtotalInr + shippingInr

      const newOrder = {
        id: generateUniqueOrderId(orders),
        createdAt: new Date().toISOString(),
        status: 'Confirmed (Demo)',
        paymentMethod: {
          id: paymentId,
          label: VALID_PAYMENT_MAP.get(paymentId),
        },
        shippingAddress: cleanAddress,
        items: built.items,
        pricing: {
          totalItems: built.totalItems,
          subtotalInr: built.subtotalInr,
          totalSavingsInr: built.totalSavingsInr,
          shippingInr,
          grandTotalInr,
        },
        isDemo: true,
      }

      const nextOrders = [newOrder, ...orders]
      const persisted = persistOrdersToStorage(nextOrders)
      if (!persisted.ok) {
        return {
          ok: false,
          message: persisted.message,
        }
      }

      setOrders(nextOrders)

      return {
        ok: true,
        order: newOrder,
      }
    },
    [orders],
  )

  const clearOrders = useCallback(() => {
    const persisted = persistOrdersToStorage([])
    if (!persisted.ok) {
      return { ok: false, message: persisted.message }
    }
    setOrders([])
    return { ok: true }
  }, [])

  const value = useMemo(
    () => ({
      orders,
      placeOrder,
      getOrderById,
      clearOrders,
    }),
    [orders, placeOrder, getOrderById, clearOrders],
  )

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}

export function useOrders() {
  const context = useContext(OrderContext)
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider')
  }
  return context
}
