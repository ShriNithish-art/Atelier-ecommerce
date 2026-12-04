import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CheckoutSummary from '../components/CheckoutSummary.jsx'
import { ArrowLeftIcon, ShoppingBagIcon } from '../components/Icons.jsx'
import { useCart } from '../context/CartContext.jsx'
import {
  DEMO_PAYMENT_METHODS,
  DEMO_SHIPPING_FEE_INR,
  useOrders,
} from '../context/OrderContext.jsx'
import { formatInrAmount } from '../utils/currency.js'

const INITIAL_ADDRESS = {
  fullName: '',
  phone: '',
  email: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pinCode: '',
}

function validateCheckoutForm(address, paymentMethodId) {
  const errors = {}

  const fullName = address.fullName.trim()
  if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }

  const normalizedPhone = address.phone.replace(/[\s-]/g, '').trim()
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    errors.phone =
      'Enter a valid 10-digit Indian mobile number starting with 6–9.'
  }

  const email = address.email.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!address.addressLine1.trim()) {
    errors.addressLine1 = 'Address Line 1 is required.'
  }

  if (!address.city.trim()) {
    errors.city = 'City is required.'
  }

  if (!address.state.trim()) {
    errors.state = 'State is required.'
  }

  const pinCode = address.pinCode.trim()
  if (!/^\d{6}$/.test(pinCode)) {
    errors.pinCode = 'PIN Code must be exactly 6 digits.'
  }

  if (!DEMO_PAYMENT_METHODS.some((m) => m.id === paymentMethodId)) {
    errors.paymentMethod = 'Please select a demo payment method.'
  }

  return errors
}

