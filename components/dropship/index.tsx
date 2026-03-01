import ProductCard from '../product-card'
import { ProductResponse } from './types'

import axios from 'axios'

async function getProducts(): Promise<ProductResponse> {
  try {
    const response = await axios.get<ProductResponse>(
      'https://cmp.banggomart.com/api/products',
      {
        headers: {
          appKey: process.env.API_KEY as string,
          appSecret: process.env.API_SECRET as string,
          username: process.env.API_USERNAME as string
        }
      }
    )

    return response.data
  } catch (error: any) {
    console.error(error.response?.data || error.message)
    throw new Error('Failed to fetch products')
  }
}

export default async function Products() {
  let data: ProductResponse

  try {
    data = await getProducts()
  } catch (error) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <p className="text-red-500 text-sm">
          Failed to load products. Please try again later.
        </p>
      </div>
    )
  }

  const { products, imagePath } = data

  if (!products.data || products.data.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <p className="text-gray-400 text-sm">No products found.</p>
      </div>
    )
  }

  return (
    <section className="px-4 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-sm text-gray-500 mt-1">
            Showing {products.from}–{products.to} of {products.total} products
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {products.data.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            imagePath={imagePath}
          />
        ))}
      </div>

      {/* Pagination info */}
      <div className="mt-8 text-center text-sm text-gray-400">
        Page {products.current_page} of {products.last_page}
      </div>
    </section>
  )
}
