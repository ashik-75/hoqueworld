import { formatPriceBDT } from '@/lib/utils'
import { GET_PRODUCT_QUERYResult } from '@/sanity.types'
import { PortableText } from 'next-sanity'
import Link from 'next/link'
import AddButtonProduct from './add-button'
import BuyNowProduct from './buy-now'
import GalleryProduct from './gallery'

export default function ProductSlug({
  product
}: {
  product: GET_PRODUCT_QUERYResult
}) {
  if (!product) return null

  const isOutOfStock = !product.stock || product.stock === 0
  const isLowStock = !!product.stock && product.stock > 0 && product.stock <= 5

  return (
    <div className="relative group bg-white flex flex-col gap-5 sm:flex-row group p-5">
      <GalleryProduct product={product} />
      <div className="sm:px-10">
        <h1 className="text-xl sm:text-3xl">{product.name}</h1>

        <div className="flex flex-wrap gap-2 pt-3">
          {product.categories?.map((category) => (
            <Link
              href={`/categories/${category.slug?.current}`}
              key={category._id}
              className="text-sm text-lime-600 hover:underline"
            >
              {category.title}
            </Link>
          ))}
        </div>

        <p className="py-4 text-3xl text-sky-500 font-black">
          {formatPriceBDT(product.price)}
        </p>

        {/* Stock Status Display */}
        <div className="mb-4">
          {isOutOfStock ? (
            <div className="inline-block px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium">
              Out of Stock
            </div>
          ) : isLowStock ? (
            <div className="inline-block px-4 py-2 bg-orange-100 text-orange-700 rounded-lg font-medium">
              Only {product.stock} left in stock!
            </div>
          ) : (
            <div className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium">
              In Stock ({product.stock} available)
            </div>
          )}
        </div>

        {/* Action Buttons - Only show when in stock */}
        {!isOutOfStock && (
          <div className="w-[300px] flex gap-5">
            <AddButtonProduct product={product} />
            <BuyNowProduct product={product} />
          </div>
        )}

        {/* Out of Stock Message */}
        {isOutOfStock && (
          <div className="w-[300px] p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-700 mb-2">
              This product is currently out of stock.
            </p>
            <button className="text-sm text-blue-600 hover:underline font-medium">
              Notify me when available
            </button>
          </div>
        )}

        <div className="prose pt-10">
          {Array.isArray(product.description) && (
            <PortableText value={product.description} />
          )}
        </div>
      </div>
    </div>
  )
}
