function ProductDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      className="animate-pulse space-y-12"
    >
      <div className="h-5 w-32 bg-zinc-200/80 rounded-lg" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-square bg-white border border-zinc-200/80 rounded-2xl" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="w-20 h-20 rounded-xl bg-zinc-200/70"
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-zinc-200/80 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex gap-2">
            <div className="h-6 w-24 bg-zinc-200/80 rounded-full" />
            <div className="h-6 w-20 bg-zinc-200/80 rounded-full" />
          </div>
          <div className="space-y-3">
            <div className="h-8 w-3/4 bg-zinc-200/80 rounded-lg" />
            <div className="h-5 w-32 bg-zinc-200/80 rounded-lg" />
          </div>
          <div className="h-10 w-44 bg-zinc-200/80 rounded-lg" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-zinc-200/80 rounded" />
            <div className="h-4 w-full bg-zinc-200/80 rounded" />
            <div className="h-4 w-2/3 bg-zinc-200/80 rounded" />
          </div>
          <div className="h-11 w-36 bg-zinc-200/80 rounded-xl" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="h-12 bg-zinc-200/80 rounded-xl" />
            <div className="h-12 bg-zinc-200/80 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailsSkeleton
