import { CloseIcon, SearchIcon } from './Icons.jsx'

function SearchBar({ value, onChange, onClear, onSubmit }) {
  function handleFormSubmit(event) {
    event.preventDefault()
    if (onSubmit) {
      onSubmit(value)
    }
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      role="search"
      className="relative w-full sm:max-w-sm"
    >
      <label htmlFor="product-search" className="sr-only">
        Search products by title
      </label>
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-400">
        <SearchIcon className="w-4 h-4" />
      </span>
      <input
        id="product-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search products by title..."
        className="w-full h-10 pl-10 pr-10 rounded-xl bg-white border border-zinc-200 text-sm text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-all duration-200"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute inset-y-0 right-2 flex items-center px-1.5 text-zinc-400 hover:text-[#18181B] transition-colors duration-200 cursor-pointer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      )}
    </form>
  )
}

export default SearchBar
