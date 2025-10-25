import { getShippingCharges } from '@/sanity/lib/shipping/getShippingCharges'
import CheckoutOrder from './@checkout-order'

const Checkout = async () => {
  const shippingCharges = await getShippingCharges()

  return <CheckoutOrder shippingCharges={shippingCharges} />
}

export default Checkout
