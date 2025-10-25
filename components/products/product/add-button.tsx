'use client'

import { Button } from '@/components/ui/button'
import {
  GET_PRODUCT_QUERYResult,
  GET_PRODUCTS_QUERYResult,
  Product
} from '@/sanity.types'
import { urlFor } from '@/sanity/lib/image'
import useCartStore from '@/stores/cart.store'
import { toast } from 'anni'

type Props = {
  product: GET_PRODUCTS_QUERYResult[0] | GET_PRODUCT_QUERYResult
}

export default function AddButtonProduct({ product }: Props) {
  if (!product) return null

  const addItem = useCartStore((state) => state.addItem)
  const isOutOfStock = !product.stock || product.stock === 0

  // Don't render button if out of stock (handled by parent)
  if (isOutOfStock) return null

  return (
    <Button
      variant={'outline'}
      onClick={() => {
        addItem(product as unknown as Product)
        toast(
          <div className="flex items-center gap-2 p-2">
            {product.images && product.images?.length > 0 && (
              <div className="w-10 aspect-[10/8] rounded-md overflow-hidden">
                <picture>
                  <img
                    src={urlFor(product.images[0]).url()}
                    alt={product.name || 'Product image'}
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
            )}
            <div>
              <p className="max-w-sm font-semibold text-ellipsis overflow-hidden">
                {product.name}
              </p>
              <p className="text-xs">Added to cart</p>
            </div>
          </div>,
          {
            className: '!p-0'
          }
        )
      }}
      className="bg-sky-500 hover:bg-sky-600 hover:text-zinc-100 text-white rounded-full font-bold"
    >
      Add to cart
    </Button>
  )
}