function CheckoutPage() {
  const navigate = useNavigate()
  const { items, totalItems, subtotalInr, totalSavingsInr, clearCart } =
    useCart()
  const { placeOrder } = useOrders()

  const [address, setAddress] = useState(INITIAL_ADDRESS)
  const [paymentMethodId, setPaymentMethodId] = useState(
    DEMO_PAYMENT_METHODS[0].id,
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submittingRef = useRef(false)
  const placedSuccessRef = useRef(false)
  const timerRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  if (items.length === 0 && !placedSuccessRef.current) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-14 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
            <ShoppingBagIcon className="w-8 h-8" />
          </div>
          <h1 className="mt-5 text-xl sm:text-2xl font-semibold text-[#18181B]">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            Your cart is empty. Add products before proceeding to checkout.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="px-6 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200"
            >
              Continue Shopping
            </Link>
            <Link
              to="/orders"
              className="px-6 py-3 rounded-xl border border-zinc-200 text-sm font-medium text-[#18181B] hover:bg-zinc-50 transition-colors duration-200"
            >
              View Orders
            </Link>
          </div>
        </div>
      </section>
    )
  }

  function handleAddressChange(field, value) {
    setAddress((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    if (submitError) {
      setSubmitError(null)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (submittingRef.current || isSubmitting) {
      return
    }

    const errors = validateCheckoutForm(address, paymentMethodId)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitError('Please fix the highlighted fields before continuing.')
      return
    }

    if (items.length === 0 || totalItems <= 0) {
      setSubmitError('Your cart is empty. Please add items before placing an order.')
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    setSubmitError(null)

    const trimmedAddress = {
      fullName: address.fullName.trim(),
      phone: address.phone.replace(/[\s-]/g, '').trim(),
      email: address.email.trim(),
      addressLine1: address.addressLine1.trim(),
      addressLine2: address.addressLine2.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      pinCode: address.pinCode.trim(),
    }

    timerRef.current = window.setTimeout(() => {
      const result = placeOrder({
        items,
        shippingAddress: trimmedAddress,
        paymentMethod: paymentMethodId,
      })

      if (result.ok && result.order?.id) {
        placedSuccessRef.current = true
        clearCart()
        navigate(`/order-confirmation/${result.order.id}`, {
          replace: true,
          state: { order: result.order },
        })
        return
      }

      submittingRef.current = false
      setIsSubmitting(false)
      setSubmitError(
        result.message ||
          'Unable to place your demo order. Your cart has not been cleared.',
      )
    }, 250)
  }

  const grandTotalInr = subtotalInr + DEMO_SHIPPING_FEE_INR

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#0F766E] transition-colors duration-200"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Back to Cart</span>
        </Link>
        <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Enter delivery details and choose a simulated demo payment option.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 space-y-6"
        >
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium text-amber-900">
            Demo Checkout — No real payment is processed. Use fictional sample
            details only.
          </div>

          {submitError && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-red-700"
            >
              {submitError}
            </div>
          )}

          <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-8 space-y-5">
            <div className="pb-3 border-b border-zinc-100">
              <h2 className="text-lg font-semibold text-[#18181B]">
                Delivery Address
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Required fields are marked with *
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={address.fullName}
                  onChange={(e) =>
                    handleAddressChange('fullName', e.target.value)
                  }
                  placeholder="e.g., Aarav Sharma"
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={
                    fieldErrors.fullName ? 'fullName-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.fullName
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.fullName && (
                  <p id="fullName-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={address.phone}
                  onChange={(e) => handleAddressChange('phone', e.target.value)}
                  placeholder="10-digit mobile (e.g., 9876543210)"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? 'phone-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.phone
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.phone && (
                  <p id="phone-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={address.email}
                  onChange={(e) => handleAddressChange('email', e.target.value)}
                  placeholder="demo@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'email-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.email
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.email && (
                  <p id="email-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addressLine1"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Address Line 1 *
                </label>
                <input
                  id="addressLine1"
                  name="addressLine1"
                  type="text"
                  autoComplete="address-line1"
                  value={address.addressLine1}
                  onChange={(e) =>
                    handleAddressChange('addressLine1', e.target.value)
                  }
                  placeholder="House / Flat No., Building, Street"
                  aria-invalid={Boolean(fieldErrors.addressLine1)}
                  aria-describedby={
                    fieldErrors.addressLine1 ? 'addressLine1-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.addressLine1
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.addressLine1 && (
                  <p
                    id="addressLine1-error"
                    className="mt-1.5 text-xs text-red-600"
                  >
                    {fieldErrors.addressLine1}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addressLine2"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Address Line 2 / Landmark{' '}
                  <span className="font-normal text-zinc-400">(Optional)</span>
                </label>
                <input
                  id="addressLine2"
                  name="addressLine2"
                  type="text"
                  autoComplete="address-line2"
                  value={address.addressLine2}
                  onChange={(e) =>
                    handleAddressChange('addressLine2', e.target.value)
                  }
                  placeholder="Apartment, Area, Landmark"
                  className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-200"
                />
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  City *
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  value={address.city}
                  onChange={(e) => handleAddressChange('city', e.target.value)}
                  placeholder="e.g., Bengaluru"
                  aria-invalid={Boolean(fieldErrors.city)}
                  aria-describedby={
                    fieldErrors.city ? 'city-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.city
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.city && (
                  <p id="city-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.city}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  State *
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  autoComplete="address-level1"
                  value={address.state}
                  onChange={(e) => handleAddressChange('state', e.target.value)}
                  placeholder="e.g., Karnataka"
                  aria-invalid={Boolean(fieldErrors.state)}
                  aria-describedby={
                    fieldErrors.state ? 'state-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.state
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.state && (
                  <p id="state-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.state}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pinCode"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  PIN Code *
                </label>
                <input
                  id="pinCode"
                  name="pinCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  value={address.pinCode}
                  onChange={(e) =>
                    handleAddressChange('pinCode', e.target.value)
                  }
                  placeholder="6-digit PIN (e.g., 560001)"
                  aria-invalid={Boolean(fieldErrors.pinCode)}
                  aria-describedby={
                    fieldErrors.pinCode ? 'pinCode-error' : undefined
                  }
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                    fieldErrors.pinCode
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                      : 'border-zinc-200 focus:border-[#0F766E] focus:ring-[#0F766E]/15'
                  }`}
                />
                {fieldErrors.pinCode && (
                  <p id="pinCode-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.pinCode}
                  </p>
                )}
              </div>
            </div>
          </div>

          <fieldset className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-8 space-y-4">
            <legend className="text-lg font-semibold text-[#18181B]">
              Demo Payment Method
            </legend>
            <p className="text-xs text-zinc-500">
              Select a simulated payment mode. No card numbers, CVV, or UPI PINs
              are collected.
            </p>

            <div className="space-y-3 pt-1">
              {DEMO_PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethodId === method.id
                return (
                  <label
                    key={method.id}
                    htmlFor={`payment-${method.id}`}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#0F766E]/5 ring-1 ring-[#0F766E]/30'
                        : 'border-zinc-200 hover:border-zinc-300 bg-white'
                    }`}
                  >
                    <input
                      id={`payment-${method.id}`}
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={isSelected}
                      onChange={() => setPaymentMethodId(method.id)}
                      className="mt-0.5 accent-[#0F766E] cursor-pointer"
                    />
                    <div>
                      <span className="block text-sm font-semibold text-[#18181B]">
                        {method.label}
                      </span>
                      <span className="block mt-0.5 text-xs text-zinc-500">
                        {method.description}
                      </span>
                    </div>
                  </label>
                )
              })}
            </div>

            {fieldErrors.paymentMethod && (
              <p className="text-xs text-red-600">
                {fieldErrors.paymentMethod}
              </p>
            )}
          </fieldset>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-6 py-3.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold shadow-sm hover:bg-[#115E59] disabled:bg-zinc-400 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
          >
            {isSubmitting
              ? 'Placing Demo Order...'
              : `Place Demo Order (${formatInrAmount(grandTotalInr)})`}
          </button>
        </form>

        <div className="lg:col-span-5">
          <CheckoutSummary
            items={items}
            totalItems={totalItems}
            subtotalInr={subtotalInr}
            totalSavingsInr={totalSavingsInr}
          />
        </div>
      </div>
    </section>
  )
}

export default CheckoutPage
