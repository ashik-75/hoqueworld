'use client'
import { AskingQuestion } from '@/icons/asking-question'
import { placeholderImage } from '@/lib/constant'
import { formatPriceBDT } from '@/lib/utils'
import { urlFor } from '@/sanity/lib/image'
import useCartStore from '@/stores/cart.store'
import { nanoid } from 'nanoid'
import Link from 'next/link'
import React, { useState } from 'react'
import { BsArrowRight } from 'react-icons/bs'

interface ShippingCharge {
  _id: string
  title: string
  price: number
  visible: boolean
}

interface CheckoutOrderProps {
  shippingCharges: ShippingCharge[]
}

export default function CheckoutOrder({ shippingCharges }: CheckoutOrderProps) {
  const items = useCartStore((state) => state.items)
  const getTotalPrice = useCartStore((state) => state.getTotalPrice)
  const clearCart = useCartStore((state) => state.clearCart)

  const [isLoading, setIsLoading] = React.useState(false)
  const [isRedirecting, setIsRedirecting] = React.useState(false)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [selectedShipping, setSelectedShipping] = useState<string>(
    shippingCharges.length > 0 ? shippingCharges[0]._id : 'free'
  )

  // Simplified form fields
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [address, setAddress] = useState('')
  const [phoneError, setPhoneError] = useState('')

  // Validate phone number (11 digits)
  const validatePhoneNumber = (phone: string) => {
    const phoneRegex = /^[0-9]{11}$/
    if (!phoneRegex.test(phone)) {
      setPhoneError('Phone number must be exactly 11 digits')
      return false
    }
    setPhoneError('')
    return true
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '') // Only allow digits
    setPhoneNumber(value)
    if (value.length === 11) {
      validatePhoneNumber(value)
    }
  }

  // Get selected shipping charge price
  const getShippingPrice = () => {
    if (shippingCharges.length === 0) return 0
    const selected = shippingCharges.find((s) => s._id === selectedShipping)
    return selected ? selected.price : 0
  }

  // Calculate total with shipping
  const getFinalTotal = () => {
    return getTotalPrice() + getShippingPrice()
  }

  const handleCheckout = async () => {
    // Validate all required fields
    if (!fullName.trim()) {
      alert('Please enter your full name')
      return
    }

    if (!phoneNumber.trim()) {
      alert('Please enter your phone number')
      return
    }

    if (!validatePhoneNumber(phoneNumber)) {
      alert('Please enter a valid 11-digit phone number')
      return
    }

    if (!address.trim()) {
      alert('Please enter your address')
      return
    }

    if (!paymentMethod) {
      alert('Please select a payment method')
      return
    }

    // Only validate shipping selection if there are shipping charges
    if (shippingCharges.length > 0 && !selectedShipping) {
      alert('Please select a shipping method')
      return
    }

    setIsLoading(true)

    try {
      const orderNumber = nanoid(10)
      const selectedShippingCharge = shippingCharges.find(
        (s) => s._id === selectedShipping
      )

      const orderData = {
        orderNumber: orderNumber,
        customerName: fullName,
        customerPhone: phoneNumber,
        shippingAddress: {
          name: fullName,
          phone: phoneNumber,
          address: address
        },
        products: items.map((item) => ({
          _key: crypto.randomUUID(),
          product: {
            _type: 'reference' as const,
            _ref: item.product._id
          },
          quantity: item.quantity
        })),
        totalPrice: getFinalTotal(),
        currency: 'BDT',
        status: 'pending',
        orderDate: new Date().toISOString(),
        paymentMethod: paymentMethod,
        shippingCharge: selectedShippingCharge?.title || 'Free Shipping',
        shippingPrice: getShippingPrice()
      }

      const { createOrder } = await import('@/actions/createOrder')
      const result = await createOrder(orderData)

      if (!result.success) {
        throw new Error(result.error || 'Failed to create order')
      }

      setIsRedirecting(true)
      clearCart()
      window.location.href = `/success?order_number=${orderNumber}`
    } catch (error) {
      console.error(error)
      alert('There was an error processing your order. Please try again.')
      setIsLoading(false)
    }
  }

  if (isRedirecting) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <svg
          className="animate-spin h-10 w-10 text-lime-950 mb-4"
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
        <p className="text-lg font-medium">Processing to success page...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="py-10">
        <AskingQuestion
          width={200}
          height={200}
          className="text-blue-500 mx-auto"
        />
        <p className="text-center max-w-[40ch] mx-auto p-10 text-sm">
          There are no products in your cart. Add some from our{' '}
          <Link href="/" className="text-blue-500 hover:underline">
            catalog.
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="w-full flex gap-10 flex-col lg:flex-row bg-white p-5 sm:p-10">
      {/* Billing and Shipping Form */}
      <aside className="max-lg:border-t order-2 sm:order-1 flex-1 border-dotted border-stone-200 max-lg:pt-5">
        <div className="mt-3">
          <h3 className="font-medium mb-3">Customer Information</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs mb-1">Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2 border border-gray-300 bg-white outline-none rounded text-sm"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <label className="block text-xs mb-1">Phone Number *</label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={handlePhoneChange}
                maxLength={11}
                className={`w-full p-2 border ${phoneError ? 'border-red-500' : 'border-gray-300'} bg-white outline-none rounded text-sm`}
                placeholder="01XXXXXXXXX (11 digits)"
                required
              />
              {phoneError && (
                <p className="text-red-500 text-xs mt-1">{phoneError}</p>
              )}
            </div>

            <div>
              <label className="block text-xs mb-1">Full Address *</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="w-full p-2 border border-gray-300 bg-white outline-none rounded text-sm resize-none"
                placeholder="House/Flat, Street, Area, District"
                required
              />
            </div>
          </div>
        </div>

        {/* Shipping Method Section - Only show if there are shipping charges */}
        {shippingCharges.length > 0 && (
          <div className="mt-6 space-y-4">
            <h3 className="font-medium">Shipping Method *</h3>
            <div className="flex flex-col gap-3">
              {shippingCharges.map((charge) => (
                <label
                  key={charge._id}
                  className="flex items-center justify-between p-3 border border-gray-300 rounded cursor-pointer hover:border-lime-950 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={charge._id}
                      checked={selectedShipping === charge._id}
                      onChange={(e) => setSelectedShipping(e.target.value)}
                      className="appearance-none w-3 h-3 rounded-full border border-gray-400 checked:bg-lime-950 checked:ring-2 checked:ring-offset-2 checked:ring-lime-950 checked:border-transparent transition-colors cursor-pointer bg-white"
                    />
                    <span className="text-sm">{charge.title}</span>
                  </div>
                  <span className="text-sm font-medium">
                    {formatPriceBDT(charge.price)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Payment Method Section */}
        <div className="mt-6 space-y-4">
          <h3 className="font-medium">Payment Method *</h3>
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-2 cursor-pointer p-3 border border-gray-300 rounded hover:border-lime-950 transition-colors">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={paymentMethod === 'cod'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="appearance-none w-3 h-3 rounded-full border border-gray-400 checked:bg-lime-950 checked:ring-2 checked:ring-offset-2 checked:ring-lime-950 checked:border-transparent transition-colors cursor-pointer bg-white"
              />
              <span className="text-sm">Cash on Delivery</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-3 border border-gray-300 rounded hover:border-lime-950 transition-colors">
              <input
                type="radio"
                name="paymentMethod"
                value="online"
                checked={paymentMethod === 'online'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="appearance-none w-3 h-3 rounded-full border border-gray-400 checked:bg-lime-950 checked:ring-2 checked:ring-offset-2 checked:ring-lime-950 checked:border-transparent transition-colors cursor-pointer bg-white"
              />
              <span className="text-sm">Online Payment</span>
            </label>
          </div>

          {paymentMethod === 'online' && (
            <div className="text-sm bg-gray-50 p-3 rounded">
              <p className="font-medium mb-1">Pay with your bKash wallet</p>
              <p>01613930236 - Personal Account (Send Money - Bkash)</p>
              <p className="mt-1">Put your order ID as reference number</p>
            </div>
          )}
        </div>

        <button
          onClick={handleCheckout}
          disabled={isLoading}
          className="w-full disabled:justify-center disabled:opacity-50 flex justify-center gap-2 items-center p-3 px-4 transition-all rounded-sm bg-sky-500 text-lime-50 mt-5"
        >
          {isLoading ? (
            <>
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
              Placing order ...
            </>
          ) : (
            <>
              Place Order
              <BsArrowRight size={20} />
            </>
          )}
        </button>
      </aside>

      {/* Order Summary */}
      <div className="flex-1 order-1 sm:order-2">
        <ul className="flex flex-col w-full flex-grow divide-y divide-stone-700">
          {items.map((item) => {
            const totalPrice = item.quantity * (item.product.price ?? 0)
            return (
              <li
                key={item.product._id}
                className="py-3 gap-5 w-full flex items-center"
              >
                <div className="w-[80px] rounded-xl min-w-[80px] aspect-square overflow-hidden">
                  <picture>
                    <img
                      className="w-full h-full object-cover"
                      src={
                        item.product.images && item.product.images.length > 0
                          ? urlFor(item.product.images[0]).url()
                          : placeholderImage
                      }
                      alt={item.product.name}
                    />
                  </picture>
                </div>
                <div className="w-full">
                  <Link
                    className="hover:underline"
                    href={'/products/' + item.product.slug?.current}
                  >
                    <h3>{item.product.name}</h3>
                  </Link>
                  {Array.isArray(item.product.description) && (
                    <p className="text-xs text-stone-400 pt-2 line-clamp-2">
                      {item.product.description
                        ?.map((desc) =>
                          desc._type === 'block'
                            ? desc.children
                                ?.map((child) => child.text)
                                .join(' ')
                            : ' '
                        )
                        .join(' ')}
                    </p>
                  )}
                  <div className="flex pt-2 items-center gap-3">
                    <p className="text-sm flex-grow">
                      {formatPriceBDT(item.product.price ?? 0)} X{' '}
                      {item.quantity}
                    </p>
                    <div className="flex gap-2 items-center">
                      {formatPriceBDT(totalPrice)}
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="flex py-1 text-sm mt-3">
          <span className="flex flex-grow text-stone-600">Subtotal</span>
          <p>{formatPriceBDT(getTotalPrice())}</p>
        </div>
        <div className="flex py-1 text-sm">
          <span className="flex flex-grow text-stone-600">Shipping</span>
          <span>
            {getShippingPrice() > 0
              ? formatPriceBDT(getShippingPrice())
              : 'FREE'}
          </span>
        </div>
        <div className="flex py-1 text-sm border-t border-stone-300 pt-3 mt-3 font-medium">
          <span className="flex flex-grow text-black">Total</span>
          <p>{formatPriceBDT(getFinalTotal())}</p>
        </div>
      </div>
    </div>
  )
}
