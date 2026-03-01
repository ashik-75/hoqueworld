'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Product } from '../dropship/types'
import AddButtonProduct from '../utils-ui/add-button'
import BuyNowProduct from '../utils-ui/buy-now'

interface ProductCardProps {
  product: Product
  imagePath: string
}

export default function ProductCard({ product, imagePath }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false)
  const [imgError, setImgError] = useState(false)

  const regularPrice = parseFloat(product.regular_price)
  const discountPrice = parseFloat(product.discount_price)
  const hasDiscount = discountPrice > 0 && discountPrice < regularPrice
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - discountPrice) / regularPrice) * 100)
    : 0

  const displayPrice = hasDiscount ? discountPrice : regularPrice
  const imageUrl = imgError
    ? '/placeholder.png'
    : product.imageUrl || `${imagePath}/${product.image}`

  const isOutOfStock =
    product.stock_status === 'out_of_stock' || product.qty === '0'
  const rating = parseFloat(product.rating) || 0

  return (
    <div className="group relative bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden transition-all duration-300">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {hasDiscount && (
          <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
            -{discountPercent}%
          </span>
        )}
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
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative w-full h-48 bg-gray-50 overflow-hidden">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-contain p-3 group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link href={`/products/${product.id}`} className="block">
          <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="text-xs text-gray-400">{rating.toFixed(1)}</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-base font-bold text-gray-900">
            ৳{displayPrice.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">
              ৳{regularPrice.toLocaleString()}
            </span>
          )}
        </div>

        {!isOutOfStock && (
          <div className="flex gap-4 justify-between relative z-[2]">
            <AddButtonProduct
              product={{
                id: product.id.toString(),
                name: product.name ?? '',
                price: product.discount_price
                  ? Number(product.discount_price)
                  : Number(product.regular_price),
                image: product.imageUrl,
                stock: Number(product.qty) ?? 0,
                storeType: 'dropship'
              }}
            />
            <BuyNowProduct
              product={{
                id: product.id.toString(),
                name: product.name ?? '',
                price: product.discount_price
                  ? Number(product.discount_price)
                  : Number(product.regular_price),
                image: product.imageUrl,
                stock: Number(product.qty) ?? 0,
                storeType: 'dropship'
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
