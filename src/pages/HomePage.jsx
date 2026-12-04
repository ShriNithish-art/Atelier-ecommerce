import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  getCategories,
  getProducts,
  getProductsByCategory,
  searchProducts,
} from '../api/products.js'
import CategoryFilter from '../components/CategoryFilter.jsx'
import HeroSection from '../components/HeroSection.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import ProductSkeleton from '../components/ProductSkeleton.jsx'
import SearchBar from '../components/SearchBar.jsx'
import SortDropdown from '../components/SortDropdown.jsx'

const PAGE_SIZE = 12

async function fetchCatalogListing({ query, category, limit, skip, signal }) {
  if (query) {
    return searchProducts(query, { limit, skip, signal })
  }
  if (category !== 'all') {
    return getProductsByCategory(category, { limit, skip, signal })
  }
  return getProducts(limit, skip, { signal })
}

function HomePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [totalProducts, setTotalProducts] = useState(0)
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [sortBy, setSortBy] = useState('default')

  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [loadMoreError, setLoadMoreError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  const loadMoreControllerRef = useRef(null)
  const categorySearchCacheRef = useRef([])

  useEffect(() => {
    const scrollTo = location.state?.scrollTo
    const focusInputId = location.state?.focusInputId
    if (!scrollTo) {
      return undefined
    }

    let innerRafId = null
    const rafId = window.requestAnimationFrame(() => {
      const target = document.getElementById(scrollTo)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      if (focusInputId) {
        innerRafId = window.requestAnimationFrame(() => {
          document.getElementById(focusInputId)?.focus({ preventScroll: true })
        })
      }
      navigate(location.pathname, { replace: true, state: null })
    })

    return () => {
      window.cancelAnimationFrame(rafId)
      if (innerRafId !== null) {
        window.cancelAnimationFrame(innerRafId)
      }
    }
  }, [location.state, location.pathname, navigate])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchAllCategories() {
      setCategoriesLoading(true)
      try {
        const data = await getCategories({ signal: controller.signal })
        setCategories(Array.isArray(data) ? data : [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          setCategories([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false)
        }
      }
    }

    fetchAllCategories()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (trimmed === debouncedQuery) {
      return undefined
    }

    const delay = trimmed === '' ? 0 : 350
    const timerId = window.setTimeout(() => {
      setDebouncedQuery(trimmed)
    }, delay)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [searchQuery, debouncedQuery])

  useEffect(() => {
    loadMoreControllerRef.current?.abort()
    categorySearchCacheRef.current = []
    const controller = new AbortController()

    async function fetchProductsPage() {
      setLoading(true)
      setError(null)
      setLoadMoreError(null)

      try {
        if (debouncedQuery && selectedCategory !== 'all') {
          const data = await searchProducts(debouncedQuery, {
            limit: 0,
            signal: controller.signal,
          })
          const list = Array.isArray(data?.products) ? data.products : []
          const categoryMatches = list.filter(
            (item) => item.category === selectedCategory,
          )
          categorySearchCacheRef.current = categoryMatches
          setProducts(categoryMatches.slice(0, PAGE_SIZE))
          setTotalProducts(categoryMatches.length)
        } else {
          const data = await fetchCatalogListing({
            query: debouncedQuery,
            category: selectedCategory,
            limit: PAGE_SIZE,
            skip: 0,
            signal: controller.signal,
          })

          const list = Array.isArray(data?.products) ? data.products : []
          setProducts(list)
          setTotalProducts(
            typeof data?.total === 'number' ? data.total : list.length,
          )
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load products. Please try again.')
          setProducts([])
          setTotalProducts(0)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProductsPage()

    return () => {
      controller.abort()
    }
  }, [debouncedQuery, selectedCategory, retryCount])

  useEffect(() => {
    return () => {
      loadMoreControllerRef.current?.abort()
    }
  }, [])

  const sortedProducts = useMemo(() => {
    if (sortBy === 'default') {
      return products
    }

    const copy = [...products]
    if (sortBy === 'price-asc') {
      copy.sort((a, b) => Number(a.price) - Number(b.price))
    } else if (sortBy === 'price-desc') {
      copy.sort((a, b) => Number(b.price) - Number(a.price))
    } else if (sortBy === 'rating-desc') {
      copy.sort((a, b) => Number(b.rating) - Number(a.rating))
    }
    return copy
  }, [products, sortBy])

  const hasMore = products.length < totalProducts

  function handleShopNow() {
    document.getElementById('catalog')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function handleSelectCategory(categorySlug) {
    if (categorySlug === selectedCategory && !searchQuery && !debouncedQuery) {
      return
    }
    setSearchQuery('')
    setDebouncedQuery('')
    setSelectedCategory(categorySlug)
  }

  function handleSearchChange(nextValue) {
    setSearchQuery(nextValue)
  }

  function handleSearchSubmit(value) {
    setDebouncedQuery(value.trim())
  }

  function handleClearSearch() {
    setSearchQuery('')
    setDebouncedQuery('')
  }

  function handleRetry() {
    setRetryCount((prev) => prev + 1)
  }

  async function handleLoadMore() {
    if (loadingMore || !hasMore) {
      return
    }

    if (debouncedQuery && selectedCategory !== 'all') {
      const nextSlice = categorySearchCacheRef.current.slice(
        products.length,
        products.length + PAGE_SIZE,
      )
      setProducts((prev) => [...prev, ...nextSlice])
      return
    }

    loadMoreControllerRef.current?.abort()
    const controller = new AbortController()
    loadMoreControllerRef.current = controller

    setLoadingMore(true)
    setLoadMoreError(null)

    try {
      const nextSkip = products.length
      const data = await fetchCatalogListing({
        query: debouncedQuery,
        category: selectedCategory,
        limit: PAGE_SIZE,
        skip: nextSkip,
        signal: controller.signal,
      })

      const nextItems = Array.isArray(data?.products) ? data.products : []
      setProducts((prev) => {
        const existingIds = new Set(prev.map((item) => item.id))
        const uniqueNext = nextItems.filter((item) => !existingIds.has(item.id))
        return [...prev, ...uniqueNext]
      })
      if (typeof data?.total === 'number') {
        setTotalProducts(data.total)
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setLoadMoreError(err.message || 'Failed to load additional products.')
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingMore(false)
      }
    }
  }

  return (
    <div>
      <HeroSection onShopNow={handleShopNow} />

      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 scroll-mt-20 space-y-6"
      >
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-5 sm:p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#18181B]">
                Product Catalog
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-zinc-500">
                {loading
                  ? 'Updating catalog...'
                  : debouncedQuery && selectedCategory !== 'all'
                    ? `Showing ${products.length} of ${totalProducts} results for "${debouncedQuery}" in ${selectedCategory.replace(/-/g, ' ')}`
                    : debouncedQuery
                      ? `Showing ${products.length} of ${totalProducts} results for "${debouncedQuery}"`
                      : selectedCategory !== 'all'
                        ? `Showing ${products.length} of ${totalProducts} items in ${selectedCategory.replace(/-/g, ' ')}`
                        : `Showing ${products.length} of ${totalProducts} products`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <SearchBar
                value={searchQuery}
                onChange={handleSearchChange}
                onClear={handleClearSearch}
                onSubmit={handleSearchSubmit}
              />
              <SortDropdown value={sortBy} onChange={setSortBy} />
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              loading={categoriesLoading}
            />
          </div>
        </div>

        {loading && <ProductSkeleton count={PAGE_SIZE} />}

        {!loading && error && (
          <div
            role="alert"
            className="bg-white border border-red-200 rounded-2xl shadow-sm p-8 sm:p-12 text-center max-w-lg mx-auto"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Something went wrong
            </p>
            <p className="mt-2 text-sm text-zinc-700">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-6 px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && sortedProducts.length === 0 && (
          <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-14 text-center max-w-lg mx-auto">
            <h3 className="text-lg font-semibold text-[#18181B]">
              No matching products found
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              {debouncedQuery && selectedCategory !== 'all'
                ? `We couldn't find any products matching "${debouncedQuery}" in ${selectedCategory.replace(/-/g, ' ')}.`
                : debouncedQuery
                  ? `We couldn't find any products matching "${debouncedQuery}". Try a different keyword or clear your search.`
                  : 'No products are currently available for this selection.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {debouncedQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200 cursor-pointer"
                >
                  Clear Search
                </button>
              )}
              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory('all')}
                  className="px-5 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium text-[#18181B] hover:bg-zinc-50 transition-colors duration-200 cursor-pointer"
                >
                  View All Products
                </button>
              )}
            </div>
          </div>
        )}

        {!loading && !error && sortedProducts.length > 0 && (
          <>
            <ProductGrid products={sortedProducts} />

            {loadMoreError && (
              <div
                role="alert"
                className="text-center text-sm text-red-600 pt-2"
              >
                {loadMoreError}
              </div>
            )}

            {hasMore && (
              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2.5 px-7 py-3 rounded-xl bg-white border border-zinc-200 text-sm font-semibold text-[#18181B] shadow-sm hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                >
                  {loadingMore && (
                    <span className="w-4 h-4 border-2 border-zinc-300 border-t-[#0F766E] rounded-full animate-spin" />
                  )}
                  <span>{loadingMore ? 'Loading more...' : 'Load More'}</span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}

export default HomePage
