export interface ProductApiResponse {
  imagePath: string
  galleryImagePath: string
  product: Product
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
  policy: string | null
  page_name: string | null
  is_page_product: string
  priority: string
  imageUrl: string
  rating: string
  stock_status: string
  drive_link: string
  colors: ProductColor[]
  sizes: ProductSize[]
}

export interface ProductColor {
  id: number
  product_id: string
  product_page_id: string | null
  color: string | null
  created_at: string
  updated_at: string
}

export interface ProductSize {
  id: number
  product_id: string
  product_page_id: string | null
  size: string | null
  created_at: string
  updated_at: string
}
