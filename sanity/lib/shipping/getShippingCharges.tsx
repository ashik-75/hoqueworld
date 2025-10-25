import { defineQuery } from 'next-sanity'
import { sanityCdnFetch } from '../live'

export const getShippingCharges = async ({
  visibleOnly = true
}: {
  visibleOnly?: boolean
} = {}) => {
  let filters = `_type == "shippingCharge"`

  if (visibleOnly) {
    filters += ` && visible == true`
  }

  const GET_SHIPPING_CHARGES_QUERY = defineQuery(`
    *[${filters}]{
      _id,
      title,
      price,
      visible
    } | order(price asc)
  `)

  try {
    const shippingCharges = await sanityCdnFetch({
      query: GET_SHIPPING_CHARGES_QUERY,
      params: {}
    })

    return shippingCharges.data || []
  } catch (error) {
    console.error(error)
    return []
  }
}
