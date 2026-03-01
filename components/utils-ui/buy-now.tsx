'use client'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import useCartStore, { cartProductType } from '@/stores/cart.store'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Props = {
  product: cartProductType
}

export default function BuyNowProduct({ product }: Props) {
  const router = useRouter()
  const addItem = useCartStore((state) => state.addItem)
  const [isLoading, setIsLoading] = useState(false)

  if (!product) return null

  const isOutOfStock = !product.stock || product.stock === 0

  // Don't render button if out of stock (handled by parent)
  if (isOutOfStock) return null

  const handleBuyNow = async () => {
    setIsLoading(true)
    addItem(product)
    router.push('/place-order')
  }

  return (
    <Button
      variant={'outline'}
      disabled={isLoading}
      onClick={handleBuyNow}
      className="w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200
      bg-orange-600 text-white hover:bg-orange-700 active:scale-95
      disabled:bg-gray-100 hover:text-white disabled:text-gray-400 disabled:cursor-not-allowed"
    >
      {isLoading ? <Spinner /> : 'Buy Now'}
    </Button>
  )
}
