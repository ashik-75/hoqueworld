'use server'

import { sendDropshipOrderNotification } from '@/lib/email'
import { backendClient } from '@/sanity/lib/backendClient'
import axios from 'axios'

// ─── Types ───────────────────────────────────────────────────────────────────

interface OrderProduct {
  id: number
  price: number
  qty: number
  color: string
  size: string
}

export interface PlaceDropshipOrderPayload {
  invoice_number: string
  customer_name: string
  customer_phone: string
  delivery_area: 'Inside-Dhaka' | 'Outside-Dhaka'
  customer_address: string
  price: number // COD amount
  discount: number
  advance: number
  product_quantity: number
  payment_type: 'cod'
  order_type: 'dropshipping'
  special_notes?: string
  payment_gateway: 'bkash' | 'nagad' | 'wallet'
  transaction_id?: string
  products: OrderProduct[]
}

// ─── Action ──────────────────────────────────────────────────────────────────

export async function placeDropshipOrder(
  payload: PlaceDropshipOrderPayload
): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Send order to Banggomart API
    const banggoResponse = await axios.post(
      'https://cmp.banggomart.com/api/create-order',
      payload,
      {
        headers: {
          appKey: process.env.API_KEY as string,
          appSecret: process.env.API_SECRET as string,
          username: process.env.API_USERNAME as string,
          'Content-Type': 'application/json'
        }
      }
    )

    const banggoMessage: string =
      banggoResponse.data?.message ?? 'Order has been created'

    // 2. Save order to Sanity (dropShipOrder schema)
    try {
      await backendClient.create({
        _type: 'dropShipOrder',
        invoice_number: payload.invoice_number,
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        delivery_area: payload.delivery_area,
        customer_address: payload.customer_address,
        price: payload.price,
        discount: payload.discount,
        advance: payload.advance,
        product_quantity: payload.product_quantity,
        payment_type: payload.payment_type,
        order_type: payload.order_type,
        payment_gateway: payload.payment_gateway,
        transaction_id: payload.transaction_id ?? null,
        special_notes: payload.special_notes ?? null,
        products: payload.products.map((p) => ({
          _key: `${p.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          id: p.id,
          price: p.price,
          qty: p.qty,
          color: p.color,
          size: p.size
        })),
        status: 'pending',
        orderDate: new Date().toISOString()
      })
    } catch (sanityError) {
      // Log but don't fail — Banggomart already accepted the order
      console.error('Failed to save order to Sanity:', sanityError)
    }

    // 3. Send email notification to shop owner
    try {
      await sendDropshipOrderNotification({
        invoice_number: payload.invoice_number,
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        delivery_area: payload.delivery_area,
        customer_address: payload.customer_address,
        price: payload.price,
        discount: payload.discount,
        advance: payload.advance,
        payment_gateway: payload.payment_gateway,
        transaction_id: payload.transaction_id,
        special_notes: payload.special_notes,
        products: payload.products,
        orderDate: new Date().toISOString()
      })
    } catch (emailError) {
      // Log but don't fail
      console.error('Failed to send order notification email:', emailError)
    }

    return { success: true, message: banggoMessage }
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Failed to place order'
    console.error('Place order error:', error.response?.data || error.message)
    return { success: false, message }
  }
}
