import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// ─── Existing own-store order email (unchanged) ───────────────────────────────

interface OrderEmailData {
  orderNumber: string
  customerName: string
  customerPhone?: string
  shippingAddress: {
    name: string
    phone: string
    address: string
  }
  products: Array<{
    productName: string
    quantity: number
    price: number
  }>
  subtotal: number
  shippingCharge: string
  shippingPrice: number
  totalPrice: number
  currency: string
  paymentMethod: string
  orderDate: string
}

export async function sendOrderNotificationToOwner(
  orderData: OrderEmailData
): Promise<{ success: boolean; error?: string }> {
  try {
    const shopOwnerEmail = process.env.SHOP_OWNER_EMAIL || 'owner@example.com'

    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'orders@yourdomain.com',
      to: shopOwnerEmail,
      subject: `New Order Received - ${orderData.orderNumber}`,
      html: generateOrderEmailHTML(orderData)
    })

    if (error) {
      console.error('Error sending email:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Error sending order notification:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

function generateOrderEmailHTML(orderData: OrderEmailData): string {
  const productRows = orderData.products
    .map(
      (product) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${product.productName}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${product.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${orderData.currency} ${(product.price * product.quantity).toFixed(2)}</td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Order Notification</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h1 style="color: #1f2937; margin: 0 0 10px 0; font-size: 24px;">🎉 New Order Received!</h1>
          <p style="color: #6b7280; margin: 0; font-size: 14px;">A new order has been placed on your store</p>
        </div>

        <div style="background-color: #ffffff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Order Details</h2>
          <table style="width: 100%; margin-bottom: 15px;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; width: 40%;">Order Number:</td>
              <td style="padding: 8px 0; font-weight: bold;">${orderData.orderNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280;">Order Date:</td>
              <td style="padding: 8px 0;">${new Date(orderData.orderDate).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6b7280;">Payment Method:</td>
              <td style="padding: 8px 0; text-transform: uppercase;">${orderData.paymentMethod}</td>
            </tr>
          </table>
        </div>

        <div style="background-color: #ffffff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Customer Information</h2>
          <table style="width: 100%; margin-bottom: 15px;">
            <tr>
              <td style="padding: 8px 0; color: #6b7280; width: 40%;">Name:</td>
              <td style="padding: 8px 0; font-weight: bold;">${orderData.customerName}</td>
            </tr>
            ${orderData.customerPhone ? `<tr><td style="padding: 8px 0; color: #6b7280;">Phone:</td><td style="padding: 8px 0;">${orderData.customerPhone}</td></tr>` : ''}
          </table>
          <h3 style="color: #1f2937; margin: 20px 0 10px 0; font-size: 16px;">Shipping Address:</h3>
          <p style="margin: 5px 0; padding: 12px; background-color: #f9fafb; border-radius: 4px;">
            <strong>${orderData.shippingAddress.name}</strong><br>
            Phone: ${orderData.shippingAddress.phone}<br>
            ${orderData.shippingAddress.address}
          </p>
        </div>

        <div style="background-color: #ffffff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Order Items</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #f9fafb;">
                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb; color: #6b7280;">Product</th>
                <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb; color: #6b7280;">Qty</th>
                <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e5e7eb; color: #6b7280;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${productRows}</tbody>
          </table>
          <div style="margin-top: 20px;">
            <table style="width: 100%;">
              <tr>
                <td style="padding: 8px 0; text-align: right; color: #6b7280;">Subtotal:</td>
                <td style="padding: 8px 0; text-align: right; width: 150px;">${orderData.currency} ${orderData.subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; text-align: right; color: #6b7280;">Shipping (${orderData.shippingCharge}):</td>
                <td style="padding: 8px 0; text-align: right;">${orderData.shippingPrice > 0 ? `${orderData.currency} ${orderData.shippingPrice.toFixed(2)}` : 'FREE'}</td>
              </tr>
              <tr style="border-top: 2px solid #e5e7eb;">
                <td style="padding: 15px 0 0 0; text-align: right; font-weight: bold; font-size: 18px; color: #1f2937;">Total:</td>
                <td style="padding: 15px 0 0 0; text-align: right; font-weight: bold; font-size: 18px; color: #3b82f6;">${orderData.currency} ${orderData.totalPrice.toFixed(2)}</td>
              </tr>
            </table>
          </div>
        </div>

        <div style="background-color: #eff6ff; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6;">
          <p style="margin: 0; color: #1e40af; font-size: 14px;">
            <strong>Action Required:</strong> Please process this order and update the order status accordingly.
          </p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px;">
          <p style="margin: 5px 0;">This is an automated notification from your e-commerce store.</p>
          <p style="margin: 5px 0;">Please do not reply to this email.</p>
        </div>
      </body>
    </html>
  `
}

// ─── Dropship order email ─────────────────────────────────────────────────────

interface DropshipOrderEmailData {
  invoice_number: string
  customer_name: string
  customer_phone: string
  delivery_area: 'Inside-Dhaka' | 'Outside-Dhaka'
  customer_address: string
  price: number
  discount: number
  advance: number
  payment_gateway: string
  transaction_id?: string
  special_notes?: string
  products: Array<{
    id: number
    price: number
    qty: number
    color: string
    size: string
  }>
  orderDate: string
}

export async function sendDropshipOrderNotification(
  data: DropshipOrderEmailData
): Promise<{ success: boolean; error?: string }> {
  try {
    const shopOwnerEmail = process.env.SHOP_OWNER_EMAIL || 'owner@example.com'

    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'orders@yourdomain.com',
      to: shopOwnerEmail,
      subject: `📦 New Dropship Order - ${data.invoice_number}`,
      html: generateDropshipEmailHTML(data)
    })

    if (error) {
      console.error('Dropship email error:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Error sending dropship email:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

function generateDropshipEmailHTML(data: DropshipOrderEmailData): string {
  const deliveryCharge = data.delivery_area === 'Inside-Dhaka' ? 60 : 120
  const subtotal = data.price + data.discount + data.advance - deliveryCharge

  const productRows = data.products
    .map((p) => {
      const variants = [p.color, p.size].filter(Boolean).join(', ')
      return `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
          Product #${p.id}
          ${variants ? `<span style="color:#6b7280; font-size:12px;"> · ${variants}</span>` : ''}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${p.qty}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">৳${p.price.toLocaleString()}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">৳${(p.price * p.qty).toLocaleString()}</td>
      </tr>`
    })
    .join('')

  const gatewayLabel: Record<string, string> = {
    bkash: 'bKash',
    nagad: 'Nagad',
    wallet: 'Wallet'
  }

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Dropship Order</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 620px; margin: 0 auto; padding: 20px;">

        <!-- Header -->
        <div style="background: linear-gradient(135deg, #0ea5e9, #0284c7); padding: 24px 20px; border-radius: 10px; margin-bottom: 24px;">
          <h1 style="color: #fff; margin: 0 0 6px 0; font-size: 22px;">📦 New Dropship Order!</h1>
          <p style="color: #bae6fd; margin: 0; font-size: 13px;">
            Invoice: <strong style="color:#fff;">${data.invoice_number}</strong> &nbsp;·&nbsp;
            ${new Date(data.orderDate).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        <!-- Customer Info -->
        <div style="background:#fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 16px;">
          <h2 style="color:#1f2937; margin: 0 0 14px 0; font-size: 16px; border-bottom: 2px solid #0ea5e9; padding-bottom: 8px;">Customer Information</h2>
          <table style="width:100%;">
            <tr>
              <td style="padding: 7px 0; color:#6b7280; width:40%;">Name:</td>
              <td style="padding: 7px 0; font-weight:bold;">${data.customer_name}</td>
            </tr>
            <tr>
              <td style="padding: 7px 0; color:#6b7280;">Phone:</td>
              <td style="padding: 7px 0;">${data.customer_phone}</td>
            </tr>
            <tr>
              <td style="padding: 7px 0; color:#6b7280;">Delivery Area:</td>
              <td style="padding: 7px 0;">
                <span style="background:${data.delivery_area === 'Inside-Dhaka' ? '#dbeafe' : '#fef3c7'}; color:${data.delivery_area === 'Inside-Dhaka' ? '#1d4ed8' : '#92400e'}; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 600;">
                  ${data.delivery_area === 'Inside-Dhaka' ? '🏙️ Inside Dhaka' : '🗺️ Outside Dhaka'}
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding: 7px 0; color:#6b7280; vertical-align:top;">Address:</td>
              <td style="padding: 7px 0;">${data.customer_address}</td>
            </tr>
            ${
              data.special_notes
                ? `
            <tr>
              <td style="padding: 7px 0; color:#6b7280; vertical-align:top;">Special Notes:</td>
              <td style="padding: 7px 0; font-style:italic; color:#4b5563;">${data.special_notes}</td>
            </tr>`
                : ''
            }
          </table>
        </div>

        <!-- Payment Info -->
        <div style="background:#fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 16px;">
          <h2 style="color:#1f2937; margin: 0 0 14px 0; font-size: 16px; border-bottom: 2px solid #0ea5e9; padding-bottom: 8px;">Payment Details</h2>
          <table style="width:100%;">
            <tr>
              <td style="padding: 7px 0; color:#6b7280; width:40%;">Payment Type:</td>
              <td style="padding: 7px 0; font-weight: bold;">Cash on Delivery (COD)</td>
            </tr>
            <tr>
              <td style="padding: 7px 0; color:#6b7280;">Payment Gateway:</td>
              <td style="padding: 7px 0;">${gatewayLabel[data.payment_gateway] ?? data.payment_gateway}</td>
            </tr>
            ${
              data.transaction_id
                ? `
            <tr>
              <td style="padding: 7px 0; color:#6b7280;">Transaction ID:</td>
              <td style="padding: 7px 0; font-family: monospace; background:#f9fafb; padding: 4px 8px; border-radius: 4px;">${data.transaction_id}</td>
            </tr>`
                : ''
            }
          </table>
        </div>

        <!-- Products -->
        <div style="background:#fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 16px;">
          <h2 style="color:#1f2937; margin: 0 0 14px 0; font-size: 16px; border-bottom: 2px solid #0ea5e9; padding-bottom: 8px;">Ordered Products</h2>
          <table style="width:100%; border-collapse: collapse;">
            <thead>
              <tr style="background:#f9fafb;">
                <th style="padding: 10px 12px; text-align: left; border-bottom: 2px solid #e5e7eb; color:#6b7280; font-size: 13px;">Product</th>
                <th style="padding: 10px 12px; text-align: center; border-bottom: 2px solid #e5e7eb; color:#6b7280; font-size: 13px;">Qty</th>
                <th style="padding: 10px 12px; text-align: right; border-bottom: 2px solid #e5e7eb; color:#6b7280; font-size: 13px;">Unit Price</th>
                <th style="padding: 10px 12px; text-align: right; border-bottom: 2px solid #e5e7eb; color:#6b7280; font-size: 13px;">Total</th>
              </tr>
            </thead>
            <tbody>${productRows}</tbody>
          </table>

          <!-- Price Summary -->
          <div style="margin-top: 20px; border-top: 1px solid #e5e7eb; padding-top: 16px;">
            <table style="width: 100%;">
              <tr>
                <td style="padding: 6px 0; text-align: right; color:#6b7280;">Products Subtotal:</td>
                <td style="padding: 6px 0; text-align: right; width: 130px;">৳${subtotal.toLocaleString()}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; text-align: right; color:#6b7280;">Delivery Charge (${data.delivery_area === 'Inside-Dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}):</td>
                <td style="padding: 6px 0; text-align: right;">+৳${deliveryCharge}</td>
              </tr>
              ${
                data.discount > 0
                  ? `
              <tr>
                <td style="padding: 6px 0; text-align: right; color:#16a34a;">Discount:</td>
                <td style="padding: 6px 0; text-align: right; color:#16a34a;">-৳${data.discount.toLocaleString()}</td>
              </tr>`
                  : ''
              }
              ${
                data.advance > 0
                  ? `
              <tr>
                <td style="padding: 6px 0; text-align: right; color:#2563eb;">Advance Paid:</td>
                <td style="padding: 6px 0; text-align: right; color:#2563eb;">-৳${data.advance.toLocaleString()}</td>
              </tr>`
                  : ''
              }
              <tr style="border-top: 2px solid #e5e7eb;">
                <td style="padding: 14px 0 0 0; text-align: right; font-weight: bold; font-size: 17px; color:#1f2937;">COD Amount:</td>
                <td style="padding: 14px 0 0 0; text-align: right; font-weight: bold; font-size: 17px; color:#0ea5e9;">৳${data.price.toLocaleString()}</td>
              </tr>
            </table>
          </div>
        </div>

        <!-- Action Banner -->
        <div style="background:#f0fdf4; padding: 14px 16px; border-radius: 8px; border-left: 4px solid #22c55e; margin-bottom: 24px;">
          <p style="margin: 0; color:#166534; font-size: 13px;">
            <strong>✅ Order Submitted to Banggomart.</strong> This order has been transferred to Banggomart for fulfilment. Monitor the status in your Sanity dashboard.
          </p>
        </div>

        <!-- Footer -->
        <div style="text-align: center; color:#9ca3af; font-size: 12px; border-top: 1px solid #e5e7eb; padding-top: 20px;">
          <p style="margin: 4px 0;">Automated dropship order notification.</p>
          <p style="margin: 4px 0;">Please do not reply to this email.</p>
        </div>
      </body>
    </html>
  `
}
