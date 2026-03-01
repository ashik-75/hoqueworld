export interface ProductResponse {
  imagePath: string
  products: ProductsPagination
}

export interface ProductsPagination {
  current_page: number
  data: Product[]
  first_page_url: string
  from: number
  last_page: number
  last_page_url: string
  links: PaginationLink[]
  next_page_url: string | null
  path: string
  per_page: number
  prev_page_url: string | null
  to: number
  total: number
}

export interface PaginationLink {
  url: string | null
  label: string
  active: boolean
}

export interface Product {
  id: number
  temp_id: number | null
  is_dropshipping: string
  b_product_id: number | null
  cat_id: string
  sub_cat_id: string | null
  vendor_id: number | null
  brand_id: number | null
  is_variable: string
  is_custom: string
  name: string
  slug: string
  qty: string
  regular_price: string
  discount_price: string
  buy_price: string
  wholesale_price: string
  inside_dhaka: string | null
  outside_dhaka: string | null
  product_code: string | null
  stock: string | null
  short_description: string | null
  long_description: string | null
  vat_tax: string | null
  image: string
  product_type: string
  status: string
  created_at: string
  updated_at: string
  product_address: string | null
  shipping_to: string | null
  shipping_charge: string | null
  delivery_time: string | null
  seo_title: string | null
  seo_description: string | null
  seo_keyword: string | null
  policy: string
  page_name: string | null
  is_page_product: string
  priority: string
  imageUrl: string
  rating: string
  stock_status: string
  drive_link: string
}
