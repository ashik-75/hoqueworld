export type DeliveryArea = 'Inside-Dhaka' | 'Outside-Dhaka'
export type PaymentGateway = 'bkash' | 'nagad' | 'wallet'

export interface OrderProduct {
  id: number
  price: number
  qty: number
  color?: string
  size?: string
}

export interface PlaceOrderPayload {
  invoice_number: string
  customer_name: string
  customer_phone: string
  delivery_area: DeliveryArea
  customer_address: string
  price: number
  discount: number
  advance: number
  product_quantity: number
  payment_type: 'cod'
  order_type: 'dropshipping'
  special_notes?: string
  payment_gateway: PaymentGateway
  transaction_id?: string
  products: OrderProduct[]
}

export interface CartItem {
  id: string
  name: string
  price: number
  image: string
  stock: number
  quantity: number
  storeType: string
}

export interface PlaceOrderResponse {
  message: string
}
