import { blurDataURL } from '@/lib/constant'
import { formatPriceBDT } from '@/lib/utils'
import { GET_PRODUCTS_QUERYResult } from '@/sanity.types'
import { urlFor } from '@/sanity/lib/image'
import Image from 'next/image'
import Link from 'next/link'
import AddButtonProduct from './product/add-button'
import BuyNowProduct from './product/buy-now'

export default function ProductCard({
  product
}: {
  product: GET_PRODUCTS_QUERYResult[0]
}) {
  const exhaustive = product.stock === 0

  // ✅ Safe image handling (TS won't complain)
  const hasImage = !!(product.images && product.images.length > 0)
  const imageUrl = hasImage
    ? urlFor(product.images![0]).width(300).height(300).url()
    : '/image/placeholder_image.jpg' // fallback image in /public

  return (
    <div
      data-exhaustive={exhaustive ? 'true' : undefined}
      className="relative border border-zinc-100 flex data-[exhaustive]:opacity-60 data-[exhaustive]:grayscale flex-col group overflow-hidden bg-white rounded-md"
    >
      <Link
        href={`/products/${product.slug?.current}`}
        className="absolute inset-0 z-[1]"
        aria-label={`View ${product.name}`}
      />
      <div className="overflow-hidden relative aspect-[6/5]">
        {exhaustive && (
          <div className="absolute inset-0 z-10 bg-stone-500/80 grid place-content-center font-bold text-white text-xl sm:text-2xl">
            <p>Out Of Stock</p>
          </div>
        )}

        <Image
          width={300}
          height={300}
          className="w-full h-full object-cover transition-transform"
          src={imageUrl}
          alt={product.name || 'Product image'}
          loading="lazy"
          placeholder="blur"
          blurDataURL={blurDataURL}
        />
      </div>

      <div className="overflow-ellipsis space-y-2 p-3 flex-grow gap-0 flex flex-col">
        <Link
          href={`/products/${product.slug?.current}`}
          className="relative z-[2]"
        >
          <h2 className=" flex-grow font-bold  text-md text-zinc-600">
            {product.name}
          </h2>
        </Link>

        <p className="font-black text-sky-500">
          {formatPriceBDT(product.price)}
        </p>

        <div className="flex gap-4 justify-between relative z-[2]">
          <AddButtonProduct product={product} />
          <BuyNowProduct product={product} />
        </div>
      </div>
    </div>
  )
}
