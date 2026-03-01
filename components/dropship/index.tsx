import axios from 'axios'
import ProductsClient from './products-client'
import { ProductResponse } from './types'

async function getProducts(): Promise<ProductResponse> {
  try {
    const response = await axios.get<ProductResponse>(
      'https://cmp.banggomart.com/api/products',
      {
        headers: {
          appKey: process.env.API_KEY as string,
          appSecret: process.env.API_SECRET as string,
          username: process.env.API_USERNAME as string
        },
        next: { revalidate: 60 }
      } as any
    )
    return response.data
  } catch (error: any) {
    console.error(error.response?.data || error.message)
    throw new Error('Failed to fetch products')
  }
}

interface ProductsProps {
  searchQuery?: string
}

export default async function Products({ searchQuery = '' }: ProductsProps) {
  let data: ProductResponse

  try {
    data = await getProducts()
  } catch {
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
    <ProductsClient
      products={products.data}
      imagePath={imagePath}
      total={products.total}
      currentPage={products.current_page}
      lastPage={products.last_page}
      searchQuery={searchQuery}
    />
  )
}
