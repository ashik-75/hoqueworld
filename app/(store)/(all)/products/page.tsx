import Products from '@/components/dropship'

export default async function ProductsPage() {
  return (
    <div className="w-full min-h-[600px] max-w-7xl mx-auto p-5 space-y-5">
      <section className="w-full">
        <Products />
      </section>
    </div>
  )
}
