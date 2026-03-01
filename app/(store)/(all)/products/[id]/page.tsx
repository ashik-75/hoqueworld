import axios from 'axios'
import { notFound } from 'next/navigation'
import ProductDetail from './product-details'
import { ProductApiResponse } from './product.types'

interface PageProps {
  params: { id: string }
}

async function getProduct(id: string): Promise<ProductApiResponse> {
  try {
    const response = await axios.get<ProductApiResponse>(
      `https://cmp.banggomart.com/api/product/${id}`,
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
    if (error.response?.status === 404) notFound()
    console.error(error.response?.data || error.message)
    throw new Error('Failed to fetch product')
  }
}

export async function generateMetadata({ params }: PageProps) {
  try {
    const { product } = await getProduct(params.id)
    return {
      title: product.seo_title || product.name,
      description: product.seo_description || product.short_description || '',
      keywords: product.seo_keyword || ''
    }
  } catch {
    return { title: 'Product' }
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params
  const { product, imagePath } = await getProduct(id)
  return <ProductDetail product={product} imagePath={imagePath} />
}
