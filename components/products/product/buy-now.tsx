'use client'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import {
  GET_PRODUCT_QUERYResult,
  GET_PRODUCTS_QUERYResult,
  Product
} from '@/sanity.types'
import useCartStore from '@/stores/cart.store'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Props = {
  product: GET_PRODUCT_QUERYResult | GET_PRODUCTS_QUERYResult[0]
}

export default function BuyNowProduct({ product }: Props) {
  const router = useRouter()
  const addItem = useCartStore((state) => state.addItem)
  const [isLoading, setIsLoading] = useState(false)

  if (!product) return null

  const outOfStock = product.stock === 0

  const handleBuyNow = async () => {
    setIsLoading(true)
    addItem(product as unknown as Product)
    router.push('/checkout')
  }

  return (
    <Button
      variant={'outline'}
      disabled={outOfStock || isLoading}
      onClick={handleBuyNow}
      className="rounded-full font-bold"
    >
      {isLoading ? <Spinner /> : outOfStock ? 'Out of stock' : 'Buy Now'}
    </Button>
  )
}
