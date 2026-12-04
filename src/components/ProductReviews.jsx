import { formatDateInr } from '../utils/product.js'
import { StarIcon } from './Icons.jsx'

function ProductReviews({ reviews }) {
  const validReviews = Array.isArray(reviews) ? reviews : []

  return (
    <section className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-zinc-100">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-[#18181B]">
            Customer Reviews
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-500">
            {validReviews.length > 0
              ? `${validReviews.length} verified ${
                  validReviews.length === 1 ? 'review' : 'reviews'
                } from catalog data`
              : 'No customer reviews available for this product yet.'}
          </p>
        </div>
      </div>

      {validReviews.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {validReviews.map((review, index) => {
            const formattedDate = formatDateInr(review.date, {
              dateStyle: 'medium',
            })
            const ratingValue = Number(review.rating)

            return (
              <article
                key={`${review.reviewerName || 'reviewer'}-${review.date || index}-${index}`}
                className="rounded-xl bg-[#FAFAFA] border border-zinc-200/70 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#18181B] truncate">
                      {review.reviewerName || 'Anonymous'}
                    </p>
                    {Number.isFinite(ratingValue) && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 bg-white border border-zinc-200/80 px-2 py-0.5 rounded-lg shrink-0">
                        <StarIcon className="w-3.5 h-3.5 text-amber-500" />
                        {ratingValue.toFixed(1)}
                      </span>
                    )}
                  </div>

                  {review.comment && (
                    <p className="text-sm text-zinc-700 leading-relaxed">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  )}
                </div>

                {formattedDate && (
                  <p className="text-xs text-zinc-500 pt-2 border-t border-zinc-200/60">
                    {formattedDate}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default ProductReviews
