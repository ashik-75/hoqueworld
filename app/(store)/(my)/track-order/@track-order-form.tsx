'use client'

import { trackOrderAction } from '@/actions/trackOrder'
import { placeholderImage } from '@/lib/constant'
import { formatPriceBDT } from '@/lib/utils'
import { GET_MY_ORDERS_QUERY_BY_CONTACTResult } from '@/sanity.types'
import { urlFor } from '@/sanity/lib/image'
import { useState } from 'react'

export default function TrackOrderForm() {
  const [orders, setOrders] = useState<GET_MY_ORDERS_QUERY_BY_CONTACTResult>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setOrders([])
    setSearched(false)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const orderNumber = formData.get('orderNumber')?.toString().trim()
    const phone = formData.get('phone')?.toString().trim()

    // Validation
    if (!orderNumber && !phone) {
      setError('Please enter either order number or phone number')
      setLoading(false)
      return
    }

    const result = await trackOrderAction(formData)
    setLoading(false)
    setSearched(true)

    if (!result.success) {
      setError(result.message ?? 'Failed to track order')
      return
    }

    setOrders(result.orders ?? [])
  }

  // Status badge component
  const StatusBadge = ({ status }: { status: string | null | undefined }) => {
    const statusConfig = {
      pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
      paid: { label: 'Paid', color: 'bg-blue-100 text-blue-800' },
      shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800' },
      delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
      cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || {
      label: status || 'Unknown',
      color: 'bg-gray-100 text-gray-800'
    }

    return (
      <span
        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
        <p className="text-gray-600">
          Enter your order number or phone number to track your order
        </p>
      </div>

      {/* ==== Form ==== */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 mb-8 bg-white p-6 rounded-lg shadow-sm border"
      >
        <div>
          <label className="block text-sm font-medium mb-2">Order Number</label>
          <input
            type="text"
            name="orderNumber"
            placeholder="e.g., ORD-LKJ8X9P4Q-A3F2E"
            className="w-full p-3 border border-gray-300 bg-white rounded-lg text-sm outline-none focus:border-lime-950 focus:ring-1 focus:ring-lime-950 transition"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-300"></div>
          <span className="text-sm text-gray-500">OR</span>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Phone Number</label>
          <input
            type="text"
            name="phone"
            placeholder="01XXXXXXXXX"
            maxLength={11}
            className="w-full p-3 border border-gray-300 bg-white rounded-lg text-sm outline-none focus:border-lime-950 focus:ring-1 focus:ring-lime-950 transition"
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter the phone number used during checkout
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-lime-950 text-white py-3 rounded-lg text-sm font-medium hover:bg-lime-900 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Searching...
            </span>
          ) : (
            'Track Order'
          )}
        </button>
      </form>

      {/* ==== Error ==== */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* ==== No Results ==== */}
      {searched && orders.length === 0 && !error && (
        <div className="bg-gray-50 border border-gray-200 text-gray-700 px-4 py-8 rounded-lg text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400 mb-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="text-sm font-medium mb-1">No orders found</p>
          <p className="text-xs text-gray-500">
            Please check your order number or phone number and try again
          </p>
        </div>
      )}

      {/* ==== Orders ==== */}
      {orders.length > 0 && (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white border rounded-lg shadow-sm overflow-hidden"
            >
              {/* Order Header */}
              <div className="bg-gray-50 px-6 py-4 border-b">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Order Number</p>
                    <p className="font-mono font-semibold text-sm">
                      {order.orderNumber}
                    </p>
                  </div>
                  <StatusBadge status={order?.status} />
                </div>
              </div>

              {/* Order Details */}
              <div className="px-6 py-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Order Date</p>
                    <p className="text-sm font-medium">
                      {new Date(order._createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Customer</p>
                    <p className="text-sm font-medium">
                      {order.customerName || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Phone</p>
                    <p className="text-sm font-medium">
                      {order.customerPhone || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Payment</p>
                    <p className="text-sm font-medium capitalize">
                      {order.paymentMethod || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Shipping Address */}
                {order.shippingAddress && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs font-medium text-gray-700 mb-2">
                      Shipping Address
                    </p>
                    <p className="text-sm">
                      {order.shippingAddress.name}
                      <br />
                      {order.shippingAddress.phone}
                      <br />
                      {order.shippingAddress.address}
                    </p>
                  </div>
                )}

                {/* Products */}
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-700 mb-3">
                    Order Items
                  </p>
                  <div className="space-y-3">
                    {order.products?.map((p) => (
                      <div
                        key={p._key}
                        className="flex gap-4 items-center p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="w-[70px] rounded-lg min-w-[70px] aspect-square overflow-hidden bg-white border">
                          <picture>
                            <img
                              className="w-full h-full object-cover"
                              src={
                                p.product?.images?.[0]
                                  ? urlFor(p.product.images[0]).url()
                                  : placeholderImage
                              }
                              alt={p.product?.name ?? 'Product image'}
                            />
                          </picture>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {p.product?.name || 'Product'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Quantity: {p.quantity}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatPriceBDT(p.product?.price ?? 0)} each
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-lime-700">
                            {formatPriceBDT(
                              (p.product?.price ?? 0) * (p.quantity ?? 0)
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span>
                      {formatPriceBDT(
                        (order.totalPrice ?? 0) - (order.shippingPrice ?? 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Shipping ({order.shippingCharge || 'Standard'})
                    </span>
                    <span>{formatPriceBDT(order.shippingPrice ?? 0)}</span>
                  </div>
                  {order.ammountDiscount && order.ammountDiscount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatPriceBDT(order.ammountDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold pt-2 border-t">
                    <span>Total</span>
                    <span className="text-lime-700">
                      {formatPriceBDT(order.totalPrice ?? 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
