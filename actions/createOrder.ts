'use server'

import { sendOrderNotificationToOwner } from '@/lib/email'
import { backendClient } from '@/sanity/lib/backendClient'

interface ShippingAddress {
  name: string
  phone: string
  address: string
}

interface OrderData {
  orderNumber: string
  customerName: string
  customerPhone?: string
  shippingAddress: ShippingAddress
  products: Array<{
    _key: string
    product: {
      _type: 'reference'
      _ref: string
    }
    quantity: number
  }>
  totalPrice: number
  currency: string
  status: string
  orderDate: string
  paymentMethod: string
  shippingCharge: string
  shippingPrice: number
}

export async function createOrder(
  orderData: OrderData
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  try {
    // Fetch product details (including current stock)
    const productIds = orderData.products.map((p) => p.product._ref)
    const products = await backendClient.fetch<
      Array<{ _id: string; name: string; price: number; stock: number }>
    >(
      `*[_type == "product" && _id in $ids]{
        _id,
        name,
        price,
        stock
      }`,
      { ids: productIds }
    )

    // Validate stock availability before creating order
    const stockErrors: string[] = []
    for (const orderProduct of orderData.products) {
      const product = products.find((p) => p._id === orderProduct.product._ref)
      if (!product) {
        stockErrors.push(`Product not found`)
        continue
      }

      const currentStock = product.stock || 0
      if (currentStock < orderProduct.quantity) {
        stockErrors.push(
          `${product.name}: Only ${currentStock} in stock, but ${orderProduct.quantity} requested`
        )
      }
    }

    // If there are stock errors, return them
    if (stockErrors.length > 0) {
      return {
        success: false,
        error: `Insufficient stock: ${stockErrors.join('; ')}`
      }
    }

    // Create the order in Sanity
    const order = await backendClient.create({
      _type: 'order',
      ...orderData
    })

    // Update stock for each product
    const stockUpdatePromises = orderData.products.map(async (orderProduct) => {
      const product = products.find((p) => p._id === orderProduct.product._ref)
      if (!product) return

      const newStock = (product.stock || 0) - orderProduct.quantity

      // Update the product stock
      await backendClient
        .patch(orderProduct.product._ref)
        .set({ stock: newStock })
        .commit()
    })

    // Wait for all stock updates to complete
    await Promise.all(stockUpdatePromises)
    // console.log('Stock updated successfully for all products')

    // Map products with quantities for email
    const productsForEmail = orderData.products.map((orderProduct) => {
      const product = products.find((p) => p._id === orderProduct.product._ref)
      return {
        productName: product?.name || 'Unknown Product',
        quantity: orderProduct.quantity,
        price: product?.price || 0
      }
    })

    // Calculate subtotal (total without shipping)
    const subtotal = orderData.totalPrice - orderData.shippingPrice

    // Send email notification to shop owner
    try {
      await sendOrderNotificationToOwner({
        orderNumber: orderData.orderNumber,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        shippingAddress: orderData.shippingAddress,
        products: productsForEmail,
        subtotal: subtotal,
        shippingCharge: orderData.shippingCharge,
        shippingPrice: orderData.shippingPrice,
        totalPrice: orderData.totalPrice,
        currency: orderData.currency,
        paymentMethod: orderData.paymentMethod,
        orderDate: orderData.orderDate
      })
      console.log('Order notification email sent successfully')
    } catch (emailError) {
      // Log email error but don't fail the order creation
      console.error('Failed to send order notification email:', emailError)
    }

    return { success: true, orderId: order._id }
  } catch (error) {
    console.error('Error creating order:', error)
    return { success: false, error: 'Failed to create order' }
  }
}
