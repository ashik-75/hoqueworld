import { RocketIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const shippingChargeType = defineType({
  name: 'shippingCharge',
  title: 'Shipping Charges',
  type: 'document',
  icon: RocketIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description:
        'Name of the shipping method (e.g., "Inside Dhaka", "Outside Dhaka")',
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      description: 'Shipping charge amount',
      validation: (Rule) => Rule.required().min(0)
    }),
    defineField({
      name: 'visible',
      title: 'Visible',
      type: 'boolean',
      description: 'Show this shipping option to customers',
      initialValue: true
    })
  ],
  preview: {
    select: {
      title: 'title',
      price: 'price',
      visible: 'visible'
    },
    prepare(selection) {
      const status = selection.visible ? '✓ Active' : '✗ Hidden'
      return {
        title: selection.title,
        subtitle: `৳${selection.price} - ${status}`,
        media: RocketIcon
      }
    }
  }
})
