import { type SchemaTypeDefinition } from 'sanity'

import { blockContentType } from './blockContentType'
import { categoryType } from './categoryType'
import { dropShipOrderType } from './dropShipOrderType'
import { orderType } from './orderType'
import { productType } from './productType'
import { shippingChargeType } from './shippingType'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    blockContentType,
    categoryType,
    productType,
    orderType,
    shippingChargeType,
    dropShipOrderType
  ]
}
