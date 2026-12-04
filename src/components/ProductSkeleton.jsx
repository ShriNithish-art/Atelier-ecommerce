function ProductSkeleton({ count = 12 }) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm overflow-hidden animate-pulse"
        >
          <div className="aspect-square bg-zinc-100" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-20 bg-zinc-200/80 rounded-full" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-zinc-200/80 rounded-lg" />
              <div className="h-4 w-2/3 bg-zinc-200/80 rounded-lg" />
            </div>
            <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
              <div className="h-5 w-16 bg-zinc-200/80 rounded-lg" />
              <div className="h-5 w-12 bg-zinc-200/80 rounded-lg" />
            </div>
            <div className="pt-2 grid grid-cols-2 gap-2">
              <div className="h-9 bg-zinc-200/80 rounded-xl" />
              <div className="h-9 bg-zinc-200/80 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProductSkeleton
