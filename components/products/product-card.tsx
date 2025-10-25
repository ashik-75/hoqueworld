import { blurDataURL } from '@/lib/constant'
import { formatPriceBDT } from '@/lib/utils'
import { GET_PRODUCTS_QUERYResult } from '@/sanity.types'
import { urlFor } from '@/sanity/lib/image'
import Image from 'next/image'
import Link from 'next/link'
import AddButtonProduct from './product/add-button'
import BuyNowProduct from './product/buy-now'

export default function ProductCard({
  product
}: {
  product: GET_PRODUCTS_QUERYResult[0]
}) {
  const isOutOfStock = !product.stock || product.stock === 0
  const isLowStock = !!product.stock && product.stock > 0 && product.stock <= 5

  // Safe image handling
  const hasImage = !!(product.images && product.images.length > 0)
  const imageUrl = hasImage
    ? urlFor(product.images![0]).width(300).height(300).url()
    : '/image/placeholder_image.jpg'

  return (
    <div
      className={`relative border border-zinc-100 flex flex-col group overflow-hidden bg-white rounded-md ${
        isOutOfStock ? 'opacity-60 grayscale' : ''
      }`}
    >
      <Link
        href={`/products/${product.slug?.current}`}
        className="absolute inset-0 z-[1]"
        aria-label={`View ${product.name}`}
      />

      <div className="overflow-hidden relative aspect-[6/5]">
        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-10 bg-black/70 grid place-content-center">
            <div className="text-center">
              <p className="font-bold text-white text-xl sm:text-2xl mb-1">
                Out of Stock
              </p>
              <p className="text-white/80 text-sm">Notify when available</p>
            </div>
          </div>
        )}

        {/* Low Stock Badge */}
        {isLowStock && (
          <div className="absolute top-3 left-3 z-10 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            Only {product.stock} left!
          </div>
        )}

        <Image
          width={300}
          height={300}
          className="w-full h-full object-cover transition-transform"
          src={imageUrl}
          alt={product.name || 'Product image'}
          loading="lazy"
          placeholder="blur"
          blurDataURL={blurDataURL}
        />
      </div>

      <div className="overflow-ellipsis space-y-2 p-3 flex-grow gap-0 flex flex-col">
        <Link
          href={`/products/${product.slug?.current}`}
          className="relative z-[2]"
        >
          <h2 className="flex-grow font-bold text-md text-zinc-600">
            {product.name}
          </h2>
        </Link>

        <p className="font-black text-sky-500">
          {formatPriceBDT(product.price)}
        </p>

        {/* Stock Status */}
        <div className="text-xs">
          {isOutOfStock ? (
            <span className="text-red-600 font-medium">Out of stock</span>
          ) : isLowStock ? (
            <span className="text-orange-600 font-medium">
              Low stock - only {product.stock} left
            </span>
          ) : (
            <span className="text-green-600 font-medium">Available stock</span>
          )}
        </div>

        {/* Action Buttons - Only show when in stock */}
        {!isOutOfStock && (
          <div className="flex gap-4 justify-between relative z-[2]">
            <AddButtonProduct product={product} />
            <BuyNowProduct product={product} />
          </div>
        )}
      </div>
    </div>
  )
}
