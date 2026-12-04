import { ArrowRightIcon, ShoppingBagIcon } from './Icons.jsx'

function HeroSection({ onShopNow }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 sm:pt-12 sm:pb-10">
      <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14">
            <span className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-[#0F766E] bg-[#0F766E]/10 px-3 py-1 rounded-full">
              New Season Collection
            </span>

            <h1 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#18181B] leading-[1.15]">
              Thoughtful essentials for everyday living.
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base text-zinc-600 leading-relaxed">
              Explore a curated catalog of home goods, beauty, electronics, and
              lifestyle staples—crafted for clarity, durability, and fair
              everyday pricing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F766E] text-white text-sm font-medium shadow-sm hover:bg-[#115E59] transition-colors duration-200 cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>

              <a
                href="#categories"
                className="px-5 py-3 rounded-xl border border-zinc-200 text-sm font-medium text-[#18181B] hover:border-zinc-300 hover:bg-zinc-50 transition-all duration-200"
              >
                Browse Categories
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F4F4F5] border-t lg:border-t-0 lg:border-l border-zinc-200/80 p-8 sm:p-10 lg:p-12 flex items-center justify-center">
            <div className="w-full max-w-sm bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-7">
              <div className="aspect-[4/3] rounded-xl bg-[#FAFAFA] border border-zinc-200/70 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
                  <ShoppingBagIcon className="w-7 h-7" />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#18181B]">
                  Curated Storefront
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Curated categories &bull; Live catalog pricing
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 py-3 px-2">
                  <p className="text-xs font-semibold text-[#18181B]">
                    Verified Ratings
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Real customer scores
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 py-3 px-2">
                  <p className="text-xs font-semibold text-[#18181B]">
                    Direct Search
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Filter &amp; sort instantly
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
