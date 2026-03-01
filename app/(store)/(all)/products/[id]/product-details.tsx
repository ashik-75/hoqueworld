'use client'

import AddButtonProduct from '@/components/utils-ui/add-button'
import BuyNowProduct from '@/components/utils-ui/buy-now'
import Image from 'next/image'
import { useState } from 'react'
import { Product } from './product.types'

interface Props {
  product: Product
  imagePath: string
}

type Tab = 'description' | 'policy'

export default function ProductDetail({ product, imagePath }: Props) {
  const [imgError, setImgError] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('description')

  const regularPrice = parseFloat(product.regular_price)
  const discountPrice = parseFloat(product.discount_price)
  const hasDiscount = discountPrice > 0 && discountPrice < regularPrice
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - discountPrice) / regularPrice) * 100)
    : 0
  const displayPrice = hasDiscount ? discountPrice : regularPrice

  const imageUrl = imgError
    ? '/image/placeholder_image.jpg'
    : product.imageUrl || `${imagePath}/${product.image}`

  const qty = Number(product.qty) || 0
  const isOutOfStock = product.stock_status === 'out_of_stock' || qty === 0
  const isLowStock = !isOutOfStock && qty > 0 && qty <= 5
  const rating = Math.min(
    5,
    Math.max(0, Math.round(parseFloat(product.rating) || 0))
  )

  const cartProduct = {
    id: product.id.toString(),
    name: product.name ?? '',
    price: hasDiscount
      ? Number(product.discount_price)
      : Number(product.regular_price),
    image: product.imageUrl,
    stock: qty,
    storeType: 'dropship' as const
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-zinc-400 mb-6 flex items-center gap-1.5">
        <a href="/" className="hover:text-zinc-600 transition-colors">
          Home
        </a>
        <span>/</span>
        <a href="/products" className="hover:text-zinc-600 transition-colors">
          Products
        </a>
        <span>/</span>
        <span className="text-zinc-600 line-clamp-1">{product.name}</span>
      </nav>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Left – Image */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-lg overflow-hidden border border-zinc-100 bg-zinc-50">
            {/* Badges */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
              {hasDiscount && !isOutOfStock && (
                <span className="bg-red-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  -{discountPercent}%
                </span>
              )}
              {isLowStock && (
                <span className="bg-orange-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  Only {qty} left!
                </span>
              )}
              {product.product_type === 'hot' && !isOutOfStock && (
                <span className="bg-amber-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  🔥 Hot
                </span>
              )}
            </div>

            {/* Out of Stock Overlay */}
            {isOutOfStock && (
              <div className="absolute inset-0 z-10 bg-black/60 grid place-content-center">
                <p className="font-bold text-white text-2xl">Out of Stock</p>
                <p className="text-white/70 text-sm text-center mt-1">
                  Notify when available
                </p>
              </div>
            )}

            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className={`object-contain p-6 transition-all duration-300 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
              onError={() => setImgError(true)}
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
        </div>

        {/* Right – Info */}
        <div className="flex flex-col gap-5">
          {/* Title */}
          <div>
            <p className="text-xs text-zinc-400 mb-1 uppercase tracking-wide">
              {product.cat_id && `Category ${product.cat_id}`}
              {product.product_code && ` · SKU: ${product.product_code}`}
            </p>
            <h1 className="text-2xl font-bold text-zinc-800 leading-snug">
              {product.name}
            </h1>
          </div>

          {/* Rating */}
          {rating > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm text-zinc-500">{rating}.0 / 5</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="text-3xl font-black text-sky-500">
              ৳{displayPrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-zinc-400 line-through mb-0.5">
                  ৳{regularPrice.toLocaleString()}
                </span>
                <span className="mb-0.5 text-sm font-semibold text-green-600">
                  Save ৳{(regularPrice - discountPrice).toLocaleString()}
                </span>
              </>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2 text-sm">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                isOutOfStock
                  ? 'bg-red-500'
                  : isLowStock
                    ? 'bg-orange-500'
                    : 'bg-green-500'
              }`}
            />
            {isOutOfStock ? (
              <span className="text-red-600 font-medium">Out of stock</span>
            ) : isLowStock ? (
              <span className="text-orange-600 font-medium">
                Low stock – only {qty} left
              </span>
            ) : (
              <span className="text-green-600 font-medium">
                In stock ({qty} available)
              </span>
            )}
          </div>

          {/* Delivery Info */}
          {(product.inside_dhaka ||
            product.outside_dhaka ||
            product.delivery_time) && (
            <div className="rounded-md border border-zinc-100 bg-zinc-50 p-4 space-y-2 text-sm text-zinc-600">
              {product.delivery_time && (
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Delivery in {product.delivery_time}
                </div>
              )}
              {product.inside_dhaka && (
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                  </svg>
                  Inside Dhaka: ৳{product.inside_dhaka}
                </div>
              )}
              {product.outside_dhaka && (
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064"
                    />
                  </svg>
                  Outside Dhaka: ৳{product.outside_dhaka}
                </div>
              )}
            </div>
          )}

          {/* Short Description */}
          {product.short_description && (
            <p className="text-sm text-zinc-500 leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Action Buttons */}
          {!isOutOfStock && (
            <div className="flex gap-3 pt-1">
              <AddButtonProduct product={cartProduct} />
              <BuyNowProduct product={cartProduct} />
            </div>
          )}
        </div>
      </div>

      {/* Tabs – Description & Policy */}
      <div className="border border-zinc-100 rounded-lg overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-zinc-100">
          {(['description', 'policy'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3.5 text-sm font-semibold capitalize transition-colors ${
                activeTab === tab
                  ? 'text-sky-600 border-b-2 border-sky-500 bg-white'
                  : 'text-zinc-400 hover:text-zinc-600 bg-zinc-50'
              }`}
            >
              {tab === 'description' ? 'Description' : 'Policy & Contact'}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 bg-white">
          {activeTab === 'description' ? (
            product.long_description ? (
              <div
                className="prose prose-sm prose-zinc max-w-none"
                dangerouslySetInnerHTML={{ __html: product.long_description }}
              />
            ) : (
              <p className="text-sm text-zinc-400">No description available.</p>
            )
          ) : product.policy ? (
            <div
              className="prose prose-sm prose-zinc max-w-none"
              dangerouslySetInnerHTML={{ __html: product.policy }}
            />
          ) : (
            <p className="text-sm text-zinc-400">
              No policy information available.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
