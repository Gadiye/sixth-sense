import { ProductCard } from "@/app/components/Product-card"
import { SiteHeader } from "@/app/components/site-header"
import { getProducts, getStoreSettings } from "@/app/lib/store"

export const dynamic = "force-dynamic"

export default async function ProductsPage() {
  const [products, { whatsapp }] = await Promise.all([
    getProducts({ includeInactive: false }),
    getStoreSettings(),
  ])

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container py-8">
        <div className="mb-8 space-y-1">
          <h1 className="font-display text-4xl uppercase tracking-[0.08em] sm:text-6xl">Latest Drops</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} {products.length === 1 ? "piece" : "pieces"} available
            now.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-20 text-center">
            <p className="font-display text-2xl uppercase tracking-wide text-white">The next drop is coming.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check back soon for new pieces.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={
                  whatsapp.enabled && whatsapp.number
                    ? whatsapp.number
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
