import Link from "next/link"
import { InstagramIcon } from "@/app/components/icons"
import { Button } from "@/app/components/ui/button"
import { CartLink } from "@/app/components/cart-link"
import { WhatsAppFloat } from "@/app/components/whatsapp-float"

export function SiteHeader() {
  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <Link href="/" className="neon-text mr-8 text-2xl leading-none sm:text-3xl">
            SIXTH SENSE
          </Link>
          <nav className="flex-1 flex items-center justify-between">
            <div className="hidden items-center space-x-6 md:flex">
              <Link href="/products" className="font-display text-lg uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white">
                Products
              </Link>
              <Link href="/about" className="font-display text-lg uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white">
                About
              </Link>
              <Link href="/contact" className="font-display text-lg uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white">
                Contact
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="https://www.instagram.com/sixth_sense254/" target="_blank" rel="noopener noreferrer">
                  <InstagramIcon className="h-5 w-5" />
                  <span className="sr-only">Instagram</span>
                </Link>
              </Button>
              <CartLink />
            </div>
          </nav>
        </div>
        <nav className="border-t border-white/10 md:hidden">
          <div className="container flex items-center justify-center gap-6 py-2">
            <Link href="/products" className="font-display text-base uppercase tracking-[0.15em] text-zinc-300">
              Products
            </Link>
            <Link href="/about" className="font-display text-base uppercase tracking-[0.15em] text-zinc-300">
              About
            </Link>
            <Link href="/contact" className="font-display text-base uppercase tracking-[0.15em] text-zinc-300">
              Contact
            </Link>
          </div>
        </nav>
      </header>
      <WhatsAppFloat />
    </>
  )
}


