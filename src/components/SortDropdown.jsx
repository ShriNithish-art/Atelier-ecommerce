import { ChevronDownIcon } from './Icons.jsx'

function SortDropdown({ value, onChange }) {
  return (
    <div className="relative w-full sm:w-52">
      <label htmlFor="product-sort" className="sr-only">
        Sort products
      </label>
      <select
        id="product-sort"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full h-10 appearance-none pl-3.5 pr-9 rounded-xl bg-white border border-zinc-200 text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-200 cursor-pointer"
      >
        <option value="default">Sort: Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="rating-desc">Rating: Highest First</option>
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-zinc-500">
        <ChevronDownIcon className="w-4 h-4" />
      </span>
    </div>
  )
}

export default SortDropdown
