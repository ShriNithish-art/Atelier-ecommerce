import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import OrderConfirmationPage from './pages/OrderConfirmationPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import ProductDetailsPage from './pages/ProductDetailsPage.jsx'
import WishlistPage from './pages/WishlistPage.jsx'

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#18181B] font-sans">
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route
            path="/order-confirmation/:orderId"
            element={<OrderConfirmationPage />}
          />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="border-t border-zinc-200/80 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p className="font-semibold text-[#18181B]">
            ATELIER<span className="text-[#0F766E]">.</span> Mini Store
          </p>
          <p>Curated essentials powered by DummyJSON</p>
        </div>
      </footer>
    </div>
  )
}

export default App
