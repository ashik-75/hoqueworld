'use client'

import { formatPriceBDT } from '@/lib/utils'
import { GET_PRODUCTS_QUERYResult } from '@/sanity.types'
import { urlFor } from '@/sanity/lib/image'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import AddButtonProduct from '../utils-ui/add-button'
import BuyNowProduct from '../utils-ui/buy-now'

export default function ProductCard({
  product
}: {
  product: GET_PRODUCTS_QUERYResult[0]
}) {
  const [wishlisted, setWishlisted] = useState(false)
  const [imgError, setImgError] = useState(false)
  const isOutOfStock = !product.stock || product.stock === 0
  const isLowStock = !!product.stock && product.stock > 0 && product.stock <= 5

  // Safe image handling
  const hasImage = !!(product.images && product.images.length > 0)
  const imageUrl = hasImage
    ? urlFor(product.images![0]).width(300).height(300).url()
    : '/image/placeholder_image.jpg'

  return (
    <div className="group relative bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden transition-all duration-300">
      {/* <Link
        href={`/products/${product.slug?.current}`}
        className="absolute inset-0 z-[1]"
        aria-label={`View ${product.name}`}
      /> */}

      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {isOutOfStock && (
          <span className="bg-gray-700 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
            Out of Stock
          </span>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={() => setWishlisted((w) => !w)}
        className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white rounded-full p-1.5 shadow"
        aria-label="Toggle wishlist"
      >
        <svg
          className={`w-4 h-4 ${wishlisted ? 'text-red-500 fill-red-500' : 'text-gray-400'}`}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>

      {/* Image */}
      <div className="relative w-full h-48 bg-gray-50 overflow-hidden">
        <Image
          src={imageUrl}
          alt={product.name || 'Product image'}
          fill
          className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
          onError={() => setImgError(true)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
      </div>

      <div className="p-4">
        <Link
          href={`/products/${product.slug?.current}`}
          className="relative z-[2]"
        >
          <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}

        <div className="flex items-center gap-1 mb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg
              key={i}
              className={`w-3.5 h-3.5 ${i < Math.round(5) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
          <span className="text-xs text-gray-400">{5}</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-base font-bold text-gray-900">
            {formatPriceBDT(product.price)}
          </span>
        </div>

        {/* Action Buttons - Only show when in stock */}
        {!isOutOfStock && (
          <div className="flex gap-4 justify-between relative z-[2]">
            <AddButtonProduct
              product={{
                id: product._id,
                name: product.name ?? '',
                price: Number(product.price),
                image: imageUrl,
                stock: product.stock ?? 0,
                storeType: 'own'
              }}
            />
            <BuyNowProduct
              product={{
                id: product._id,
                name: product.name ?? '',
                price: Number(product.price),
                image: imageUrl,
                stock: product.stock ?? 0,
                storeType: 'own'
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
