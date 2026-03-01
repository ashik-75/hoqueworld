import { BasketIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const dropShipOrderType = defineType({
  name: 'dropShipOrder',
  title: 'Dropship Orders',
  type: 'document',
  icon: BasketIcon,
  fields: [
    defineField({
      name: 'invoice_number',
      title: 'Invoice Number',
      type: 'string',
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'customer_name',
      title: 'Customer Name',
      type: 'string',
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'customer_phone',
      title: 'Customer Phone',
      type: 'string',
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'delivery_area',
      title: 'Delivery Area',
      type: 'string',
      options: {
        list: [
          { title: 'Inside Dhaka', value: 'Inside-Dhaka' },
          { title: 'Outside Dhaka', value: 'Outside-Dhaka' }
        ]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'customer_address',
      title: 'Customer Address',
      type: 'string',
      validation: (Rule) => Rule.required().min(16).max(250)
    }),
    defineField({
      name: 'price',
      title: 'COD Amount (৳)',
      type: 'number',
      description:
        'Final cash on delivery amount (subtotal + delivery - discount - advance)',
      validation: (Rule) => Rule.required().min(0)
    }),
    defineField({
      name: 'discount',
      title: 'Discount (৳)',
      type: 'number',
      initialValue: 0,
      validation: (Rule) => Rule.required().min(0)
    }),
    defineField({
      name: 'advance',
      title: 'Advance Payment (৳)',
      type: 'number',
      initialValue: 0,
      validation: (Rule) => Rule.required().min(0)
    }),
    defineField({
      name: 'product_quantity',
      title: 'Total Product Quantity',
      type: 'number',
      validation: (Rule) => Rule.required().min(1)
    }),
    defineField({
      name: 'payment_type',
      title: 'Payment Type',
      type: 'string',
      initialValue: 'cod',
      options: {
        list: [{ title: 'Cash on Delivery', value: 'cod' }]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'order_type',
      title: 'Order Type',
      type: 'string',
      initialValue: 'dropshipping',
      options: {
        list: [{ title: 'Dropshipping', value: 'dropshipping' }]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'payment_gateway',
      title: 'Payment Gateway',
      type: 'string',
      options: {
        list: [
          { title: 'bKash', value: 'bkash' },
          { title: 'Nagad', value: 'nagad' },
          { title: 'Wallet', value: 'wallet' }
        ]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'transaction_id',
      title: 'Transaction ID',
      type: 'string',
      description: 'Required when payment gateway is bKash or Nagad'
    }),
    defineField({
      name: 'special_notes',
      title: 'Special Notes',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(200)
    }),
    defineField({
      name: 'products',
      title: 'Products',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'id',
              title: 'Banggomart Product ID',
              type: 'number',
              validation: (Rule) => Rule.required()
            }),
            defineField({
              name: 'price',
              title: 'Unit Price (৳)',
              type: 'number',
              validation: (Rule) => Rule.required().min(0)
            }),
            defineField({
              name: 'qty',
              title: 'Quantity',
              type: 'number',
              validation: (Rule) => Rule.required().min(1)
            }),
            defineField({
              name: 'color',
              title: 'Color',
              type: 'string',
              initialValue: ''
            }),
            defineField({
              name: 'size',
              title: 'Size',
              type: 'string',
              initialValue: ''
            })
          ],
          preview: {
            select: {
              id: 'id',
              price: 'price',
              qty: 'qty',
              color: 'color',
              size: 'size'
            },
            prepare({ id, price, qty, color, size }) {
              const variants = [color, size].filter(Boolean).join(', ')
              return {
                title: `Product #${id} × ${qty}`,
                subtitle: `৳${price} per unit${variants ? ` · ${variants}` : ''}`
              }
            }
          }
        })
      ]
    }),
    defineField({
      name: 'status',
      title: 'Order Status',
      type: 'string',
      initialValue: 'pending',
      options: {
        list: [
          { title: 'Pending', value: 'pending' },
          { title: 'Confirmed', value: 'confirmed' },
          { title: 'Shipped', value: 'shipped' },
          { title: 'Delivered', value: 'delivered' },
          { title: 'Cancelled', value: 'cancelled' }
        ]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'orderDate',
      title: 'Order Date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required()
    })
  ],
  preview: {
    select: {
      invoice: 'invoice_number',
      name: 'customer_name',
      price: 'price',
      phone: 'customer_phone',
      status: 'status'
    },
    prepare({ invoice, name, price, phone, status }) {
      const invoiceSnippet = invoice
        ? `${invoice.slice(0, 8)}...`
        : 'No invoice'
      return {
        title: `${name} (${invoiceSnippet})`,
        subtitle: `৳${price} · ${phone} · ${status}`,
        media: BasketIcon
      }
    }
  }
})
