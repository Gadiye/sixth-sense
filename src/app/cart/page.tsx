import { SiteHeader } from "@/app/components/site-header"
import { CartView } from "@/app/cart/CartView"
import { getStoreSettings } from "@/app/lib/store"

export const dynamic = "force-dynamic"

export default async function CartPage() {
  const { whatsapp } = await getStoreSettings()

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="site-container py-8 sm:py-12">
        <div className="mb-8 space-y-2">
          <h1 className="font-display text-4xl uppercase tracking-[0.08em] text-white sm:text-6xl">
            Your cart
          </h1>
          <p className="max-w-xl text-sm text-zinc-400">
            Send your order straight to WhatsApp. We confirm payment and
            delivery details in chat.
          </p>
        </div>
        <CartView whatsappReady={whatsapp.enabled && Boolean(whatsapp.number)} />
      </main>
    </div>
  )
}
