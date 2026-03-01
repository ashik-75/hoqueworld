'use server'

import axios from 'axios'
import { PlaceOrderPayload, PlaceOrderResponse } from './place-order.types'

export async function placeOrder(
  payload: PlaceOrderPayload
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await axios.post<PlaceOrderResponse>(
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

    return { success: true, message: response.data.message }
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Failed to place order'
    console.error(
      'Place order error:',
      error.response?.data || error.message,
      message
    )
    return { success: false, message }
  }
}
