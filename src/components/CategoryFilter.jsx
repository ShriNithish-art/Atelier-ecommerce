function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  loading = false,
}) {
  return (
    <div id="categories" className="scroll-mt-24">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Categories
        </h2>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-sm'
              : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'
          }`}
        >
          All Products
        </button>

        {loading && categories.length === 0
          ? Array.from({ length: 6 }).map((_, index) => (
              <span
                key={index}
                className="shrink-0 h-7 w-24 rounded-full bg-zinc-200/70 animate-pulse"
              />
            ))
          : categories.map((category) => {
              const slug = typeof category === 'string' ? category : category.slug
              const label =
                typeof category === 'string'
                  ? category.replace(/-/g, ' ')
                  : category.name
              const isSelected = selectedCategory === slug

              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onSelectCategory(slug)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border capitalize transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-sm'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  {label}
                </button>
              )
            })}
      </div>
    </div>
  )
}

export default CategoryFilter
