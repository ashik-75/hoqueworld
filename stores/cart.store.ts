import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface cartProductType {
  id: string
  price: number
  stock: number
  name: string
  storeType?: 'dropship' | 'own'
  image?: string
  slug?: string
}

export interface CartItem {
  product: cartProductType
  quantity: number
}

interface CartState {
  items: CartItem[]
  addItem: (product: cartProductType) => boolean
  removeItem: (productId: string) => void
  clearCart: () => void
  getTotalPrice: () => number
  getItemCount: (productId: string) => number
  getGroupedItems: () => CartItem[]
}

const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      // add item to cart with stock validation
      addItem: (product) => {
        const currentItem = get().items.find(
          (item) => item.product.id === product.id
        )
        const currentQuantity = currentItem ? currentItem.quantity : 0
        const productStock = product.stock ?? 0

        // Check if adding one more item would exceed stock
        if (currentQuantity >= productStock) {
          return false // Cannot add, stock limit reached
        }

        set((state) => {
          const alreadyInCart = state.items.find(
            (item) => item.product.id === product.id
          )

          if (!alreadyInCart)
            return { items: [...state.items, { product, quantity: 1 }] }

          return {
            items: state.items.map((item) =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          }
        })

        return true // Successfully added
      },

      // remove item from cart
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.reduce((acc, item) => {
            if (item.product.id !== productId) acc.push(item)
            else if (item.quantity > 1)
              acc.push({ ...item, quantity: item.quantity - 1 })
            return acc
          }, [] as CartItem[])
        })),

      // clear cart
      clearCart: () => set({ items: [] }),

      // get total price
      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + (item.product.price ?? 0) * item.quantity,
          0
        )
      },

      // get item count
      getItemCount: (productId) => {
        const item = get().items.find((item) => item.product.id === productId)
        return item ? item.quantity : 0
      },

      // get grouped items
      getGroupedItems: () => get().items
    }),
    {
      name: 'cart-storage'
    }
  )
)

export default useCartStore
