import { getStoreSettings } from "@/app/lib/store"
import { buildWhatsAppUrl } from "@/app/lib/whatsapp"
import { WhatsAppIcon } from "@/app/components/icons"

export async function WhatsAppFloat() {
  const { whatsapp } = await getStoreSettings()
  if (!whatsapp.enabled || !whatsapp.number) return null

  const href = buildWhatsAppUrl(whatsapp.number, whatsapp.defaultMessage)
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-black shadow-lg shadow-black/40 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
    >
      <WhatsAppIcon className="h-5 w-5" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  )
}
