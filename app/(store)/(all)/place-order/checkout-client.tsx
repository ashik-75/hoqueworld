'use client'

import { placeDropshipOrder } from '@/actions/createDropshipOrder'
import useCartStore from '@/stores/cart.store'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { placeOrder } from './action'
import { DeliveryArea, PaymentGateway } from './place-order.types'

// ─── helpers ────────────────────────────────────────────────────────────────

function generateInvoiceNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `BM-${timestamp}-${random}`
}

const DELIVERY_CHARGES: Record<DeliveryArea, number> = {
  'Inside-Dhaka': 60,
  'Outside-Dhaka': 120
}

// ─── component ───────────────────────────────────────────────────────────────

export default function CheckoutClient() {
  const router = useRouter()
  const cartItems = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)

  // ── form state ──────────────────────────────────────────────────────────
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deliveryArea, setDeliveryArea] = useState<DeliveryArea>('Inside-Dhaka')
  const [customerAddress, setCustomerAddress] = useState('')
  const [discount, setDiscount] = useState(0)
  const [advance, setAdvance] = useState(0)
  const [specialNotes, setSpecialNotes] = useState('')
  const [paymentGateway, setPaymentGateway] = useState<PaymentGateway>('bkash')
  const [transactionId, setTransactionId] = useState('')

  // ── ui state ────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // ── derived values ──────────────────────────────────────────────────────
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const deliveryCharge = DELIVERY_CHARGES[deliveryArea]
  const codAmount = Math.max(0, subtotal + deliveryCharge - discount - advance)
  const requiresTransactionId =
    paymentGateway === 'bkash' || paymentGateway === 'nagad'

  // ── validation ──────────────────────────────────────────────────────────
  function validate(): string | null {
    if (!customerName.trim()) return 'Customer name is required'
    if (!/^\d{11}$/.test(customerPhone))
      return 'Phone number must be exactly 11 digits'
    if (!customerAddress.trim()) return 'Delivery address is required'
    if (customerAddress.trim().length < 16)
      return 'Delivery address must be at least 16 characters'
    if (customerAddress.length > 250)
      return 'Address must be under 250 characters'
    if (specialNotes.length > 200)
      return 'Special notes must be under 200 characters'
    if (requiresTransactionId && !transactionId.trim())
      return `Transaction ID is required for ${paymentGateway}`
    if (cartItems.length === 0) return 'Your cart is empty'
    return null
  }

  // ── submit ──────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)

    const products = cartItems.map((item) => ({
      id: Number(item.product.id),
      price: item.product.price,
      qty: item.quantity,
      color: '',
      size: ''
    }))

    const payload = {
      invoice_number: generateInvoiceNumber(),
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      delivery_area: deliveryArea,
      customer_address: customerAddress.trim(),
      price: codAmount,
      discount,
      advance,
      product_quantity: totalQuantity,
      payment_type: 'cod' as const,
      order_type: 'dropshipping' as const,
      special_notes: specialNotes.trim() || undefined,
      payment_gateway: paymentGateway,
      transaction_id: requiresTransactionId ? transactionId.trim() : undefined,
      products
    }

    // 1. Send order to Banggomart
    const result = await placeOrder(payload)

    if (!result.success) {
      setError(result.message)
      setLoading(false)
      return
    }

    // 2. Save to Sanity + send email notification (non-blocking on failure)
    placeDropshipOrder(payload).catch((err) =>
      console.error('Sanity/email save failed:', err)
    )

    setLoading(false)
    setSuccess(true)
    clearCart()
  }

  // ── success screen ──────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-zinc-50">
        <div className="bg-white rounded-xl border border-zinc-100 shadow-sm p-10 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-zinc-800">Order Placed!</h2>
          <p className="text-zinc-500 text-sm">
            Your order has been successfully submitted. You'll receive a
            confirmation shortly.
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-4 w-full bg-sky-500 hover:bg-sky-600 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  // ── main form ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-zinc-800 mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
            {/* ── Left Column ─────────────────────────────────────────── */}
            <div className="space-y-6">
              {/* Customer Info */}
              <section className="bg-white rounded-xl border border-zinc-100 p-6 space-y-5">
                <h2 className="font-semibold text-zinc-700 text-base">
                  Customer Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Abdul Jobbar"
                      maxLength={100}
                      className="w-full border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 placeholder-zinc-300 focus:outline-none focus:ring-2 focus:ring-sky-400 bg-transparent focus:border-transparent transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) =>
                        setCustomerPhone(
                          e.target.value.replace(/\D/g, '').slice(0, 11)
                        )
                      }
                      placeholder="01XXXXXXXXX"
                      className="w-full border border-zinc-200 bg-transparent rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 placeholder-zinc-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
                    />
                    <p className="text-[11px] text-zinc-400">
                      {customerPhone.length}/11 digits
                    </p>
                  </div>
                </div>

                {/* Delivery Area */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                    Delivery Area <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['Inside-Dhaka', 'Outside-Dhaka'] as DeliveryArea[]).map(
                      (area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setDeliveryArea(area)}
                          className={`py-3 rounded-lg border text-sm font-medium transition-all ${
                            deliveryArea === area
                              ? 'border-sky-500 bg-sky-50 text-sky-600'
                              : 'border-zinc-200 text-zinc-500 hover:border-zinc-300'
                          }`}
                        >
                          {area === 'Inside-Dhaka'
                            ? '🏙️ Inside Dhaka'
                            : '🗺️ Outside Dhaka'}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                    Delivery Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Uttara, Sector-9, Road-1/A, House-6, Level-3"
                    maxLength={250}
                    rows={3}
                    className={`w-full border bg-transparent rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 placeholder-zinc-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition resize-none ${
                      customerAddress.length > 0 &&
                      customerAddress.trim().length < 16
                        ? 'border-red-300 focus:ring-red-400'
                        : 'border-zinc-200'
                    }`}
                  />
                  <div className="flex items-center justify-between">
                    {customerAddress.length > 0 &&
                    customerAddress.trim().length < 16 ? (
                      <p className="text-[11px] text-red-500">
                        Minimum 16 characters (
                        {16 - customerAddress.trim().length} more needed)
                      </p>
                    ) : (
                      <p className="text-[11px] text-zinc-400">
                        Minimum 16 characters
                      </p>
                    )}
                    <p className="text-[11px] text-zinc-400">
                      {customerAddress.length}/250
                    </p>
                  </div>
                </div>

                {/* Special Notes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                    Special Notes{' '}
                    <span className="text-zinc-300">(optional)</span>
                  </label>
                  <textarea
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Any special instructions for Banggomart..."
                    maxLength={200}
                    rows={2}
                    className="w-full bg-transparent border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 placeholder-zinc-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition resize-none"
                  />
                  <p className="text-[11px] text-zinc-400">
                    {specialNotes.length}/200 characters
                  </p>
                </div>
              </section>

              {/* Payment */}
              <section className="bg-white rounded-xl border border-zinc-100 p-6 space-y-5">
                <h2 className="font-semibold text-zinc-700 text-base">
                  Payment
                </h2>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                    Payment Gateway <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-zinc-400 mb-2">
                    Delivery charge is paid to Banggomart via this method
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {(
                      [
                        { value: 'bkash', label: 'bKash', emoji: '💳' },
                        { value: 'nagad', label: 'Nagad', emoji: '📱' },
                        { value: 'wallet', label: 'Wallet', emoji: '👛' }
                      ] as {
                        value: PaymentGateway
                        label: string
                        emoji: string
                      }[]
                    ).map((gw) => (
                      <button
                        key={gw.value}
                        type="button"
                        onClick={() => setPaymentGateway(gw.value)}
                        className={`py-3 rounded-lg border text-sm font-medium transition-all flex flex-col items-center gap-1 ${
                          paymentGateway === gw.value
                            ? 'border-sky-500 bg-sky-50 text-sky-600'
                            : 'border-zinc-200 text-zinc-500 hover:border-zinc-300'
                        }`}
                      >
                        <span className="text-lg">{gw.emoji}</span>
                        {gw.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Transaction ID — required for bkash/nagad */}
                {requiresTransactionId && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                      Transaction ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. CKAPI100000"
                      className="w-full bg-transparent border border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 placeholder-zinc-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
                    />
                    <p className="text-[11px] text-zinc-400">
                      Enter the transaction ID after paying via {paymentGateway}
                    </p>
                  </div>
                )}
              </section>

              {/* Pricing adjustments */}
              <section className="bg-white rounded-xl border border-zinc-100 p-6 space-y-4">
                <h2 className="font-semibold text-zinc-700 text-base">
                  Adjustments
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                      Discount (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={discount}
                      onChange={(e) =>
                        setDiscount(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full border bg-transparent border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
                      Advance Payment (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={advance}
                      onChange={(e) =>
                        setAdvance(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full border bg-transparent border-zinc-200 rounded-lg px-3.5 py-2.5 text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* ── Right Column: Order Summary ──────────────────────────── */}
            <div className="space-y-6">
              <section className="bg-white rounded-xl border border-zinc-100 p-6 space-y-5 sticky top-6">
                <h2 className="font-semibold text-zinc-700 text-base">
                  Order Summary
                </h2>

                {/* Cart items */}
                {cartItems.length === 0 ? (
                  <p className="text-sm text-zinc-400 text-center py-4">
                    Your cart is empty
                  </p>
                ) : (
                  <ul className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {cartItems.map((item) => (
                      <li
                        key={item.product.id}
                        className="flex items-center gap-3"
                      >
                        <div className="relative w-12 h-12 rounded-md border border-zinc-100 bg-zinc-50 shrink-0 overflow-hidden">
                          <Image
                            src={
                              item.product.image ||
                              '/image/placeholder_image.jpg'
                            }
                            alt={item.product.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-zinc-700 line-clamp-2">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-zinc-800 shrink-0">
                          ৳
                          {(
                            item.product.price * item.quantity
                          ).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="border-t border-zinc-100 pt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-zinc-500">
                    <span>Subtotal ({totalQuantity} items)</span>
                    <span>৳{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500">
                    <span>
                      Delivery charge
                      <span className="ml-1.5 text-[11px] text-zinc-400">
                        (
                        {deliveryArea === 'Inside-Dhaka'
                          ? 'Inside Dhaka'
                          : 'Outside Dhaka'}
                        )
                      </span>
                    </span>
                    <span>+৳{deliveryCharge}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-৳{discount.toLocaleString()}</span>
                    </div>
                  )}
                  {advance > 0 && (
                    <div className="flex justify-between text-blue-600">
                      <span>Advance Paid</span>
                      <span>-৳{advance.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-zinc-800 text-base border-t border-zinc-100 pt-2.5">
                    <span>COD Amount</span>
                    <span className="text-sky-500">
                      ৳{codAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                    <svg
                      className="w-4 h-4 text-red-500 mt-0.5 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <p className="text-xs text-red-600">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || cartItems.length === 0}
                  className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg
                        className="w-4 h-4 animate-spin"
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
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                      Placing Order...
                    </>
                  ) : (
                    'Place Order'
                  )}
                </button>
              </section>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
