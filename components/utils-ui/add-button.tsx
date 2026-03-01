'use client'

import { Button } from '@/components/ui/button'
import useCartStore, { cartProductType } from '@/stores/cart.store'
import { toast } from 'anni'

type Props = {
  product: cartProductType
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
        addItem(product)
        toast(
          <div className="flex items-center gap-2 p-2">
            {product.image && (
              <div className="w-10 aspect-[10/8] rounded-md overflow-hidden">
                <picture>
                  <img
                    src={product.image}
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
      className="w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200
      bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 hover:text-white
      disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
    >
      Add to cart
    </Button>
  )
}
