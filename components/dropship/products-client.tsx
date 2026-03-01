'use client'

import { AskingQuestion } from '@/icons/asking-question'
import { useMemo, useState } from 'react'
import ProductCard from '../product-card'
import { Product } from './types'

interface ProductsClientProps {
  products: Product[]
  imagePath: string
  total: number
  currentPage: number
  lastPage: number
  searchQuery?: string
}

export default function ProductsClient({
  products,
  imagePath,
  total,
  currentPage,
  lastPage,
  searchQuery = ''
}: ProductsClientProps) {
  // Initialise from prop so ?type= on the URL pre-fills the search
  const [search, setSearch] = useState(searchQuery)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => p.name.toLowerCase().includes(q))
  }, [search, products])

  return (
    <section className="px-4 py-8 max-w-7xl mx-auto">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-sm text-gray-500 mt-1">
            {search.trim()
              ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''} for "${search.trim()}"`
              : `Showing ${total} products · Page ${currentPage} of ${lastPage}`}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition"
              aria-label="Clear search"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              imagePath={imagePath}
            />
          ))}
        </div>
      ) : (
        <div className="p-10 text-center text-stone-300">
          <AskingQuestion className="mx-auto" width={100} />
          <h2 className="font-larken pt-5 text-2xl tracking-tight">Oops!</h2>
          <p className="text-sm">
            No products found matching &quot;{search}&quot;
          </p>
          <button
            onClick={() => setSearch('')}
            className="mt-4 text-xs text-sky-500 hover:text-sky-600 underline transition"
          >
            Clear search
          </button>
        </div>
      )}
    </section>
  )
}
