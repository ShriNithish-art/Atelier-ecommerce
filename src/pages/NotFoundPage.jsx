import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
      <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-10 sm:p-14">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#0F766E]">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#18181B]">
          Page not found
        </h1>
        <p className="mt-3 text-sm sm:text-base text-zinc-600 max-w-md mx-auto leading-relaxed">
          The page you are looking for does not exist or has been moved. Return
          to the storefront home page to continue browsing.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
