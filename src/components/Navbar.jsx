import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useWishlist } from '../context/WishlistContext.jsx'
import {
  CartIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
} from './Icons.jsx'

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { totalItems } = useCart()
  const { totalItems: wishlistCount } = useWishlist()
  const focusRafRef = useRef(null)

  useEffect(() => {
    return () => {
      if (focusRafRef.current !== null) {
        window.cancelAnimationFrame(focusRafRef.current)
      }
    }
  }, [])

  function scrollToSection(sectionId, focusInputId) {
    setMobileMenuOpen(false)

    if (location.pathname !== '/') {
      navigate('/', {
        state: {
          scrollTo: sectionId,
          focusInputId: focusInputId || null,
          requestId: Date.now(),
        },
      })
      return
    }

    const target = document.getElementById(sectionId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    if (focusInputId) {
      if (focusRafRef.current !== null) {
        window.cancelAnimationFrame(focusRafRef.current)
      }
      focusRafRef.current = window.requestAnimationFrame(() => {
        document.getElementById(focusInputId)?.focus({ preventScroll: true })
        focusRafRef.current = null
      })
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="text-lg font-bold tracking-tight text-[#18181B] hover:text-[#0F766E] transition-colors duration-200 shrink-0"
        >
          ATELIER<span className="text-[#0F766E]">.</span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <Link
            to="/"
            className={`transition-colors duration-200 hover:text-[#0F766E] ${
              location.pathname === '/' ? 'text-[#18181B] font-semibold' : ''
            }`}
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('catalog')}
            className="hover:text-[#0F766E] transition-colors duration-200 cursor-pointer"
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('categories')}
            className="hover:text-[#0F766E] transition-colors duration-200 cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('catalog', 'product-search')}
            className="inline-flex items-center gap-1.5 hover:text-[#0F766E] transition-colors duration-200 cursor-pointer"
          >
            <SearchIcon className="w-4 h-4" />
            <span>Search</span>
          </button>
          <Link
            to="/orders"
            className={`transition-colors duration-200 hover:text-[#0F766E] ${
              location.pathname === '/orders'
                ? 'text-[#18181B] font-semibold'
                : ''
            }`}
          >
            Orders
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToSection('catalog', 'product-search')}
            aria-label="Search products"
            className="md:hidden p-2 rounded-xl text-zinc-700 hover:text-[#0F766E] hover:bg-zinc-100 transition-colors duration-200 cursor-pointer"
          >
            <SearchIcon className="w-5 h-5" />
          </button>

          <Link
            to="/wishlist"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={`Wishlist${wishlistCount > 0 ? ` (${wishlistCount} items)` : ''}`}
            className="relative p-2 rounded-xl text-zinc-700 hover:text-[#0F766E] hover:bg-zinc-100 transition-colors duration-200"
          >
            <HeartIcon className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span
                aria-live="polite"
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-sm"
              >
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={`Shopping cart${totalItems > 0 ? ` (${totalItems} items)` : ''}`}
            className="relative p-2 rounded-xl text-zinc-700 hover:text-[#0F766E] hover:bg-zinc-100 transition-colors duration-200"
          >
            <CartIcon className="w-5 h-5" />
            {totalItems > 0 && (
              <span
                aria-live="polite"
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-sm"
              >
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-xl text-zinc-700 hover:text-[#0F766E] hover:bg-zinc-100 transition-colors duration-200 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <CloseIcon className="w-5 h-5" />
            ) : (
              <MenuIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200/80 bg-white px-4 py-3 space-y-1">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#18181B] hover:bg-zinc-50 hover:text-[#0F766E] transition-colors duration-200"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('catalog')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:text-[#0F766E] transition-colors duration-200 cursor-pointer"
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('categories')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:text-[#0F766E] transition-colors duration-200 cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('catalog', 'product-search')}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:text-[#0F766E] transition-colors duration-200 cursor-pointer"
          >
            Search
          </button>
          <Link
            to="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 ${
              location.pathname === '/orders'
                ? 'text-[#0F766E] bg-[#0F766E]/5 font-semibold'
                : 'text-zinc-700 hover:bg-zinc-50 hover:text-[#0F766E]'
            }`}
          >
            Orders
          </Link>
        </div>
      )}
    </header>
  )
}

export default Navbar
